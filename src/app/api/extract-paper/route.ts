import { NextRequest, NextResponse } from "next/server";
import { SUPER_ADMIN_EMAIL } from "@/lib/admin-auth";
import {
  COURSE_TYPE_OPTIONS,
  DEPARTMENT_OPTIONS,
  EXAM_TYPE_OPTIONS,
} from "@/lib/data";

export const maxDuration = 120; // Vercel Serverless Function duration limit (seconds)

const MAX_FILES_PER_REQUEST = 10;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_TOTAL_BYTES = 25 * 1024 * 1024; // 25 MB total per request
const REQUEST_DEADLINE_BUFFER_MS = 10_000; // Reserve margin inside Vercel maxDuration
const UPSTREAM_TIMEOUT_MS = maxDuration * 1000 - REQUEST_DEADLINE_BUFFER_MS;
const AUTH_TIMEOUT_MS = 10_000;
const GEMINI_MAX_REQUEST_BYTES = 20 * 1024 * 1024; // Gemini inlineData REST payload limit
const CUSTOM_VISION_MAX_REQUEST_BYTES = 20 * 1024 * 1024;
const GROQ_MAX_REQUEST_BYTES = 4 * 1024 * 1024; // Groq base64 request payload limit

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "application/pdf",
]);

const EXTENSION_MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".pdf": "application/pdf",
};

// Best-effort sliding window rate limits per admin/IP inside a single server instance:
// HTTP request quota accommodates chunked multi-file scans and retries, while a separate
// provider-work quota bounds total uploaded files sent upstream regardless of client chunking.
// Note: each uploaded file (including a multi-page PDF) counts as 1 unit; physical PDF pages are not counted.
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 40;
const PROVIDER_WORK_MAX_FILES = 60;
const rateLimitStore = new Map<string, number[]>();
const providerWorkStore = new Map<string, Array<{ ts: number; files: number }>>();

function isRateLimited(callerKey: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const timestamps = (rateLimitStore.get(callerKey) ?? []).filter(
    (ts) => ts > windowStart
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(callerKey, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitStore.set(callerKey, timestamps);
  return false;
}

function consumeProviderWorkQuota(callerKey: string, fileCount: number): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const entries = (providerWorkStore.get(callerKey) ?? []).filter(
    (entry) => entry.ts > windowStart
  );
  const usedFiles = entries.reduce((sum, entry) => sum + entry.files, 0);
  if (usedFiles + fileCount > PROVIDER_WORK_MAX_FILES) {
    providerWorkStore.set(callerKey, entries);
    return false;
  }
  entries.push({ ts: now, files: fileCount });
  providerWorkStore.set(callerKey, entries);
  return true;
}

function createRemainingTimeoutSignal(deadlineMs: number, capMs?: number): AbortSignal {
  const remainingMs = deadlineMs - Date.now();
  if (remainingMs <= 0) {
    throw new DOMException("The operation was aborted due to timeout", "TimeoutError");
  }
  const timeoutMs = capMs !== undefined ? Math.min(capMs, remainingMs) : remainingMs;
  return AbortSignal.timeout(Math.max(1, timeoutMs));
}

function resolveAllowedMimeType(file: File): string | null {
  const rawType = file.type.toLowerCase().trim();
  if (rawType) {
    if (!ALLOWED_MIME_TYPES.has(rawType)) return null;
    return rawType === "image/jpg" ? "image/jpeg" : rawType;
  }
  const lowerName = file.name.toLowerCase();
  const dotIdx = lowerName.lastIndexOf(".");
  if (dotIdx === -1) return null;
  return EXTENSION_MIME_MAP[lowerName.slice(dotIdx)] ?? null;
}

function normalizeFromList(
  value: unknown,
  allowed: readonly string[],
  fallback = ""
): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const exact = allowed.find((opt) => opt.toLowerCase() === trimmed.toLowerCase());
  return exact ?? fallback;
}

