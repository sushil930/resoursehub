import { Paper } from "./types";
import { renderMarkdownForExport } from "./markdown-export";

function escapeHtml(value: string | number): string {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatYear(year: Paper["year"]): string {
  return typeof year === "number" && Number.isFinite(year) ? String(year) : "Year not set";
}

export async function downloadPaperAsPdf(paper: Paper) {
  const html2pdf = (await import("html2pdf.js")).default;
  const markdownContent = (paper.content || "").trim();
  const parsedContent = markdownContent
    ? await renderMarkdownForExport(markdownContent)
    : "<p>No markdown content is available for this paper.</p>";

  const sourceHtml = `
    <div class="pdf-export-root" style="width: 794px; background: #ffffff; color: #111827; padding: 40px 48px; font-family: Georgia, 'Times New Roman', serif;">
      <div style="background: #ffffff; border-bottom: 1px solid #e5e7eb; padding-bottom: 16px; margin-bottom: 24px;">
        <h1 style="margin: 0 0 10px; font-size: 28px; line-height: 1.2;">${escapeHtml(paper.title)}</h1>
        <p style="margin: 0; font-size: 14px; color: #4b5563;">
          ${escapeHtml(paper.subject)} | ${escapeHtml(paper.department)} | ${escapeHtml(formatYear(paper.year))}
        </p>
      </div>
      <div class="pdf-paper-content">${parsedContent}</div>
    </div>
    <style>
      .pdf-export-root,
      .pdf-export-root * {
        box-sizing: border-box;
      }
      .pdf-export-root {
        color-scheme: light;
      }
      .pdf-paper-content {
        background: #ffffff !important;
        color: #111827 !important;
      }
      .pdf-paper-content * {
        color: inherit !important;
        background: transparent !important;
      }
      .pdf-paper-content h1, .pdf-paper-content h2, .pdf-paper-content h3 {
        margin-top: 1.2em;
        margin-bottom: 0.4em;
        line-height: 1.3;
      }
      .pdf-paper-content h1 {
        font-size: 1.9rem;
      }
      .pdf-paper-content h2 {
        font-size: 1.35rem;
      }
      .pdf-paper-content h3 {
        font-size: 1.1rem;
      }
      .pdf-paper-content p, .pdf-paper-content li {
        font-size: 15px;
        line-height: 1.7;
        margin: 0.5em 0;
      }
      .pdf-paper-content ul, .pdf-paper-content ol {
        padding-left: 1.2em;
      }
      .pdf-paper-content hr {
        border: 0;
        border-top: 1px solid #e5e7eb;
        margin: 1.4em 0;
      }
      .pdf-paper-content strong {
        font-weight: 700;
      }
      .pdf-paper-content code {
        font-family: "Courier New", Courier, monospace;
        background: #f3f4f6 !important;
        padding: 0.1em 0.25em;
        border-radius: 4px;
      }
      .pdf-paper-content pre {
        background: #f8fafc !important;
        border: 1px solid #e5e7eb;
        padding: 14px 16px;
        border-radius: 8px;
        white-space: pre-wrap;
      }
      .pdf-paper-content pre code {
        background: transparent !important;
        padding: 0;
      }
      .pdf-paper-content table {
        width: 100%;
        border-collapse: collapse;
        margin: 1.2em 0;
        font-size: 13px;
      }
      .pdf-paper-content th,
      .pdf-paper-content td {
        border: 1px solid #d1d5db;
        padding: 6px 10px;
        text-align: left;
      }
      .pdf-paper-content th {
        background-color: #f3f4f6 !important;
        font-weight: 600;
      }
      .pdf-paper-content tr:nth-child(even) td {
        background-color: #fafafa !important;
      }
      .pdf-paper-content .mermaid-export-diagram {
        margin: 1.2em 0;
        padding: 12px;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: #ffffff !important;
      }
      .pdf-paper-content .mermaid-export-diagram svg {
        display: block;
        max-width: 100%;
        height: auto;
      }
      .pdf-paper-content .mermaid-export-diagram svg text,
      .pdf-paper-content .mermaid-export-diagram svg tspan {
        fill: #111827 !important;
      }
      .pdf-paper-content .mermaid-export-diagram .nodeLabel,
      .pdf-paper-content .mermaid-export-diagram .edgeLabel {
        color: #111827 !important;
      }
    </style>
  `;

  const filename = `${paper.title.replace(/\s+/g, "_")}.pdf`;

  // html2pdf's .save() triggers a blob download and resolves before the
  // browser's download UI finishes. We use .outputPdf("blob") instead and
  // trigger the download ourselves for reliable error handling.
  const worker = html2pdf().set({
    margin: 12,
    filename,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  });

  try {
    const pdfBlob = (await worker.from(sourceHtml).outputPdf("blob")) as Blob;

    // Create a download link ourselves — this never triggers a "failed" popup
    const url = URL.createObjectURL(pdfBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    // Cleanup after a short delay so the browser can start the download
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  } catch {
    // Fallback: use the default .save() method if blob output fails
    await worker.from(sourceHtml).save();
  }
}
