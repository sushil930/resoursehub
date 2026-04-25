# ResourceHub Paper Extraction Workflow

This workflow converts question paper images or PDFs into one JSON file per paper, then imports those JSON files into Firestore.

## Folder Layout

```txt
data/
  papers/
    IMG-20250510-WA0000.jpg
    IMG-20250510-WA0001.jpg
  extracted-papers/
    discrete-mathematics-class-test-1.json
    web-technology-unit-test-1.json
  PAPER_JSON_PRESET.json
  PAPER_EXTRACTION_PROMPT.md
  MARKDOWN_FORMAT_GUIDE.md
```

## Workflow Diagram

```mermaid
flowchart TD
    A[Add paper image or PDF to data/papers]
    B[Open PAPER_EXTRACTION_PROMPT.md]
    C[Send prompt and paper file to AI agent]
    D[AI returns one filled JSON object]
    E[Save JSON as one file in data/extracted-papers]
    F[Validate JSON structure]
    G[Review uncertain fields]
    H[Run import script]
    I[Firestore questionPapers collection is updated]
    J[Verify paper in admin and home page]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
```

## Step 1: Add Source Files

Put all paper images or PDFs inside `data/papers/`.

Use the original filename unless there is a strong reason to rename it. The filename should be copied into the JSON `sourceImage` field.

## Step 2: Extract One Paper

Open [PAPER_EXTRACTION_PROMPT.md](data/PAPER_EXTRACTION_PROMPT.md), paste it into the AI agent, upload one paper image or PDF, and add:

```txt
The uploaded file path is: data/papers/FILE_NAME.jpg
```

The AI should return only one valid JSON object.

## Step 3: Save One JSON File Per Paper

Save each filled JSON object inside `data/extracted-papers/`.

Recommended filename format:

```txt
subject-exam-type-year-semester.json
```

Example:

```txt
discrete-mathematics-class-test-2024-semester-1.json
```

## Step 4: Review Before Import

Check these fields before importing:

- `title`
- `subject`
- `department`
- `examType`
- `courseType`
- `courseCode`
- `year`
- `semester`
- `questionMarks`
- `content`

Use empty strings for unknown text fields and `null` for unknown numbers.

## Step 5: Validate And Import To Database

The importer should read every `.json` file from `data/extracted-papers/`, validate the shape, create a stable document ID, and upsert each paper into the Firestore `questionPapers` collection.

Validate first:

```bash
npm run validate:papers
```

Import after review:

```bash
npm run import:papers
```

## JSON Standard

All extracted paper files must follow [PAPER_JSON_PRESET.json](data/PAPER_JSON_PRESET.json).

Each paper JSON should contain:

- Basic paper identity
- Source file path
- Course and semester details
- Topic keywords
- Structured `questionMarks`
- Minimal markdown `content`
- Admin defaults: `downloads`, `status`, `uploadedBy`

## Current Rule For Markdown Content

The `content` field should preserve the question paper format using clean markdown. Keep the original question order, instructions, sections, and question text as much as the image or PDF allows.

Recommended markdown shape:

```md
# Subject Name

**Course:** Course Name
**Semester:** Semester Number
**Year:** Year
**Course Code:** Course Code
**Exam Type:** Class Test or End Semester
**Time:** Time printed on paper
**Max Marks:** Total marks printed on paper

---

## Instructions

- Instruction printed on paper

## Section A

### Q1
Question text.

## Section B

### Q2
Question text.
```
