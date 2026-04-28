# Architecture

> System architecture for GGV PYQ Hub — a question paper repository for Guru Ghasidas Vishwavidyalaya.

---

## 1. High-Level Overview

```mermaid
graph TD
    subgraph Browser["Client - Browser"]
        PS["Public Site<br/>(Next.js)"]
        AP["Admin Panel<br/>(Next.js)"]
        FA["Firebase Auth<br/>(Google Sign-In)"]
        SDK["Firebase SDK<br/>(Client-side)"]
    end

    PS --> SDK
    AP --> SDK
    FA --> SDK
    SDK --> FS[("Cloud Firestore<br/>(NoSQL DB)")]

    style Browser fill:#f8f9fa,stroke:#dee2e6,stroke-width:2px
    style FS fill:#fff3cd,stroke:#ffc107,stroke-width:2px
    style SDK fill:#e8f4fd,stroke:#0d6efd,stroke-width:1px
```

GGV PYQ Hub is a **fully client-side rendered** Next.js application. There is no custom backend server — all data persistence happens directly through the Firebase SDK talking to Cloud Firestore. Authentication is handled by Firebase Auth with Google Sign-In. Security is enforced entirely through Firestore Security Rules.

---

## 2. Tech Stack

| Layer            | Technology                          | Version    |
|------------------|-------------------------------------|------------|
| Framework        | Next.js (App Router, Turbopack)     | 16.2.4     |
| UI Library       | React                               | 19.2.4     |
| Language         | TypeScript                          | 5.x        |
| Styling          | Tailwind CSS + `@tailwindcss/typography` | 3.4.19 |
| Database         | Cloud Firestore (Firebase)          | SDK 12.12.1 |
| Auth             | Firebase Auth (Google provider)     | SDK 12.12.1 |
| Markdown         | `react-markdown` + `marked`         | 10.x / 18.x |
| Diagrams         | Mermaid                             | 11.14.0    |
| PDF Export       | html2pdf.js                         | 0.14.0     |
| Dev Server       | Turbopack (via `next dev`)          | —          |

---

## 3. Directory Structure

```
resoursehub/
├── docs/                          # Project documentation (you are here)
├── data/
│   ├── papers/                    # Raw source images/PDFs of question papers
│   ├── extracted-papers/          # JSON files ready for Firestore import
│   ├── PAPER_JSON_PRESET.json     # JSON schema template
│   ├── PAPER_EXTRACTION_PROMPT.md # AI extraction prompt
│   └── MARKDOWN_FORMAT_GUIDE.md   # Content formatting guide
├── scripts/
│   ├── import-papers.mjs          # Firestore import script
│   └── clear-db.ts                # Database wipe utility
├── public/                        # Static assets
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout (Inter font, ToastProvider)
│   │   ├── page.tsx               # Home / paper listing page
│   │   ├── globals.css            # Global styles + Tailwind directives
│   │   ├── papers/
│   │   │   └── [id]/page.tsx      # Individual paper detail view
│   │   ├── saved/                 # Bookmarked papers (localStorage)
│   │   ├── contributions/         # Contribution/request page
│   │   ├── admin/
│   │   │   ├── layout.tsx         # Admin shell (sidebar, auth gate)
│   │   │   ├── page.tsx           # Admin redirect
│   │   │   ├── login/             # Admin login page
│   │   │   ├── dashboard/         # Analytics dashboard
│   │   │   ├── papers/            # Paper management (CRUD table)
│   │   │   ├── upload/            # Paper upload/edit form + live preview
│   │   │   ├── requests/          # Paper request moderation
│   │   │   ├── contributors/      # Contributor management
│   │   │   └── settings/          # Admin settings
│   │   └── api/                   # API routes (if any)
│   ├── components/
│   │   ├── AdminPreviewDetailedView.tsx  # Reusable detailed paper preview
│   │   ├── EmptyState.tsx
│   │   ├── FilterBar.tsx
│   │   ├── FilterDrawer.tsx
│   │   ├── Footer.tsx
│   │   ├── LoadingSkeletons.tsx
│   │   ├── MermaidDiagram.tsx
│   │   ├── Navbar.tsx
│   │   ├── Pagination.tsx
│   │   ├── PaperCard.tsx
│   │   ├── ResultsBar.tsx
│   │   ├── Sidebar.tsx
│   │   └── Toast.tsx
│   └── lib/
│       ├── firebase.ts            # Firebase app + Firestore + Auth init
│       ├── db.ts                  # Firestore CRUD operations
│       ├── admin-auth.ts          # Admin role management
│       ├── admin-context.tsx       # React context for admin state
│       ├── types.ts               # TypeScript type definitions
│       ├── data.ts                # Static constants (departments, etc.)
│       ├── pdf.ts                 # PDF generation utilities
│       ├── markdown-export.ts     # Markdown export utilities
│       ├── contributors.ts        # Contributor data operations
│       └── useBookmarks.ts        # localStorage bookmark hook
├── firestore.rules                # Firestore Security Rules
├── firebase.json                  # Firebase project config
├── tailwind.config.js             # Tailwind configuration
├── DESIGN.md                      # Cal.com-inspired design system
└── package.json
```

---

## 4. Data Model

### Firestore Collections

