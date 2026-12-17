import { NextRequest, NextResponse } from "next/server";
import { SUPER_ADMIN_EMAIL } from "@/lib/admin-auth";
import {
  COURSE_TYPE_OPTIONS,
  DEPARTMENT_OPTIONS,
  EXAM_TYPE_OPTIONS,
} from "@/lib/data";

export const maxDuration = 60; // Allow up to 60 seconds for AI vision processing

const MAX_FILES_PER_REQUEST = 10;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per file
const MAX_TOTAL_BYTES = 25 * 1024 * 1024; // 25 MB total per request
const UPSTREAM_TIMEOUT_MS = 55_000;
const AUTH_TIMEOUT_MS = 10_000;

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

// Best-effort sliding window rate limit per admin/IP inside a single server instance
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitStore = new Map<string, number[]>();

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

function resolveAllowedMimeType(file: File): string | null {
  const rawType = file.type.toLowerCase().trim();
  if (rawType) {
    return ALLOWED_MIME_TYPES.has(rawType) ? rawType : null;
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
  req: NextRequest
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
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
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
      signal: AbortSignal.timeout(AUTH_TIMEOUT_MS),
    }
  );

  if (!adminDocRes.ok) {
    return { ok: false, status: 403, error: "Admin access is required." };
  }

  return { ok: true, identity: email };
}

const EXTRACTION_SYSTEM_PROMPT = `You are extracting structured data from a university question paper image or document (which may consist of one or multiple sequential pages: Page 1, Page 2, etc.).

You MUST return ONLY a valid JSON object matching this exact schema:

{
  "title": "Subject Name Exam Type Year",
  "subject": "Subject Name",
  "department": "One of: ${DEPARTMENT_OPTIONS.join(", ")}",
  "examType": "End Semester or Class Test",
  "courseType": "One of: ${COURSE_TYPE_OPTIONS.join(", ")}",
  "courseCode": "Course Code if printed (e.g. CS301)",
  "year": 2024,
  "semester": 1,
  "topics": ["Topic 1", "Topic 2", "Topic 3"],
  "content": "> **Time:** 3 Hours · **Max Marks:** 70\\n\\n## Instructions\\n\\n- instruction text\\n\\n## Section A (2 × 10 = 20 marks)\\n\\n### Q1(A) (2 marks)\\nFull question text.\\n\\n| Process | Arrival Time | Burst Time | Priority |\\n| --- | --- | --- | --- |\\n| P1 | 0 | 5 | 2 |\\n| P2 | 1 | 3 | 1 |\\n\\n## Section B (10 × 5 = 50 marks)\\n\\n### Q2 (10 marks)\\nFull question text."
}

Rules:
1. "title": Create a descriptive title e.g. "Discrete Mathematics Class Test 1".
2. "subject": Subject name printed on paper.
3. "department": Must be one of ${DEPARTMENT_OPTIONS.map((d) => `"${d}"`).join(", ")}, or empty string if unknown.
4. "examType": Must be strictly "Class Test" or "End Semester".
5. "courseType": Must be one of ${COURSE_TYPE_OPTIONS.map((c) => `"${c}"`).join(", ")}, or empty string if unknown.
6. "courseCode": Exact course code if visible, otherwise empty string.
7. "year": Integer year if visible (e.g. 2024), otherwise null.
8. "semester": Integer semester number (1 to 10) if visible, otherwise null.
9. "topics": Array of 3 to 8 keyword strings related to the paper content/questions.
10. "content": Complete Markdown transcription of the question paper combining ALL pages in sequential order. Do NOT repeat the top \`# Subject\` or \`**Course:**/**Semester:**/**Year:**/**Course Code:**/**Exam Type:**\` lines; if Time or Max Marks are printed, start with a single blockquote line \`> **Time:** <time> · **Max Marks:** <marks>\`. Use \`## Instructions\`, clean \`## Section ...\` headings, and uniform \`### Q1\` / \`### Q1(A) (2 marks)\` headings (no \`Q.1.\` or \`Q 1.\`, and do not repeat the question number inside the body). Always format sub-questions (\`1. **(a)** ...\`) and MCQ options (\`- **a)** ...\`) as real Markdown lists, wrap inline code/expressions in backticks, and use fenced code blocks for code/mermaid diagrams.
11. "tables": ALWAYS format all tabular data, truth tables, state transition matrices, process schedules, comparison questions, or schemas into standard GitHub Flavored Markdown (GFM) tables using \`| Col 1 | Col 2 |\` and \`| --- | --- |\`.
12. Return ONLY the raw JSON object. Do not include markdown code fences (like \`\`\`json).`;

const APPEND_PAGE_SYSTEM_PROMPT = `You are transcribing questions and sections from an ADDITIONAL page (e.g. Page 2, Page 3, back page) of an ongoing university question paper transcription.

You MUST return ONLY a valid JSON object matching this exact schema:

{
  "topics": ["Topic A", "Topic B"],
  "content": "## Section B\\n\\n### Q3\\nQuestion text...\\n\\n| Variable | Type | Value |\\n| --- | --- | --- |\\n| x | int | 10 |\\n\\n### Q4\\nQuestion text..."
}

Rules:
1. "content": Transcribe ONLY the sections, question numbers, instructions, marks, and code/diagram descriptions appearing on this added page in clean Markdown with uniform \`### Q1\` / \`### Q1 (5 marks)\` headings (no \`Q.1.\` or repeated numbers in the body). Format sub-questions and MCQ options as real Markdown lists (\`- **a)** ...\`). DO NOT repeat the top main exam header/title block.
2. "tables": Format all tabular data, matrices, truth tables, and process schedules into standard Markdown tables using \`| Col 1 | Col 2 |\` and \`| --- | --- |\`.
3. "topics": Array of 2 to 6 keyword topics found on this specific page.
4. Return ONLY the raw JSON object without markdown code fences.`;

