import { NextResponse } from "next/server";
import { marked } from "marked";
// @ts-ignore
import HTMLtoDOCX from "html-to-docx";

export async function POST(req: Request) {
  try {
    const { content, title } = await req.json();

    if (!content) {
      return NextResponse.json({ error: "No content provided" }, { status: 400 });
    }

    // 1. Convert Markdown to HTML
    const htmlContent = await marked(content);

    // 2. Wrap in proper HTML structure
    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${title || "Document"}</title>
          <style>
            body { font-family: 'Arial', sans-serif; }
            h1 { font-size: 24pt; font-weight: bold; margin-bottom: 12pt; }
            h2 { font-size: 18pt; font-weight: bold; margin-top: 18pt; margin-bottom: 8pt; }
            p { font-size: 11pt; line-height: 1.5; }
            li { font-size: 11pt; line-height: 1.5; }
          </style>
        </head>
        <body>
          ${htmlContent}
        </body>
      </html>
    `;

    // 3. Convert HTML to DOCX buffer
    const buffer = await HTMLtoDOCX(fullHtml, null, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
    });

    // 4. Send back as downloadable file
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${(title || "Question_Paper").replace(/\s+/g, "_")}.docx"`,
      },
    });
  } catch (error) {
    console.error("DOCX Export error:", error);
    return NextResponse.json({ error: "Failed to generate DOCX" }, { status: 500 });
  }
}
