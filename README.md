<div align="center">

# GGV PYQ Hub

**Previous Year Question Papers Portal for Guru Ghasidas Vishwavidyalaya (GGV)**

Browse, search, filter, bookmark, and export End Semester and Class Test question papers across departments—powered by Next.js, Astryx, Firebase, and multi-provider AI document extraction.

<p>
  <a href="https://resoursehub.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Live_Preview-resoursehub.vercel.app-161513?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Preview" />
  </a>
  <a href="docs/architecture.md">
    <img src="https://img.shields.io/badge/Architecture-Docs-57534e?style=for-the-badge" alt="Architecture Docs" />
  </a>
  <a href="docs/workflows.md">
    <img src="https://img.shields.io/badge/Workflows-Guide-78716c?style=for-the-badge" alt="Workflows Guide" />
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-16.2-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2-20232a?style=flat-square&logo=react&logoColor=61dafb" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Firebase-12.12-ffca28?style=flat-square&logo=firebase&logoColor=161513" alt="Firebase" />
  <img src="https://img.shields.io/badge/Astryx-0.7.28-44403c?style=flat-square" alt="Astryx" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Gemini_Vision-3_Flash-4285F4?style=flat-square&logo=googlegemini&logoColor=white" alt="Gemini Vision" />
</p>

<p>
  <a href="#-features">Features</a> ·
  <a href="#-tech-stack">Tech Stack</a> ·
  <a href="#-quick-start">Quick Start</a> ·
  <a href="#-ai-paper-extraction">AI Extraction</a> ·
  <a href="#-batch-import-workflow">Batch Import</a> ·
  <a href="#-deployment">Deployment</a>
</p>

</div>

---

## ✨ Features

### Public Student Portal
- **Full-Width Paper Catalog (`/`)** — responsive 5-column grid displaying End Semester and Class Test papers with search, pagination, and multi-facet filters (department, course type, exam type, semester, and year).
- **Rich Question Paper Reader (`/papers/[id]`)** — renders verbatim digitized papers with GitHub-Flavored Markdown (`remark-gfm`), LaTeX math (`remark-math` + `rehype-katex`), sanitized inline alignment HTML (`rehype-raw` + `rehype-sanitize`), and Mermaid diagrams (`mermaid`).
- **One-Click PDF & Print Export** — downloads formatted papers with rendered KaTeX math and Mermaid diagrams via `html2pdf.js` and `marked` + `DOMPurify`, while tracking download counts in Firestore.
- **Saved Bookmarks (`/saved`)** — client-side bookmarking so students can keep quick access to papers for exam prep.
- **Contributions & Paper Requests (`/contributions`)** — public showcase of community contributors and a request form allowing students to submit missing paper requests directly into Firestore (`paperRequests`).
- **Adaptive Light & Dark Themes** — styled with `@astryxdesign/core` using the custom `paper` theme (with `@astryxdesign/theme-stone` installed), following the OS color scheme automatically (`#f7f4ee` light / `#161513` dark).

### Admin Portal
- **Google OAuth + Role-Gated Access (`/admin/login`)** — Firebase Authentication with Google Sign-In backed by Firestore `admins` collection checks and a designated super admin account.
- **Dashboard & Analytics (`/admin/dashboard`)** — overview of papers, downloads, pending requests, and contributors.
- **Paper Management (`/admin/papers`)** — search, edit, review status, and delete records in `questionPapers`.
- **AI-Powered Multi-Page Uploader (`/admin/upload`)** — upload scanned images or PDFs, reorder pages, run full or incremental page extraction through `/api/extract-paper`, preview the formatted Markdown live, and save to Firestore.
- **Request & Contributor Management (`/admin/requests`, `/admin/contributors`)** — review incoming student paper requests and manage contributor listings.
- **Admin Settings (`/admin/settings`)** — super admin controls to add or remove authorized admin emails.