async function authorizeAdminRequest(
  req: NextRequest,
  deadlineMs: number
): Promise<{ ok: true; identity: string } | { ok: false; status: number; error: string }> {
  const isDevMockEnabled =
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";

  const authHeader = req.headers.get("authorization") ?? "";
  const idToken = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  if (!idToken) {
    if (isDevMockEnabled && req.headers.get("x-mock-admin") === "true") {
      return { ok: true, identity: `mock:${SUPER_ADMIN_EMAIL}` };
    }
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const firebaseApiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const firebaseProjectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!firebaseApiKey || !firebaseProjectId) {
    return { ok: false, status: 500, error: "Authentication service is not configured." };
  }

  const lookupRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      signal: createRemainingTimeoutSignal(deadlineMs, AUTH_TIMEOUT_MS),
    }
  );

  if (!lookupRes.ok) {
    return { ok: false, status: 401, error: "Invalid or expired session." };
  }

  const lookupJson = (await lookupRes.json()) as {
    users?: Array<{ email?: string }>;
  };
  const email = (lookupJson.users?.[0]?.email ?? "").toLowerCase().trim();
  if (!email) {
    return { ok: false, status: 401, error: "Authenticated account has no email." };
  }

  if (email === SUPER_ADMIN_EMAIL) {
    return { ok: true, identity: email };
  }

  // Verify admin membership through Firestore REST using the caller's own ID token
  const adminDocRes = await fetch(
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseProjectId)}/databases/(default)/documents/admins/${encodeURIComponent(email)}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${idToken}` },
      signal: createRemainingTimeoutSignal(deadlineMs, AUTH_TIMEOUT_MS),
    }
  );

  if (!adminDocRes.ok) {
    return { ok: false, status: 403, error: "Admin access is required." };
  }

  return { ok: true, identity: email };
}

const DIGITIZATION_FORMAT_RULES = `You are an expert document digitization and Markdown formatting assistant. I have uploaded images of a multi-page examination question paper. Your task is to analyze all images sequentially and generate a single, cleanly formatted Markdown (.md) document that faithfully reproduces the content, order, and visual layout of the original paper.

Follow these strict instructions:

1. Sequential Processing & Completeness:
   - Process all uploaded images in exact sequential order from the first page to the last page.
   - Transcribe every word verbatim, preserving the exact numbering, punctuation, and wording.
   - If the paper is bilingual (e.g., English and Hindi), include both languages in the exact order and pairing shown on the paper.

2. Layout & Formatting Rules:
   - Header Block: Preserve the original alignment of top-level metadata (e.g., use <div align="right"> for institution names, <div align="center"> for exam titles and section headers, and &emsp; spacing for inline fields like Course Code, Course Name, Time, Marks, and Pass Marks).
   - Instructions: Format the instructions block using italics and bullet points, bolding key totals or highlights just as they appear in the original.
   - Multiple Choice Questions (MCQs): Preserve the option layout (e.g., 2x2 grid or single-line row) using &emsp; spacing between options so it mirrors the printed paper.
   - Metadata Tags: Keep all tags such as [CO-1, BTL-2, Marks-2] bolded and positioned alongside their corresponding questions.
   - Alternative Choices: Center all (or) / (OR) dividers between choice questions using <div align="center">(or)</div>.
   - Mathematical Notation: Format mathematical variables, equations, or symbols using LaTeX syntax (e.g., $k=3$).
   - Visual Separation: Use horizontal rules (---) to cleanly separate major sections and individual questions.

3. Exclusions (Do NOT Include):
   - Do NOT include page numbers or page footers (e.g., "Page 1 of 4").
   - Ignore physical artifacts such as staples, background surfaces, shadows, or handwritten smudges.

4. Output Requirement:
   - Do not summarize, paraphrase, or solve the questions—only transcribe and format them accurately.`;

const EXTRACTION_SYSTEM_PROMPT = `${DIGITIZATION_FORMAT_RULES}

