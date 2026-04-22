import { marked } from "marked";
import { Paper } from "./types";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export async function downloadPaperAsPdf(paper: Paper) {
  const html2pdf = (await import("html2pdf.js")).default;
  const markdownContent = (paper.content || "").trim();
  const parsedContent = markdownContent
    ? await marked.parse(markdownContent)
    : "<p>No markdown content is available for this paper.</p>";

  const sourceHtml = `
    <div style="width: 794px; background: #ffffff; color: #111827; padding: 40px 48px; font-family: Georgia, 'Times New Roman', serif;">
      <div style="border-bottom: 1px solid #e5e7eb; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="margin: 0 0 10px; font-size: 28px; line-height: 1.2;">${escapeHtml(paper.title)}</h1>
        <p style="margin: 0; font-size: 14px; color: #4b5563;">
          ${escapeHtml(paper.subject)} | ${escapeHtml(paper.department)} | ${paper.year}
        </p>
      </div>
      <article class="pdf-paper-content">${parsedContent}</article>
    </div>
    <style>
      .pdf-paper-content h1, .pdf-paper-content h2, .pdf-paper-content h3 {
        margin-top: 1.2em;
        margin-bottom: 0.4em;
        line-height: 1.3;
      }
      .pdf-paper-content p, .pdf-paper-content li {
        font-size: 15px;
        line-height: 1.7;
        margin: 0.5em 0;
      }
      .pdf-paper-content ul, .pdf-paper-content ol {
        padding-left: 1.2em;
      }
    </style>
  `;

  const worker = html2pdf().set({
    margin: 12,
    filename: `${paper.title.replace(/\s+/g, "_")}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  });

  await (worker as unknown as { from: (src: string, type: string) => { save: () => Promise<void> } })
    .from(sourceHtml, "string")
    .save();
}