```mermaid
erDiagram
    questionPapers {
        string id PK
        string title
        string subject
        string department
        string examType
        string courseType
        string courseCode
        int year
        int semester
        string content
        int downloads
        string status
        string addedDate
    }
    admins {
        string email PK
        timestamp addedAt
        string addedBy
    }
    paperRequests {
        string id PK
        string title
        string description
        timestamp createdAt
    }
    contributors {
        string id PK
        string name
        string email
    }
```

### Paper Document Schema

```typescript
interface AdminPaper {
  id: string;           // Firestore document ID
  title: string;        // "Data Structures & Algorithms"
  subject: string;      // "Data Structures"
  department: string;   // "Computer Science"
  examType: string;     // "End Semester" | "Class Test"
  courseType: string;    // "BCA" | "B.Tech" | etc.
  courseCode: string;    // "CS301"
  year: number | null;  // 2024
  semester: number;     // 1–10
  topics: string[];     // ["Arrays", "Linked Lists"]
  content: string;      // Markdown of full paper
  fileFormat: string;   // "PDF"
  fileSize: string;     // "2.5 MB"
  downloads: number;    // Download counter
  addedDate: string;    // ISO date "2024-01-15"
  status: string;       // "active" | "archived"
  uploadedBy: string;   // "admin"
}
```

---

## 5. Authentication & Authorization

### Flow

```mermaid
flowchart LR
    A["User clicks Sign In"] --> B["Firebase Auth<br/>(Google Provider)"]
    B --> C{"Email in admins<br/>collection?"}
    C -- Yes --> D["Admin session<br/>established"]
    C -- No --> E["Redirected to<br/>public site"]

    style B fill:#e8f4fd,stroke:#0d6efd
    style D fill:#d1e7dd,stroke:#198754
    style E fill:#f8d7da,stroke:#dc3545
```

### Role Hierarchy

| Role         | Access                                              |
|--------------|-----------------------------------------------------|
| Super Admin  | Hardcoded (`sushilpatel5113@gmail.com`). Full CRUD + manage other admins. Cannot be removed. |
| Admin        | Email in `admins` collection. Full paper CRUD.      |
| Public User  | Read all papers. Increment download counts. Submit paper requests. |

### Firestore Security Rules Summary

| Collection       | Read           | Create         | Update                            | Delete         |
|------------------|----------------|----------------|-----------------------------------|----------------|
| `questionPapers` | Anyone         | Admin only     | Admin, OR public +1 download only | Admin only     |
| `admins`         | Admin only     | Super Admin    | Super Admin                       | Super Admin    |
| `paperRequests`  | Admin only     | Anyone         | Admin only                        | Admin only     |
| `contributors`   | Anyone         | Admin only     | Admin only                        | Admin only     |

---

## 6. Data Flow

### Paper Upload Flow

```mermaid
flowchart TD
    A["Admin fills upload form"] --> B{"Validate:<br/>title, subject, dept"}
    B -- Invalid --> C["Show errors"]
    B -- Valid --> D["Sanitize payload<br/>(fallback defaults)"]
    D --> E{"Edit mode?"}
    E -- Yes --> F["updateDoc()"]
    E -- No --> G["addDoc()"]
    F --> H["Invalidate papers cache"]
    G --> H
    H --> I["Redirect to Manage Papers"]

    style B fill:#fff3cd,stroke:#ffc107
    style H fill:#e8f4fd,stroke:#0d6efd
    style I fill:#d1e7dd,stroke:#198754
```

### Paper Import Flow (Bulk)

```mermaid
flowchart LR
    A["Raw images in<br/>data/papers/"] --> B["AI extraction"]
    B --> C["JSON files in<br/>data/extracted-papers/"]
    C --> D["npm run<br/>validate:papers"]
    D --> E{"Valid?"}
    E -- No --> F["Fix JSON errors"]
    F --> D
    E -- Yes --> G["npm run<br/>import:papers"]
    G --> H["Upsert to Firestore"]
    H --> I["Papers live on<br/>public site"]

    style E fill:#fff3cd,stroke:#ffc107
    style I fill:#d1e7dd,stroke:#198754
```

### Public Download Flow

```mermaid
flowchart LR
    A["User clicks Download"] --> B["incrementDownloadCount(id)<br/>Firestore increment +1"]
    B --> C{"Format?"}
    C -- PDF --> D["html2pdf.js generates PDF"]
    C -- Markdown --> E["Export .md file"]
    D --> F["File downloaded<br/>to device"]
    E --> F

    style F fill:#d1e7dd,stroke:#198754
```

---

## 7. Caching Strategy

| Cache Type              | Scope           | Invalidation                    |
|-------------------------|-----------------|----------------------------------|
| Firestore persistent cache | Per-browser tab | Automatic (Firebase SDK)        |
| In-memory papers cache  | Per-session     | `invalidatePapersCache()` after any admin mutation |
| localStorage bookmarks  | Per-browser     | User-managed                    |

The Firebase SDK is initialized with `persistentLocalCache` and `persistentMultipleTabManager` for offline-first behavior and multi-tab synchronization.

---

## 8. Deployment Considerations

- **Hosting**: Static export or Vercel/Netlify deployment via `next build`
- **Environment Variables**: All Firebase config via `NEXT_PUBLIC_FIREBASE_*` in `.env.local`
- **Firestore Rules**: Deployed separately via `firebase deploy --only firestore:rules`
- **No Server Functions**: The app has no server-side API routes or Cloud Functions — all logic runs client-side
