# Workflows

> Step-by-step guides for common development and operational tasks in GGV PYQ Hub.

---

## 1. Development Setup

### Prerequisites

- Node.js 18+ and npm
- Firebase project with Firestore and Authentication enabled
- Google Sign-In configured in Firebase Console

### First-Time Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd resoursehub

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env.local
# Fill in Firebase config values (see docs/environment.md)

# 4. Start development server
npm run dev
```

The dev server runs at `http://localhost:3000` with Turbopack for fast HMR.

### Available Scripts

| Script                | Command                          | Purpose                            |
|-----------------------|----------------------------------|-------------------------------------|
| `npm run dev`         | `next dev`                       | Start dev server with Turbopack    |
| `npm run build`       | `next build`                     | Production build                   |
| `npm run start`       | `next start`                     | Serve production build             |
| `npm run lint`        | `eslint`                         | Run ESLint                         |
| `npm run validate:papers` | `node scripts/import-papers.mjs --dry-run` | Validate paper JSONs |
| `npm run import:papers` | `node scripts/import-papers.mjs` | Import papers to Firestore       |

---

## 2. Paper Extraction Workflow

This is the core content pipeline — converting question paper images into structured data.

### Overview

```mermaid
flowchart LR
    A["Source image/PDF"] --> B["AI extraction"]
    B --> C["JSON file"]
    C --> D["Validation"]
    D --> E["Firestore import"]
    E --> F["Live on site"]

    style A fill:#f8f9fa,stroke:#dee2e6
    style E fill:#e8f4fd,stroke:#0d6efd
    style F fill:#d1e7dd,stroke:#198754
```

### Step-by-Step

#### 2.1 Add Source Files

Place paper images (`.jpg`, `.png`) or PDFs in `data/papers/`.

```
data/papers/
  IMG-20250510-WA0000.jpg
  IMG-20250510-WA0001.jpg
```

#### 2.2 Extract Paper Data

1. Open `data/PAPER_EXTRACTION_PROMPT.md`
2. Send the prompt + paper image to an AI agent
3. Include the file path:
   ```
   The uploaded file path is: data/papers/FILE_NAME.jpg
   ```
4. The AI returns a single JSON object following `data/PAPER_JSON_PRESET.json`

#### 2.3 Save the JSON

Save each JSON to `data/extracted-papers/` with a descriptive filename:

```
data/extracted-papers/
  discrete-mathematics-class-test-2024-semester-1.json
  web-technology-end-semester-2023-semester-3.json
```

**Naming convention**: `subject-examtype-year-semester.json` (lowercase, hyphens)

#### 2.4 Multi-Part Papers

If a paper spans multiple images, combine them into a **single JSON file**. The AI should process all parts together and produce one unified output.

#### 2.5 Review Before Import

Verify these critical fields:

- `title` — Accurate and descriptive
- `subject` — Matches department conventions
- `department` — Must be a known department or new custom value
- `examType` — "End Semester" or "Class Test"
- `courseType` — "BCA", "B.Tech", etc.
- `year` and `semester` — Correct values
- `content` — Properly formatted Markdown (see `data/MARKDOWN_FORMAT_GUIDE.md`)

Use empty strings for unknown text fields and `null` for unknown numbers.

#### 2.6 Validate

```bash
npm run validate:papers
```

This runs a dry-run that checks JSON structure without writing to Firestore.

#### 2.7 Import to Firestore

```bash
npm run import:papers
```

The script reads all `.json` files from `data/extracted-papers/`, generates stable document IDs, and upserts into the `questionPapers` collection.

#### 2.8 Verify

Check the imported papers in:
- Admin Panel → Manage Papers
- Public site home page

---

## 3. Admin Panel Operations

### 3.1 Logging In

1. Navigate to `/admin/login`
2. Click "Sign in with Google"
3. Use an authorized email (must be in `admins` collection or be the super admin)

### 3.2 Uploading a Paper (Manual)

1. Go to **Admin → Upload Paper**
2. Fill in the form (left pane) — Title, Subject, and Department are required
3. Watch the live preview update in the right pane
4. Add markdown content in the content editor
5. Add topics/keywords
6. Click **Upload Paper**

### 3.3 Editing a Paper

1. Go to **Admin → Manage Papers**
2. Click the pencil (edit) icon on any paper row
3. The upload form opens pre-filled with existing data
4. Make changes and click **Save Changes**

### 3.4 Previewing a Paper

1. Go to **Admin → Manage Papers**
2. Click the eye (preview) icon on any paper row
3. A modal overlay shows the full detailed paper view
4. Close with the X button to return to the list

### 3.5 Archiving / Restoring Papers

- **Archive**: Click the archive icon → confirm in modal. Paper is hidden from public site.
- **Restore**: Click the restore icon on archived papers. Paper becomes active again.
- **Bulk**: Select multiple papers with checkboxes → click Archive/Delete in the toolbar.

### 3.6 Managing Admins

1. Go to **Admin → Settings**
2. Super admin can add/remove admin emails
3. The super admin email (`sushilpatel5113@gmail.com`) cannot be removed

---

## 4. Adding a New Department or Course Type

Since the upload form uses hybrid input fields (datalist + free-text), you can:

1. **Type a new value** directly in the Department or Course Type field when uploading
2. To make it a **permanent option** in the dropdown suggestions, add it to `src/lib/data.ts`:

```typescript
// In DEPARTMENT_OPTIONS array:
export const DEPARTMENT_OPTIONS: Department[] = [
  "Computer Science",
  "Mathematics",
  // ... add new department here
];

// In COURSE_TYPE_OPTIONS array:
export const COURSE_TYPE_OPTIONS: CourseType[] = [
  "B.Tech", "B.Sc", "BCA",
  // ... add new course type here
];
```

3. Update the `Department` and `CourseType` types in `src/lib/types.ts` if you want type safety

---

## 5. Deployment Workflow

```mermaid
flowchart TD
    A["Code changes ready"] --> B["npm run build"]
    B --> C{"Build passes?"}
    C -- No --> D["Fix build errors"]
    D --> B
    C -- Yes --> E["vercel --prod"]
    E --> F["App deployed"]

    G["Rules changed?"] --> H["firebase deploy<br/>--only firestore:rules"]
    H --> I["Rules deployed"]

    style C fill:#fff3cd,stroke:#ffc107
    style F fill:#d1e7dd,stroke:#198754
    style I fill:#d1e7dd,stroke:#198754
```

### Build

```bash
npm run build
```

### Deploy to Vercel

```bash
# Install Vercel CLI (one-time)
npm i -g vercel

# Deploy
vercel --prod
```

### Deploy Firestore Rules

```bash
firebase deploy --only firestore:rules
```

### Environment Variables

Ensure all `NEXT_PUBLIC_FIREBASE_*` variables are set in your hosting platform's environment settings.

---

## 6. Troubleshooting

| Problem | Solution |
|---------|----------|
| `FirebaseError: Missing or insufficient permissions` | Check Firestore rules. Ensure user is authenticated and in `admins` collection. |
| `Function updateDoc() called with invalid data: undefined` | All optional fields must have fallback values (not `undefined`). Check `handleSubmit` in upload form. |
| Papers not showing after import | Run `invalidatePapersCache()` or refresh the page. Check `status` field is `"active"`. |
| Download button shows error but file downloads | This is a console-only error from Firestore permissions. The download itself works. |
| Admin login redirects back to login | Verify the email is in the `admins` Firestore collection or is the super admin email. |