Return ONLY a valid JSON object matching this exact schema (with the formatted Markdown inside "content" and a logical filename in "filename", e.g., <subject_name>_exam_<year>.md). Do not include markdown code fences (like \`\`\`json) around the JSON object:

{
  "filename": "<subject_name>_exam_<year>.md",
  "title": "Subject Name Exam Type Year",
  "subject": "Subject Name",
  "department": "One of: ${DEPARTMENT_OPTIONS.join(", ")}",
  "examType": "End Semester or Class Test",
  "courseType": "One of: ${COURSE_TYPE_OPTIONS.join(", ")}",
  "courseCode": "Course Code if printed (e.g. CS301)",
  "year": 2024,
  "semester": 1,
  "topics": ["Topic 1", "Topic 2", "Topic 3"],
  "isBlank": false,
  "content": "<formatted Markdown following all rules above>"
}

Metadata field rules:
- "filename": Logical Markdown filename based on the subject and exam year (e.g. "data_structures_exam_2024.md").
- "title": Descriptive title, e.g. "Discrete Mathematics Class Test 1".
- "subject": Subject name printed on the paper.
- "department": Must be one of ${DEPARTMENT_OPTIONS.map((d) => `"${d}"`).join(", ")}, or empty string if unknown.
- "examType": Must be strictly "Class Test" or "End Semester".
- "courseType": Must be one of ${COURSE_TYPE_OPTIONS.map((c) => `"${c}"`).join(", ")}, or empty string if unknown.
- "courseCode": Exact course code if visible, otherwise empty string.
- "year": Integer year if visible (e.g. 2024), otherwise null.
- "semester": Integer semester number (1 to 10) if visible, otherwise null.
- "topics": Array of 3 to 8 keyword strings related to the paper content/questions.
- "isBlank": Boolean. Set to true ONLY if every provided page genuinely contains no transcribable text; otherwise false.
- "content": The complete formatted Markdown transcription following every instruction in Sections 1–4 above.`;

const FULL_CONTINUATION_SYSTEM_PROMPT = `${EXTRACTION_SYSTEM_PROMPT}

You are transcribing continuation page(s) of a multi-page question paper. Still return all metadata fields above for any metadata visible on these page(s) (leave unknown strings empty and unknown numbers null), and DO NOT repeat the top institution/exam header block from Page 1 in "content" unless a new section header appears on these page(s).`;

const APPEND_PAGE_SYSTEM_PROMPT = `${DIGITIZATION_FORMAT_RULES}

You are transcribing ONLY the additional page(s) provided (continuation pages of an already started question paper). DO NOT repeat the top institution/exam header block from Page 1 unless a new section header appears on this page.

Return ONLY a valid JSON object matching this exact schema (without markdown code fences around the JSON object):

{
  "topics": ["Topic A", "Topic B"],
  "isBlank": false,
  "content": "<formatted Markdown for the added page(s) following all formatting rules above>"
}

Set "isBlank" to true ONLY if every provided page genuinely contains no transcribable text; otherwise false.`;

const ALLOWED_GEMINI_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
]);

const ALLOWED_GROQ_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

interface PageBuffer {
  base64Data: string;
  mimeType: string;
  name: string;
}

class UpstreamVisionError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function parsePlainObject(text: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(text) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function extractJsonObject(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  // Parse directly first so `<think>...</think>` inside JSON string values stays untouched.
  const direct = parsePlainObject(trimmed);
  if (direct) {
    return direct;
  }

  // Strip only leading reasoning blocks outside the JSON payload before brace extraction.
  const withoutLeadingThink = trimmed.replace(/^(?:<think>[\s\S]*?<\/think>\s*)+/i, "");
  const directAfterPrefix = parsePlainObject(withoutLeadingThink);
  if (directAfterPrefix) {
    return directAfterPrefix;
  }

  const firstBrace = withoutLeadingThink.indexOf("{");
  const lastBrace = withoutLeadingThink.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }
  return parsePlainObject(withoutLeadingThink.substring(firstBrace, lastBrace + 1));
}