### Hardened AI Extraction API (`POST /api/extract-paper`)
- **Multi-Provider Support** (strict priority; never falls back to `NEXT_PUBLIC_FIREBASE_API_KEY`):
  1. Custom OpenAI-compatible Vision API (`AI_API_KEY` / `OPENAI_API_KEY`) — defaults `api.openai.com` to `gpt-4o` (native PDF `file` parts) and rejects unsupported inline PDFs on non-OpenAI custom endpoints.
  2. Google Gemini API (`GEMINI_API_KEY`, default `gemini-3-flash-preview`) — native multi-page image & PDF `inlineData` support with `thinkingLevel: "LOW"`, `responseMimeType: "application/json"`, and `image/jpg` -> `image/jpeg` normalization.
  3. Groq Vision API (`GROQ_API_KEY`, default `qwen/qwen3.8-27b`) — image-only fallback with model-aware batching.
- **Resilient Chunking & Payload Bounds** — client uploader splits requests under `4 MiB` (below Vercel's `4.5 MB` default body limit) and `10` files per request, retains completed chunk results for resumable retries, and sends explicit `continuation` and `preserveUnknowns` flags. Server enforces encoded JSON payload limits (`20 MB` Gemini/custom, `4 MB` Groq), shared request-wide deadlines (`110s` budget inside `maxDuration = 120`), strict `batchResult.content` / `isBlank` validation, semester integer range validation (`1–10`), and `<think>`-safe JSON parsing.
- **Security & Rate Limiting** — verifies Firebase ID tokens and admin membership on every request, strips upstream `401` diagnostics into generic `502` errors, and enforces dual sliding-window limits (`40` HTTP requests / `60` uploaded files per 5 minutes per admin/IP).

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js `16.2.4` (App Router, Turbopack), React `19.2.4`, TypeScript `5` |
| **UI & Design System** | Astryx (`@astryxdesign/core` `0.7.28`, `@astryxdesign/theme-stone`), Tailwind CSS `3.4`, Heroicons `2.2` |
| **Backend & Database** | Firebase `12.12.1` (Firestore with persistent multi-tab cache, Google Auth) |
| **Markdown, Math & Diagrams** | `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`, `rehype-raw`, `rehype-sanitize`, `katex`, `mermaid` |
| **Export & Sanitization** | `html2pdf.js`, `marked`, `dompurify` |
| **AI Vision Extraction** | Google Gemini REST API (`gemini-3-flash-preview`), OpenAI-compatible Vision APIs, Groq Vision API |
| **Deployment** | Vercel (`vercel --prod`, Fluid Compute) |

---

## 🗺 Application Routes

| Route | Access | Purpose |
|-------|--------|---------|
| `/` | Public | Browse, search, filter, and paginate question papers |
| `/papers/[id]` | Public | Read formatted Markdown/LaTeX/Mermaid paper and export PDF |
| `/saved` | Public | View bookmarked papers |
| `/contributions` | Public | View contributors and submit missing paper requests |
| `/admin/login` | Public | Admin Google Sign-In |
| `/admin` | Admin | Redirects into the admin workspace |
| `/admin/dashboard` | Admin | Repository stats and recent activity |
| `/admin/papers` | Admin | Manage, edit, and delete question papers |
| `/admin/upload` | Admin | Multi-page image/PDF upload with AI extraction and live preview |
| `/admin/requests` | Admin | Review student paper requests |
| `/admin/contributors` | Admin | Manage contributor credits |
| `/admin/settings` | Super Admin | Manage authorized admin emails |
| `POST /api/extract-paper` | Admin | Authenticated AI vision digitization endpoint |

---

## 🏗 Architecture

```mermaid
flowchart TD
    A["Student Browser"] --> B["Next.js App Router (Public Pages)"]
    C["Admin Browser"] --> D["Admin Upload & Management UI"]
    B --> E["Firestore (questionPapers, contributors, paperRequests)"]
    D --> F["Firebase Auth (Google Sign-In)"]
    D --> E
    D -->|"Chunked multipart POST (< 4 MiB, ≤ 10 files)"| G["POST /api/extract-paper"]
    G --> H{"Provider Priority"}
    H --> I["Custom OpenAI-Compatible API"]
    H --> J["Google Gemini (gemini-3-flash-preview)"]
    H --> K["Groq Vision API"]
    I & J & K -->|"Verbatim Markdown + Metadata JSON"| D
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `>= 22.13.0` (verified with Astryx doctor) and **npm**
- A **Firebase** project with **Firestore** and **Authentication (Google provider)** enabled
- *(Optional, for AI extraction)* a **Google AI Studio Gemini API key**, OpenAI-compatible Vision API key, or Groq API key

### 1. Clone & Install

```bash
git clone https://github.com/sushil930/resoursehub.git
cd resoursehub
npm install
```

### 2. Configure Environment Variables

Create `.env.local` in the project root (already ignored by `.gitignore`):

```env
# Set to "true" to run locally with built-in mock data (development only)
NEXT_PUBLIC_USE_MOCK_DATA="false"

# Firebase Web App Configuration
NEXT_PUBLIC_FIREBASE_API_KEY="your_firebase_api_key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your_project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your_project_id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your_project.firebasestorage.app"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your_messaging_sender_id"
NEXT_PUBLIC_FIREBASE_APP_ID="your_app_id"

# AI Paper Extraction Provider (pick one; never reuses NEXT_PUBLIC_FIREBASE_API_KEY)
# Option A (Recommended): Google Gemini (native multi-page images + PDF)
GEMINI_API_KEY="your_gemini_api_key"
GEMINI_MODEL="gemini-3-flash-preview"

# Option B: Custom OpenAI-compatible Vision API (api.openai.com defaults to gpt-4o)
# AI_API_KEY=""
# AI_BASE_URL="https://api.openai.com/v1"
# AI_MODEL="gpt-4o"

# Option C: Groq Vision API (images only)
# GROQ_API_KEY=""
# GROQ_MODEL="qwen/qwen3.8-27b"
```

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `npm run dev` | `next dev` | Start development server (Turbopack) |
| `npm run build` | `next build` | Create production build |
| `npm run start` | `next start` | Serve production build |
| `npm run lint` | `eslint` | Run ESLint |
| `npm run validate:papers` | `node scripts/import-papers.mjs --dry-run` | Validate JSON files in `data/extracted-papers/` |
| `npm run import:papers` | `node scripts/import-papers.mjs` | Upsert validated papers into Firestore |

Before shipping UI changes, run:

```bash
npx tsc --noEmit && npm run build && npx astryx doctor --built .next
```

---

## 🔒 Firestore Collections & Security Rules

Rules live in [firestore.rules](firestore.rules):

| Collection | Read | Create | Update | Delete |
|------------|------|--------|--------|--------|
| `questionPapers` | Public | Admin | Admin, or public `+1` increment on `downloads` only | Admin |
| `contributors` | Public | Admin | Admin | Admin |
| `paperRequests` | Admin | Public | Admin | Admin |
| `admins` | Admin | Super Admin | Super Admin | Super Admin |

Deploy rules with:

```bash
firebase deploy --only firestore:rules
```

---

## 🤖 AI Paper Extraction

The `/admin/upload` workflow uses `POST /api/extract-paper` to transcribe uploaded question paper images or PDFs verbatim into structured JSON + formatted Markdown:
- Preserves question numbering, bilingual English/Hindi wording, inline metadata tags (e.g., `[CO-1, BTL-2, Marks-2]`), MCQ layouts (`&emsp;`), centered `(or)` dividers, LaTeX math (`$...$`), and visual horizontal rules (`---`).
- Supports **full extraction**, **incremental page appends**, and **automatic continuation** for multi-batch papers (filling missing metadata from later pages without overwriting values found on page 1).
- Preserves completed chunk results on transient failures so retries resume at the first unfinished chunk without re-sending earlier pages.

See [data/PAPER_EXTRACTION_PROMPT.md](data/PAPER_EXTRACTION_PROMPT.md) and [data/MARKDOWN_FORMAT_GUIDE.md](data/MARKDOWN_FORMAT_GUIDE.md) for the formatting specification.

---

## 📦 Batch Import Workflow

For offline extraction and bulk seeding of `questionPapers` (`data/extracted-papers/` currently includes 28 extracted JSON files):

```mermaid
flowchart LR
    A["Add scans/PDFs to data/papers/"] --> B["Extract using PAPER_EXTRACTION_PROMPT.md"]
    B --> C["Save JSON in data/extracted-papers/"]
    C --> D["npm run validate:papers"]
    D --> E["npm run import:papers"]
    E --> F["Firestore questionPapers"]
```

1. Add source images/PDFs to `data/papers/`.
2. Format output against [data/PAPER_JSON_PRESET.json](data/PAPER_JSON_PRESET.json) using [data/PAPER_EXTRACTION_PROMPT.md](data/PAPER_EXTRACTION_PROMPT.md).
3. Save one `.json` file per paper inside `data/extracted-papers/` (e.g., `discrete-mathematics-class-test-2024-semester-1.json`).
4. Dry-run validate:
   ```bash
   npm run validate:papers
   ```
5. Import into Firestore:
   ```bash
   npm run import:papers
   ```

---

## 🌐 Deployment

### Vercel Deployment
1. Push changes to GitHub or deploy directly via CLI:
   ```bash
   npm i -g vercel
   vercel --prod
   ```
2. Configure all required `NEXT_PUBLIC_FIREBASE_*` variables and your chosen AI provider key (`GEMINI_API_KEY` + `GEMINI_MODEL="gemini-3-flash-preview"`) in **Vercel → Project Settings → Environment Variables**.
3. **Firebase Authorized Domains (Required for Admin Login):** in **Firebase Console → Authentication → Settings → Authorized domains**, add your deployed domain (e.g., `resoursehub.vercel.app`) to avoid `auth/unauthorized-domain` errors during Google Sign-In.

---

## 📁 Project Structure

```text
resoursehub/
├── data/
│   ├── papers/                 # Source question paper images
│   ├── extracted-papers/       # Structured paper JSON files for bulk import
│   ├── MARKDOWN_FORMAT_GUIDE.md
│   ├── PAPER_EXTRACTION_PROMPT.md
│   └── PAPER_JSON_PRESET.json
├── docs/                       # Architecture, environment, rules, and workflow guides
├── scripts/
│   ├── import-papers.mjs       # Dry-run validator and Firestore importer
│   └── clear-db.ts
├── src/
│   ├── app/
│   │   ├── page.tsx            # Public catalog home (5-column grid)
│   │   ├── papers/[id]/        # Paper reader + PDF export
│   │   ├── saved/              # Bookmarked papers
│   │   ├── contributions/      # Contributors + request submission form
│   │   ├── admin/              # Login, dashboard, papers, upload, requests, contributors, settings
│   │   └── api/extract-paper/  # Authenticated multi-provider AI vision API
│   ├── components/             # PaperMarkdown, PaperCard, FilterBar, Navbar, Footer, etc.
│   ├── lib/                    # Firebase, DB/cache, auth, mock data, PDF/Markdown export, types
│   └── themes/paper/           # Custom Astryx paper theme tokens and styles
├── firestore.rules             # Firestore security rules
├── firebase.json               # Firebase project configuration
└── next.config.ts              # Next.js configuration
```

---

## 📚 Additional Documentation

- [Architecture Overview](docs/architecture.md)
- [Environment Setup](docs/environment.md)
- [Firestore Security Rules](docs/firestore-rules.md)
- [Development & Extraction Workflows](docs/workflows.md)
- [Contributing Guide](docs/contributing.md)

---

<div align="center">
  <p>Built for students and faculty of <strong>Guru Ghasidas Vishwavidyalaya (GGV)</strong>.</p>
  <a href="https://resoursehub.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="https://img.shields.io/badge/Open_GGV_PYQ_Hub-↗-161513?style=flat-square" alt="Open GGV PYQ Hub" />
  </a>
</div>
