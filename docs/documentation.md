# Code Documentation

> Module-level documentation for GGV PYQ Hub codebase.

---

## Module Dependency Graph

```mermaid
graph TD
    subgraph Pages["Pages (src/app)"]
        Home["/ Home"]
        Detail["/ papers/id"]
        Admin["/ admin/*"]
    end

    subgraph Components["Components"]
        PaperCard
        FilterBar
        Navbar
        AdminPreview["AdminPreviewDetailedView"]
        Toast
    end

    subgraph Lib["Library (src/lib)"]
        Firebase["firebase.ts"]
        DB["db.ts"]
        AdminAuth["admin-auth.ts"]
        AdminCtx["admin-context.tsx"]
        Types["types.ts"]
        Data["data.ts"]
        PDF["pdf.ts"]
    end

    Home --> PaperCard
    Home --> FilterBar
    Home --> Navbar
    Detail --> PDF
    Admin --> AdminPreview
    Admin --> AdminCtx
    AdminCtx --> DB
    DB --> Firebase
    AdminAuth --> Firebase
    PaperCard --> Types
    PaperCard --> Data
    DB --> Types

    style Pages fill:#e8f4fd,stroke:#0d6efd
    style Lib fill:#fff3cd,stroke:#ffc107
    style Components fill:#d1e7dd,stroke:#198754
```

---

## 1. Library Modules (`src/lib/`)

### `firebase.ts` — Firebase Initialization

Initializes Firebase app, Firestore, and Auth as singletons. Uses `persistentLocalCache` with `persistentMultipleTabManager` for offline support. Handles HMR re-initialization gracefully.

**Exports:** `app`, `db`, `auth`

**Environment Variables:**
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

---

### `db.ts` — Firestore CRUD Operations

All paper data operations against the `questionPapers` collection.

| Function | Description |
|----------|-------------|
| `getPaper(id)` | Fetch single paper by ID |
| `getAllPapers()` | Fetch all papers (cached in-memory) |
| `addPaperDoc(data)` | Add new paper, returns doc ID |
| `updatePaperDoc(id, updates)` | Update paper fields |
| `deletePaperDoc(id)` | Permanently delete paper |
| `bulkArchiveDocs(ids)` | Archive multiple papers (batch) |
| `bulkDeleteDocs(ids)` | Delete multiple papers (batch) |
| `incrementDownloadCount(id)` | Atomically increment downloads by 1 |
| `invalidatePapersCache()` | Clear in-memory cache |

---

### `admin-auth.ts` — Admin Role Management

Manages `admins` Firestore collection for role-based access.

| Function | Description |
|----------|-------------|
| `isAdmin(email)` | Check admin access. Super admin always returns `true`. |
| `getAllAdmins()` | List all admin emails. |
| `addAdmin(email, addedBy)` | Add new admin (normalized lowercase). |
| `removeAdmin(email)` | Remove admin. Throws for super admin. |
| `ensureSuperAdmin()` | Create super admin doc if missing. |

**Super Admin:** `sushilpatel5113@gmail.com` (hardcoded, cannot be removed)

---

### `admin-context.tsx` — Admin State Management

React Context provider wrapping admin panel. Provides `papers`, `addPaper`, `updatePaper`, `archivePaper`, `restorePaper`, `deletePaper`, `bulkArchive`, `bulkDelete`.

**Hook:** `useAdminPapers()`

---

### `types.ts` — TypeScript Definitions

| Type | Values |
|------|--------|
| `ExamType` | `"End Semester" \| "Class Test"` |
| `Department` | 13 department names |
| `CourseType` | 10 course programs |
| `FileFormat` | `"PDF" \| "DOCX"` |
| `Paper` | Public paper interface |
| `AdminPaper` | Extends Paper with `status`, `uploadedBy` |
| `FilterState` | Filter/search state shape |

---

### `data.ts` — Static Constants

Dropdown options (`DEPARTMENT_OPTIONS`, `COURSE_TYPE_OPTIONS`, `EXAM_TYPE_OPTIONS`), `SEMESTERS_BY_COURSE` map, and badge color mappings (`EXAM_TYPE_COLORS`, `DEPT_COLORS`).

---

### Other Modules

- **`pdf.ts`** — Client-side PDF generation via `html2pdf.js`
- **`markdown-export.ts`** — Downloadable `.md` file export
- **`useBookmarks.ts`** — localStorage bookmark hook
- **`contributors.ts`** — CRUD for `contributors` collection

---

## 2. Components (`src/components/`)

```mermaid
graph TD
    subgraph Layout["Layout Components"]
        Navbar
        Footer
        Sidebar
    end

    subgraph PaperDisplay["Paper Display"]
        PaperCard
        AdminPreview["AdminPreviewDetailedView"]
        MermaidDiagram
    end

    subgraph Filtering["Filter System"]
        FilterBar
        FilterDrawer
        ResultsBar
    end

    subgraph Feedback["Feedback / State"]
        Toast
        EmptyState
        LoadingSkeletons
        Pagination
    end

    style Layout fill:#f8f9fa,stroke:#dee2e6
    style PaperDisplay fill:#e8f4fd,stroke:#0d6efd
    style Filtering fill:#fff3cd,stroke:#ffc107
    style Feedback fill:#d1e7dd,stroke:#198754
```

| Component | Description |
|-----------|-------------|
| `AdminPreviewDetailedView` | Full paper preview for admin (upload form + list modal) |
| `Navbar` | Site-wide top navigation |
| `Footer` | Site-wide footer |
| `Sidebar` | Public site filter panel |
| `FilterBar` | Inline filter controls |
| `FilterDrawer` | Mobile slide-out filter drawer |
| `PaperCard` | Paper summary card for grid/list views |
| `Pagination` | Page navigation controls |
| `ResultsBar` | Result count and active filter summary |
| `EmptyState` | Placeholder for empty filter results |
| `LoadingSkeletons` | Skeleton loading states |
| `MermaidDiagram` | Renders Mermaid syntax in paper content |
| `Toast` | Toast notification system with `ToastProvider` |

---

## 3. Pages (`src/app/`)

### Public Routes

| Route | Description |
|-------|-------------|
| `/` | Paper listing with filters, search, pagination |
| `/papers/[id]` | Paper detail with markdown + download |
| `/saved` | Bookmarked papers (localStorage) |
| `/contributions` | Paper requests and contributor info |

### Admin Routes

| Route | Description |
|-------|-------------|
| `/admin/login` | Google Sign-In |
| `/admin/dashboard` | Analytics overview |
| `/admin/papers` | Paper CRUD table with bulk actions |
| `/admin/upload` | Upload/edit form with live preview |
| `/admin/requests` | Paper request moderation |
| `/admin/contributors` | Contributor management |
| `/admin/settings` | Admin user management |