async function parseUpstreamJsonOutput(
  response: Response,
  providerLabel: string,
  getText: (payload: unknown) => string
): Promise<Record<string, unknown>> {
  if (!response.ok) {
    const errText = await response.text();
    console.error(`${providerLabel} API error:`, response.status, errText);

    let safeMessage = `${providerLabel} failed to process the uploaded pages.`;
    if (response.status === 401) {
      throw new UpstreamVisionError(safeMessage, 502);
    }
    if (response.status >= 400 && response.status < 500) {
      try {
        const parsedErr = JSON.parse(errText) as { error?: { message?: string } };
        const providerMsg = parsedErr.error?.message?.trim();
        if (providerMsg) {
          safeMessage = providerMsg;
        }
      } catch {
        // Keep generic message if upstream body is not JSON
      }
      throw new UpstreamVisionError(safeMessage, response.status);
    }

    throw new UpstreamVisionError(safeMessage, 502);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw error;
    }
    console.error(`Failed to decode JSON response from ${providerLabel}:`, error);
    throw new UpstreamVisionError(
      "AI returned malformed extraction output. Please try again.",
      502
    );
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    console.error(
      `Non-object JSON envelope returned by ${providerLabel}:`,
      typeof payload
    );
    throw new UpstreamVisionError(
      "AI returned malformed extraction output. Please try again.",
      502
    );
  }
  const jsonResultText = getText(payload);
  const parsed = extractJsonObject(jsonResultText);

  if (!parsed) {
    console.error(
      `Invalid JSON returned by ${providerLabel}:`,
      jsonResultText.slice(0, 300)
    );
    throw new UpstreamVisionError(
      "AI returned malformed extraction output. Please try again.",
      502
    );
  }

  return parsed;
}

function normalizeGeminiMimeType(mimeType: string): string {
  return mimeType === "image/jpg" ? "image/jpeg" : mimeType;
}

function buildGeminiPagePart(page: PageBuffer) {
  return {
    inlineData: {
      mimeType: normalizeGeminiMimeType(page.mimeType),
      data: page.base64Data,
    },
  };
}

function buildVisionPagePart(page: PageBuffer) {
  if (page.mimeType === "application/pdf") {
    return {
      type: "file",
      file: {
        filename: page.name,
        file_data: `data:${page.mimeType};base64,${page.base64Data}`,
      },
    };
  }
  return {
    type: "image_url",
    image_url: {
      url: `data:${page.mimeType};base64,${page.base64Data}`,
    },
  };
}

function isOpenAIEndpoint(baseUrl: string): boolean {
  try {
    return new URL(baseUrl).hostname.toLowerCase() === "api.openai.com";
  } catch {
    return false;
  }
}

const MIN_SEMESTER = 1;
const MAX_SEMESTER = 10;

function parseFiniteInt(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.trunc(value)
    : null;
}

function parseValidSemester(value: unknown): number | null {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < MIN_SEMESTER ||
    value > MAX_SEMESTER
  ) {
    return null;
  }
  return value;
}

function mergeMissingMetadata(
  target: Record<string, unknown>,
  source: Record<string, unknown>
): void {
  for (const field of ["title", "subject", "courseCode"] as const) {
    const existing = target[field];
    const incoming = source[field];
    if (
      (typeof existing !== "string" || !existing.trim()) &&
      typeof incoming === "string" &&
      incoming.trim()
    ) {
      target[field] = incoming;
    }
  }

  for (const [field, allowed] of [
    ["department", DEPARTMENT_OPTIONS],
    ["examType", EXAM_TYPE_OPTIONS],
    ["courseType", COURSE_TYPE_OPTIONS],
  ] as const) {
    if (!normalizeFromList(target[field], allowed)) {
      const normalizedIncoming = normalizeFromList(source[field], allowed);
      if (normalizedIncoming) {
        target[field] = normalizedIncoming;
      }
    }
  }

  if (parseFiniteInt(target.year) === null) {
    const incomingYear = parseFiniteInt(source.year);
    if (incomingYear !== null) {
      target.year = incomingYear;
    }
  }

  if (parseValidSemester(target.semester) === null) {
    const incomingSemester = parseValidSemester(source.semester);
    if (incomingSemester !== null) {
      target.semester = incomingSemester;
    }
  }
}

