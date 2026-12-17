import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60; // Allow up to 60 seconds for AI vision processing

const EXTRACTION_SYSTEM_PROMPT = `You are extracting structured data from a university question paper image or document (which may consist of one or multiple sequential pages: Page 1, Page 2, etc.).

You MUST return ONLY a valid JSON object matching this exact schema:

{
  "title": "Subject Name Exam Type Year",
  "subject": "Subject Name",
  "department": "Academic Department (e.g. Computer Science, Mathematics, Physics, etc.)",
  "examType": "End Semester or Class Test",
  "courseType": "Degree course (e.g. BCA, B.Tech, B.Sc, M.Tech, M.Sc, MCA, MBA, BA, MA, LLB)",
  "courseCode": "Course Code if printed (e.g. CS301)",
  "year": 2024,
  "semester": 1,
  "topics": ["Topic 1", "Topic 2", "Topic 3"],
  "content": "> **Time:** 3 Hours · **Max Marks:** 70\\n\\n## Instructions\\n\\n- instruction text\\n\\n## Section A (2 × 10 = 20 marks)\\n\\n### Q1(A) (2 marks)\\nFull question text.\\n\\n| Process | Arrival Time | Burst Time | Priority |\\n| --- | --- | --- | --- |\\n| P1 | 0 | 5 | 2 |\\n| P2 | 1 | 3 | 1 |\\n\\n## Section B (10 × 5 = 50 marks)\\n\\n### Q2 (10 marks)\\nFull question text."
}

Rules:
1. "title": Create a descriptive title e.g. "Discrete Mathematics Class Test 1".
2. "subject": Subject name printed on paper.
3. "department": Academic department if inferable, or empty string if unknown.
4. "examType": Must be strictly "Class Test" or "End Semester".
5. "courseType": Must be one of "B.Tech", "B.Sc", "BCA", "M.Tech", "M.Sc", "MCA", "MBA", "BA", "MA", "LLB" or similar.
6. "courseCode": Exact course code if visible, otherwise empty string.
7. "year": Integer year if visible (e.g. 2024), otherwise null.
8. "semester": Integer semester number (1 to 10) if visible, otherwise 1.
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
    const formData = await req.formData();
    const mode = (formData.get("mode") as string) || "full";
    
    // Retrieve all files (supports "files" array and "file" array/single)
    const rawFiles = [...formData.getAll("files"), ...formData.getAll("file")];
    const files = rawFiles.filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ error: "No file(s) uploaded for extraction" }, { status: 400 });
    }

    const systemPrompt = mode === "append" ? APPEND_PAGE_SYSTEM_PROMPT : EXTRACTION_SYSTEM_PROMPT;

    // Convert each page to base64 & MIME type
    const pageBuffers = await Promise.all(
      files.map(async (file) => {
        const arrayBuffer = await file.arrayBuffer();
        const base64Data = Buffer.from(arrayBuffer).toString("base64");
        const mimeType = file.type || "image/jpeg";
        return { base64Data, mimeType, name: file.name };
      })
    );

    // 1. Check for Custom OpenAI-Compatible Vision API (Qwen, DeepSeek, GLM, OpenRouter, SiliconFlow, OpenAI, etc.)
    const aiApiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
    const aiBaseUrl = process.env.AI_BASE_URL || process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
    const aiModel = process.env.AI_MODEL || process.env.OPENAI_MODEL || "qwen-vl-max"; // or deepseek-vl, glm-4v, gpt-4o

    // 2. Check for Gemini API Key
    const geminiApiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

    let jsonResultText = "";

    if (aiApiKey) {
      // Use OpenAI-Compatible Vision Endpoint (Supports Qwen, DeepSeek, GLM, OneAPI/New API, OpenRouter, etc.)
      const baseUrl = aiBaseUrl.replace(/\/+$/, "");
      const endpoint = baseUrl.endsWith("/chat/completions") ? baseUrl : `${baseUrl}/chat/completions`;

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
            content: [
              { type: "text", text: systemPrompt },
              ...imageContents,
            ],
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
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("OpenAI-Compatible Vision API error:", errText);
        return NextResponse.json(
          { error: `AI Vision Provider error (${response.status}): ${errText}` },
          { status: response.status }
        );
      }

      const data = await response.json();
      jsonResultText = data.choices?.[0]?.message?.content || "";
    } else if (geminiApiKey) {
      // Use Google Gemini API
      const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiApiKey}`;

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: parts,
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        console.error("Gemini API error:", errText);
        return NextResponse.json(
          { error: `Gemini API Error (${response.status}): ${errText}` },
          { status: response.status }
        );
      }

      const data = await response.json();
      jsonResultText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    } else {
      return NextResponse.json(
        {
          error:
            "No AI Provider API key configured. Please set AI_API_KEY (for Qwen/DeepSeek/GLM/OpenAI) or GEMINI_API_KEY in your environment variables.",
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

    const parsed = JSON.parse(cleanJson);

    if (mode === "append") {
      return NextResponse.json({
        success: true,
        mode: "append",
        data: {
          topics: Array.isArray(parsed.topics) ? parsed.topics : [],
          content: parsed.content || "",
          title: parsed.title || "",
          subject: parsed.subject || "",
          department: parsed.department || "",
          examType: parsed.examType || "",
          courseType: parsed.courseType || "",
          courseCode: parsed.courseCode || "",
          year: typeof parsed.year === "number" ? parsed.year : null,
          semester: typeof parsed.semester === "number" ? parsed.semester : null,
        },
      });
    }

    return NextResponse.json({
      success: true,
      mode: "full",
      data: {
        title: parsed.title || "",
        subject: parsed.subject || "",
        department: parsed.department || "",
        examType: parsed.examType || "Class Test",
        courseType: parsed.courseType || "BCA",
        courseCode: parsed.courseCode || "",
        year: typeof parsed.year === "number" ? parsed.year : 2024,
        semester: typeof parsed.semester === "number" ? parsed.semester : 1,
        topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        content: parsed.content || "",
      },
    });
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : "Failed to process paper image with AI";
    console.error("Error extracting paper details:", error);
    return NextResponse.json(
      { error: errMessage },
      { status: 500 }
    );
  }
}
