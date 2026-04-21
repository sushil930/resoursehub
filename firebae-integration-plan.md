# 📄 Question Paper System – Implementation Plan

## 🎯 Goal

Build a system to:

* Store question papers as **Markdown text (in Firestore)**
* Render them as **styled exam papers in React**
* Allow users to **download as PDF or DOCX**
* Avoid using Firebase Storage (to reduce cost)

---

## 🏗️ Architecture Overview

```mermaid
flowchart TD

A[Admin / You] -->|Create/Edit Markdown| B[Firebase Firestore]

B -->|Fetch Question Paper Data| C[React Frontend]

C --> D[Markdown Renderer]
D -->|Render UI| E[Styled Exam Paper View]

E -->|User Action: Download PDF| F[PDF Generator (html2pdf.js)]
E -->|User Action: Download DOCX| G[Backend API]

G -->|Convert via Pandoc| H[DOCX File]
F --> I[PDF File]

I --> J[User Download]
H --> J
```

---

## 🧠 Layered Architecture

```mermaid
flowchart LR

subgraph Frontend
A1[React UI]
A2[Markdown Renderer]
A3[PDF Export]
end

subgraph Backend
B1[API Server]
B2[Pandoc Converter]
end

subgraph Database
C1[Firestore]
end

A1 --> A2
A2 --> A3
A1 -->|Fetch Data| C1
A1 -->|Request DOCX| B1
B1 --> B2
B2 --> A1
```

---

# ⚙️ Implementation Plan

---

## 1️⃣ Database Design (Firestore)

### Collection: `questionPapers`

```json
{
  "title": "Operating Systems 2023",
  "university": "GGU",
  "subject": "Operating Systems",
  "year": 2023,
  "content": "# Section A\n1. What is OS?\n2. Explain scheduling...",
  "createdAt": "timestamp"
}
```

### Notes:

* Store **Markdown as plain string**
* No Firebase Storage needed
* Keep documents under **1MB** (Firestore limit)

---

## 2️⃣ Frontend Setup (React)

### Install dependencies:

```bash
npm install react-markdown remark-gfm html2pdf.js
```

---

### Markdown Renderer Component

```jsx
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Paper({ content }) {
  return (
    <div id="paper" className="p-6 bg-white text-black">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: (props) => <h1 className="text-xl font-bold mt-6" {...props} />,
          h2: (props) => <h2 className="text-lg font-semibold mt-4" {...props} />,
          li: (props) => <li className="ml-4 mb-2" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
```

---

## 3️⃣ Fetch Data from Firebase

```js
import { getFirestore, doc, getDoc } from "firebase/firestore";

const db = getFirestore();

export async function getPaper(id) {
  const ref = doc(db, "questionPapers", id);
  const snap = await getDoc(ref);
  return snap.data();
}
```

---

## 4️⃣ PDF Export (Frontend)

```js
import html2pdf from "html2pdf.js";

export const downloadPDF = () => {
  const element = document.getElementById("paper");

  html2pdf()
    .from(element)
    .set({
      margin: 10,
      filename: "question-paper.pdf",
      html2canvas: { scale: 2 },
      jsPDF: { format: "a4" }
    })
    .save();
};
```

---

## 5️⃣ DOCX Export (Backend)

### Why backend?

Frontend DOCX generation is unreliable. Use server-side conversion.

---

### Backend Setup (Node.js)

```bash
npm install express cors
```

---

### API Route

```js
import express from "express";
import fs from "fs";
import { exec } from "child_process";

const app = express();
app.use(express.json());

app.post("/export/docx", (req, res) => {
  const { content } = req.body;

  fs.writeFileSync("temp.md", content);

  exec("pandoc temp.md -o output.docx", (err) => {
    if (err) return res.status(500).send("Error");

    res.download("output.docx");
  });
});

app.listen(5000);
```

---

## 6️⃣ Frontend DOCX Download

```js
export const downloadDocx = async (content) => {
  const res = await fetch("http://localhost:5000/export/docx", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content }),
  });

  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "question-paper.docx";
  a.click();
};
```

---

## 7️⃣ UI Features

### Must-have:

* 📄 Paper Viewer
* ⬇️ Download PDF button
* ⬇️ Download DOCX button

### Recommended:

* 🔍 Search papers
* 🏷️ Filters (year, subject)
* ⭐ Mark important questions

---

## 8️⃣ Markdown Format Standard

Define a consistent format:

```md
# SECTION A (2 marks)

1. Define OS
2. What is Kernel?

---

# SECTION B (10 marks)

3. Explain scheduling
```

### Benefits:

* Consistent UI
* Easier parsing later
* Better PDF formatting

---

## 9️⃣ Cost Optimization Strategy

* ✅ Use Firestore only (no Storage)
* ✅ Keep markdown lightweight
* ✅ Avoid large images
* ✅ Cache frequently accessed papers

---

## 🚀 Future Improvements

* AI-based question tagging
* Auto-detect repeated questions
* Print-friendly CSS
* Offline access (PWA)
* Admin dashboard for uploading papers

---

## 🧩 Final Thought

This system is more than storage.

If you execute this well, it becomes:

> A structured, searchable, exportable **exam preparation platform**

Focus on:

* Clean rendering
* Consistent formatting
* Reliable export

Everything else is secondary.

---