export async function POST(req: NextRequest) {
  try {
    const authResult = await authorizeAdminRequest(req);
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status });
    }

    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(`${authResult.identity}:${clientIp}`)) {
      return NextResponse.json(
        { error: "Too many extraction requests. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const mode = formData.get("mode") === "append" ? "append" : "full";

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

    const systemPrompt =
      mode === "append" ? APPEND_PAGE_SYSTEM_PROMPT : EXTRACTION_SYSTEM_PROMPT;

    // Convert each validated page to base64 & MIME type
    const pageBuffers = await Promise.all(
      validatedFiles.map(async ({ file, mimeType }) => {
        const arrayBuffer = await file.arrayBuffer();
        const base64Data = Buffer.from(arrayBuffer).toString("base64");
        return { base64Data, mimeType, name: file.name };
      })
    );

    // 1. Check for Custom OpenAI-Compatible Vision API (Qwen, DeepSeek, GLM, OpenRouter, SiliconFlow, OpenAI, etc.)
    const aiApiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
    const aiBaseUrl =
      process.env.AI_BASE_URL ||
      process.env.OPENAI_BASE_URL ||
      "https://api.openai.com/v1";
    const aiModel =
      process.env.AI_MODEL || process.env.OPENAI_MODEL || "qwen-vl-max";

    // 2. Check for Gemini API Key (never fall back to public Firebase API keys)
    const geminiApiKey = process.env.GEMINI_API_KEY;

    let jsonResultText = "";

    if (aiApiKey) {
      const baseUrl = aiBaseUrl.replace(/\/+$/, "");
      const endpoint = baseUrl.endsWith("/chat/completions")
        ? baseUrl
        : `${baseUrl}/chat/completions`;

      const imageContents = pageBuffers.map((page) => ({
        type: "image_url",
        image_url: {
          url: `data:${page.mimeType};base64,${page.base64Data}`,
        },
      }));

      const requestBody: Record<string, unknown> = {
        model: aiModel,
        messages: [
          {
            role: "user",
            content: [{ type: "text", text: systemPrompt }, ...imageContents],
          },
        ],
        max_tokens: 4096,
      };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${aiApiKey}`,
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("OpenAI-Compatible Vision API error:", response.status, errText);
        return NextResponse.json(
          { error: "AI Vision Provider failed to process the uploaded pages." },
          { status: response.status >= 500 ? 502 : 400 }
        );
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      jsonResultText = data.choices?.[0]?.message?.content || "";
    } else if (geminiApiKey) {
      const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`;

      const parts = [
        { text: systemPrompt },
        ...pageBuffers.map((page) => ({
          inlineData: {
            mimeType: page.mimeType,
            data: page.base64Data,
          },
        })),
      ];

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiApiKey,
        },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Gemini API error:", response.status, errText);
        return NextResponse.json(
          { error: "Gemini Vision API failed to process the uploaded pages." },
          { status: response.status >= 500 ? 502 : 400 }
        );
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      jsonResultText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    } else {
      return NextResponse.json(
        {
          error:
            "No AI Provider API key configured. Please set AI_API_KEY or GEMINI_API_KEY in server environment variables.",
        },
        { status: 500 }
      );
    }

    // Extract JSON object safely from response text
    let cleanJson = jsonResultText.trim();
    const firstBrace = cleanJson.indexOf("{");
    const lastBrace = cleanJson.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      cleanJson = cleanJson.substring(firstBrace, lastBrace + 1);
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(cleanJson) as Record<string, unknown>;
    } catch {
      console.error("Invalid JSON returned by AI vision model:", cleanJson.slice(0, 300));
      return NextResponse.json(
        { error: "AI returned malformed extraction output. Please try again." },
        { status: 502 }
      );
    }

    const parsedTopics = Array.isArray(parsed.topics)
      ? parsed.topics.filter((t): t is string => typeof t === "string" && t.trim().length > 0)
      : [];
    const parsedYear =
      typeof parsed.year === "number" && Number.isFinite(parsed.year)
        ? Math.trunc(parsed.year)
        : null;
    const parsedSemester =
      typeof parsed.semester === "number" && Number.isFinite(parsed.semester)
        ? Math.trunc(parsed.semester)
        : null;

    if (mode === "append") {
      return NextResponse.json({
        success: true,
        mode: "append",
        data: {
          topics: parsedTopics,
          content: typeof parsed.content === "string" ? parsed.content : "",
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
        examType: normalizeFromList(parsed.examType, EXAM_TYPE_OPTIONS, "Class Test"),
        courseType: normalizeFromList(parsed.courseType, COURSE_TYPE_OPTIONS, "BCA"),
        courseCode: typeof parsed.courseCode === "string" ? parsed.courseCode : "",
        year: parsedYear,
        semester: parsedSemester ?? 1,
        topics: parsedTopics,
        content: typeof parsed.content === "string" ? parsed.content : "",
      },
    });
  } catch (error: unknown) {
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