function buildGeminiRequestBody(
  model: string,
  prompt: string,
  pages: PageBuffer[]
): Record<string, unknown> {
  return {
    contents: [
      {
        parts: [{ text: prompt }, ...pages.map(buildGeminiPagePart)],
      },
    ],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 16384,
      responseMimeType: "application/json",
      ...(/^gemini-3/i.test(model)
        ? { thinkingConfig: { thinkingLevel: "LOW" } }
        : {}),
    },
  };
}

function buildVisionRequestBody(
  model: string,
  isGroq: boolean,
  prompt: string,
  pages: PageBuffer[]
): Record<string, unknown> {
  return {
    model,
    messages: [
      {
        role: "user",
        content: [{ type: "text", text: prompt }, ...pages.map(buildVisionPagePart)],
      },
    ],
    temperature: 0.2,
    ...(isGroq ? { max_completion_tokens: 8192 } : { max_tokens: 8192 }),
  };
}

function measureBatchPageBytes(page: PageBuffer, useGemini: boolean): number {
  const emptyPage: PageBuffer = { ...page, base64Data: "" };
  const emptyPart = useGemini
    ? buildGeminiPagePart(emptyPage)
    : buildVisionPagePart(emptyPage);
  const emptyItemBytes = Buffer.byteLength(JSON.stringify(emptyPart), "utf8");
  return 1 + emptyItemBytes + page.base64Data.length; // +1 for array comma after text part
}

function measureRequestEnvelopeBytes({
  useGemini,
  model,
  isGroq,
  prompt,
}: {
  useGemini: boolean;
  model: string;
  isGroq: boolean;
  prompt: string;
}): number {
  const emptyBody = useGemini
    ? buildGeminiRequestBody(model, prompt, [])
    : buildVisionRequestBody(model, isGroq, prompt, []);
  return Buffer.byteLength(JSON.stringify(emptyBody), "utf8");
}

async function callGeminiProvider({
  apiKey,
  model,
  prompt,
  pages,
  deadlineMs,
}: {
  apiKey: string;
  model: string;
  prompt: string;
  pages: PageBuffer[];
  deadlineMs: number;
}): Promise<Record<string, unknown>> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(buildGeminiRequestBody(model, prompt, pages)),
    signal: createRemainingTimeoutSignal(deadlineMs),
  });

  return parseUpstreamJsonOutput(response, "Gemini Vision", (payload) => {
    const data = payload as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    return (
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("") ?? ""
    );
  });
}

async function callVisionProvider({
  endpoint,
  apiKey,
  model,
  isGroq,
  prompt,
  pages,
  deadlineMs,
}: {
  endpoint: string;
  apiKey: string;
  model: string;
  isGroq: boolean;
  prompt: string;
  pages: PageBuffer[];
  deadlineMs: number;
}): Promise<Record<string, unknown>> {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(buildVisionRequestBody(model, isGroq, prompt, pages)),
    signal: createRemainingTimeoutSignal(deadlineMs),
  });

  return parseUpstreamJsonOutput(response, "AI Vision Provider", (payload) => {
    const data = payload as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content || "";
  });
}

export async function POST(req: NextRequest) {
  const requestDeadlineMs = Date.now() + UPSTREAM_TIMEOUT_MS;
  try {
    const authResult = await authorizeAdminRequest(req, requestDeadlineMs);
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const callerKey = `${authResult.identity}:${clientIp}`;
    if (isRateLimited(callerKey)) {
      return NextResponse.json(
        { error: "Too many extraction requests. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const mode = formData.get("mode") === "append" ? "append" : "full";
    const isContinuation = formData.get("continuation") === "true";
    const preserveUnknowns = formData.get("preserveUnknowns") === "true";

    // Retrieve all files (supports "files" array and "file" array/single)
    const rawFiles = [...formData.getAll("files"), ...formData.getAll("file")];
    const files = rawFiles.filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No file(s) uploaded for extraction" },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES_PER_REQUEST) {
      return NextResponse.json(
        { error: `Too many files. Maximum ${MAX_FILES_PER_REQUEST} pages allowed per request.` },
        { status: 400 }
      );
    }

    let totalBytes = 0;
    const validatedFiles: Array<{ file: File; mimeType: string }> = [];

    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 10 MB limit.` },
          { status: 413 }
        );
      }
      totalBytes += file.size;
      if (totalBytes > MAX_TOTAL_BYTES) {
        return NextResponse.json(
          { error: "Total upload size exceeds the 25 MB limit." },
          { status: 413 }
        );
      }
      const mimeType = resolveAllowedMimeType(file);
      if (!mimeType) {
        return NextResponse.json(
          {
            error: `Unsupported file type for "${file.name}". Only JPG, PNG, WebP, GIF, HEIC, or PDF files are allowed.`,
          },
          { status: 400 }
        );
      }
      validatedFiles.push({ file, mimeType });
    }

    // Convert each validated page to base64 & MIME type
    const pageBuffers = await Promise.all(
      validatedFiles.map(async ({ file, mimeType }) => {
        const arrayBuffer = await file.arrayBuffer();
        const base64Data = Buffer.from(arrayBuffer).toString("base64");
        return { base64Data, mimeType, name: file.name };
      })
    );

    // Select AI provider (never fall back to NEXT_PUBLIC_FIREBASE_API_KEY):
    // 1. Custom OpenAI-compatible Vision API (AI_API_KEY / OPENAI_API_KEY)
    // 2. Google Gemini API (GEMINI_API_KEY) - native multi-page images + PDF
    // 3. Groq Vision API (GROQ_API_KEY)
    const customApiKey =
      process.env.AI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";
    const groqApiKey = process.env.GROQ_API_KEY?.trim() || "";

    const useCustom = Boolean(customApiKey);
    const useGemini = !useCustom && Boolean(geminiApiKey);
    const useGroq = !useCustom && !useGemini && Boolean(groqApiKey);

    if (!useCustom && !useGemini && !useGroq) {
      return NextResponse.json(
        {
          error:
            "No AI Provider API key configured. Please set GEMINI_API_KEY, AI_API_KEY, or GROQ_API_KEY in server environment variables.",
        },
        { status: 500 }
      );
    }

    const geminiModel = process.env.GEMINI_MODEL?.trim() || "gemini-3-flash-preview";
    const baseUrl = (
      useCustom
        ? process.env.AI_BASE_URL ||
          process.env.OPENAI_BASE_URL ||
          "https://api.openai.com/v1"
        : process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1"
    ).replace(/\/+$/, "");
    const endpoint = baseUrl.endsWith("/chat/completions")
      ? baseUrl
      : `${baseUrl}/chat/completions`;
    const isOpenAICustom = useCustom && isOpenAIEndpoint(baseUrl);

    const providerMimeConstraint = useGemini
      ? {
          allowed: ALLOWED_GEMINI_MIME_TYPES,
          errorMessage: (page: PageBuffer) =>
            `Gemini vision models only support JPG, PNG, WebP, HEIC, HEIF, or PDF files ("${page.name}" is ${page.mimeType}). Please convert GIF images to PNG or JPEG before uploading.`,
        }
      : useGroq
        ? {
            allowed: ALLOWED_GROQ_IMAGE_TYPES,
            errorMessage: (page: PageBuffer) =>
              `Groq vision models only support JPG, PNG, WebP, or GIF images ("${page.name}" is ${page.mimeType}).`,
          }
        : null;

    if (providerMimeConstraint) {
      const unsupportedPage = pageBuffers.find(
        (page) =>
          !providerMimeConstraint.allowed.has(
            useGemini ? normalizeGeminiMimeType(page.mimeType) : page.mimeType
          )
      );
      if (unsupportedPage) {
        return NextResponse.json(
          { error: providerMimeConstraint.errorMessage(unsupportedPage) },
          { status: 400 }
        );
      }
    } else if (useCustom && !isOpenAICustom) {
      const unsupportedPdf = pageBuffers.find(
        (page) => page.mimeType === "application/pdf"
      );
      if (unsupportedPdf) {
        return NextResponse.json(
          {
            error: `Custom non-OpenAI vision endpoints do not support inline PDF uploads ("${unsupportedPdf.name}"). Convert PDF pages to JPG/PNG, or use Gemini or OpenAI.`,
          },
          { status: 400 }
        );
      }
    }

    const explicitCustomModel =
      process.env.AI_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || "";
    const visionModel = useCustom
      ? explicitCustomModel || (isOpenAICustom ? "gpt-4o" : "qwen-vl-max")
      : process.env.GROQ_MODEL?.trim() || "qwen/qwen3.8-27b";

    const activeModel = useGemini ? geminiModel : visionModel;
    // Bound each batch by both model page-count limit and encoded JSON request payload limit.
    const maxPagesPerBatch = useGroq
      ? visionModel.includes("qwen3.8")
        ? 3
        : 5
      : pageBuffers.length;
    const maxRequestBytes = useGemini
      ? GEMINI_MAX_REQUEST_BYTES
      : useGroq
        ? GROQ_MAX_REQUEST_BYTES
        : CUSTOM_VISION_MAX_REQUEST_BYTES;

    const firstPrompt =
      mode === "append"
        ? APPEND_PAGE_SYSTEM_PROMPT
        : isContinuation
          ? FULL_CONTINUATION_SYSTEM_PROMPT
          : EXTRACTION_SYSTEM_PROMPT;
    const continuationPrompt =
      mode === "append" ? APPEND_PAGE_SYSTEM_PROMPT : FULL_CONTINUATION_SYSTEM_PROMPT;

    const firstEnvelopeBytes = measureRequestEnvelopeBytes({
      useGemini,
      model: activeModel,
      isGroq: useGroq,
      prompt: firstPrompt,
    });
    const continuationEnvelopeBytes = measureRequestEnvelopeBytes({
      useGemini,
      model: activeModel,
      isGroq: useGroq,
      prompt: continuationPrompt,
    });

    const pageBatches: PageBuffer[][] = [];
    let currentBatch: PageBuffer[] = [];
    let currentBatchBytes = firstEnvelopeBytes;

    for (const page of pageBuffers) {
      const pageBytes = measureBatchPageBytes(page, useGemini);

      if (
        currentBatch.length > 0 &&
        (currentBatch.length + 1 > maxPagesPerBatch ||
          currentBatchBytes + pageBytes > maxRequestBytes)
      ) {
        pageBatches.push(currentBatch);
        currentBatch = [];
        currentBatchBytes = continuationEnvelopeBytes;
      }

      if (currentBatch.length === 0 && currentBatchBytes + pageBytes > maxRequestBytes) {
        return NextResponse.json(
          {
            error: `File "${page.name}" exceeds the provider's encoded request size limit. Try compressing or resizing the page.`,
          },
          { status: 413 }
        );
      }

      currentBatch.push(page);
      currentBatchBytes += pageBytes;
    }

    if (currentBatch.length > 0) {
      pageBatches.push(currentBatch);
    }

    if (!consumeProviderWorkQuota(callerKey, pageBuffers.length)) {
      return NextResponse.json(
        { error: "AI extraction file quota exceeded. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    let primaryParsed: Record<string, unknown> = {};
    const combinedContents: string[] = [];
    const combinedTopics: string[] = [];

    for (let idx = 0; idx < pageBatches.length; idx++) {
      const batchPrompt = idx === 0 ? firstPrompt : continuationPrompt;

      const batchResult = useGemini
        ? await callGeminiProvider({
            apiKey: geminiApiKey,
            model: geminiModel,
            prompt: batchPrompt,
            pages: pageBatches[idx],
            deadlineMs: requestDeadlineMs,
          })
        : await callVisionProvider({
            endpoint,
            apiKey: useCustom ? customApiKey : groqApiKey,
            model: visionModel,
            isGroq: useGroq,
            prompt: batchPrompt,
            pages: pageBatches[idx],
            deadlineMs: requestDeadlineMs,
          });

      if (idx === 0) {
        primaryParsed = { ...batchResult };
      } else if (mode === "full") {
        mergeMissingMetadata(primaryParsed, batchResult);
      }

      if (
        !Object.prototype.hasOwnProperty.call(batchResult, "content") ||
        typeof batchResult.content !== "string"
      ) {
        console.error(
          `Extraction batch ${idx + 1} returned missing or non-string content:`,
          typeof batchResult.content
        );
        throw new UpstreamVisionError(
          "AI returned malformed extraction output (missing content). Please try again.",
          502
        );
      }

      if (batchResult.content.trim()) {
        combinedContents.push(batchResult.content);
      } else if (batchResult.isBlank !== true) {
        console.error(`Extraction batch ${idx + 1} returned unexpectedly blank content.`);
        throw new UpstreamVisionError(
          "AI returned empty extraction output. Please try again.",
          502
        );
      }

      if (Array.isArray(batchResult.topics)) {
        for (const topic of batchResult.topics) {
          if (
            typeof topic === "string" &&
            topic.trim() &&
            !combinedTopics.includes(topic.trim())
          ) {
            combinedTopics.push(topic.trim());
          }
        }
      }
    }

    const parsed = primaryParsed;
    const mergedContent = combinedContents.join("\n\n");
    const parsedTopics = combinedTopics;
    const parsedYear = parseFiniteInt(parsed.year);
    const parsedSemester = parseValidSemester(parsed.semester);

    if (mode === "append") {
      return NextResponse.json({
        success: true,
        mode: "append",
        data: {
          topics: parsedTopics,
          content: mergedContent,
          title: typeof parsed.title === "string" ? parsed.title : "",
          subject: typeof parsed.subject === "string" ? parsed.subject : "",
          department: normalizeFromList(parsed.department, DEPARTMENT_OPTIONS),
          examType: normalizeFromList(parsed.examType, EXAM_TYPE_OPTIONS),
          courseType: normalizeFromList(parsed.courseType, COURSE_TYPE_OPTIONS),
          courseCode: typeof parsed.courseCode === "string" ? parsed.courseCode : "",
          year: parsedYear,
          semester: parsedSemester,
        },
      });
    }

    return NextResponse.json({
      success: true,
      mode: "full",
      data: {
        title: typeof parsed.title === "string" ? parsed.title : "",
        subject: typeof parsed.subject === "string" ? parsed.subject : "",
        department: normalizeFromList(parsed.department, DEPARTMENT_OPTIONS),
        examType: normalizeFromList(
          parsed.examType,
          EXAM_TYPE_OPTIONS,
          preserveUnknowns ? "" : "Class Test"
        ),
        courseType: normalizeFromList(
          parsed.courseType,
          COURSE_TYPE_OPTIONS,
          preserveUnknowns ? "" : "BCA"
        ),
        courseCode: typeof parsed.courseCode === "string" ? parsed.courseCode : "",
        year: parsedYear,
        semester: preserveUnknowns ? parsedSemester : (parsedSemester ?? 1),
        topics: parsedTopics,
        content: mergedContent,
      },
    });
  } catch (error: unknown) {
    if (error instanceof UpstreamVisionError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Error extracting paper details:", error);
    if (error instanceof DOMException && error.name === "TimeoutError") {
      return NextResponse.json(
        { error: "AI extraction timed out. Try fewer pages at a time." },
        { status: 504 }
      );
    }
    return NextResponse.json(
      { error: "Failed to process paper image with AI." },
      { status: 500 }
    );
  }
}
