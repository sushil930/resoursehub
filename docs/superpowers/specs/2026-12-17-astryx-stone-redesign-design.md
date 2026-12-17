# Astryx Stone Redesign Specification

**Date:** 2026-12-17
**Project:** GGV PYQ Hub (`resoursehub`)
**Selected Approach:** Approach A — Astryx Shell + Primitives with Layered Tailwind v3 Coexistence
**Selected Theme:** `@astryxdesign/theme-stone` (`stone`), across both public routes and `/admin` routes.

---

## 1. Intent & Why

Redesign the entire GGV PYQ Hub web application using the Astryx design system (`@astryxdesign/core`) and its warm editorial **`stone`** theme (`@astryxdesign/theme-stone`) so the public student archive and the admin control panel share a cohesive, accessible, token-driven UI component library without custom ad-hoc CSS styling.

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
- Install `@astryxdesign/core@0.7.28`, `@astryxdesign/cli@0.7.28`, `@astryxdesign/theme-stone@0.7.28`, `@stylexjs/stylex`, and `@heroicons/react` (exact version match between `@astryxdesign/core` and `@astryxdesign/cli`).
- Run `astryx init` and `astryx theme add stone` to generate the Astryx theme module and project agent docs.
- Configure Astryx's official Tailwind v3 cascade layer setup (`src/app/layers.css` + `@layer tw-preflight` around `@tailwind base`) so Astryx reset, component base (`astryx-base`), theme (`astryx-theme`), and Tailwind utilities coexist cleanly without overriding component padding/tokens.
- Wrap the app root in `<Theme>` (with light/dark mode synchronized across Astryx `<Theme mode={mode}>` and Tailwind `.dark` class for markdown prose) and unify toast notifications through Astryx `Toast` / `ToastProvider`.
- Rebuild all **4 public routes** (`/`, `/papers/[id]`, `/saved`, `/contributions`), the `Footer` request modal, and all **7 `/admin` routes** (`/admin/login`, `/admin/dashboard`, `/admin/papers`, `/admin/upload`, `/admin/requests`, `/admin/contributors`, `/admin/settings`) from Astryx page templates and primitives.
- Preserve every existing workflow: live search + `/` keyboard shortcut, exam-type filter + advanced filters (department, course, year range, semesters, sort), bookmarks (`localStorage`), client-side PDF generation (`html2pdf.js` on `#paper-content-area`), Mermaid diagram rendering, Gemini solve prompt copy, paper request submission, contributors showcase, and full admin CRUD / bulk actions / AI paper extraction / mock + Firebase modes.

### Non-Goals
- Do not rewrite data-layer modules (`src/lib/db.ts`, `src/lib/contributors.ts`, `src/lib/requests.ts`, `src/lib/admin-auth.ts`, `src/lib/mock-data.ts`, `src/app/api/extract-paper/route.ts`).
- Do not remove Tailwind CSS v3 or `@tailwindcss/typography` (`prose` markdown rendering and existing responsive layout utilities remain layered and usable where Astryx lacks a markdown-prose component).
- Do not introduce StyleX build-time compiler plugins or swizzle Astryx components; use the prebuilt Astryx Plain CSS + layered Tailwind path compatible with Next.js 16 Turbopack.

### Anti-Goals
- Broken CSS layer ordering causing Astryx buttons/inputs/cards to lose padding or theme variables.
- Breaking light/dark mode parity or breaking `#paper-content-area` PDF export / `MermaidDiagram` dark/light rendering.
- Dropping existing filter options, keyboard shortcuts, or admin confirmation prompts.

## 3. Constraints

- **Stack:** Next.js `16.2.4` (App Router, Turbopack), React `19.2.4`, TypeScript `5`, Tailwind CSS `3.4.19` (`darkMode: 'class'`).
- **Package Pinning:** `@astryxdesign/core` and `@astryxdesign/cli` must be pinned to `0.7.28` (no `^` or `~`).
- **Astryx Component Contract:** Before using any Astryx component, read `astryx component <Name>` via the CLI to confirm exact prop names (e.g., `label` for buttons/badges/tokens/tabs, `isOpen`/`isDisabled` booleans, `value`/`onChange` for inputs) rather than guessing from other UI libraries.
- **Verification Gate:** Pass Astryx's Foundation Smoke Test (non-zero button padding in rendered DOM), verify light and dark modes, pass `npx tsc --noEmit`, and pass `npm run build`.

## 4. Approaches Considered

1. **Approach A — Astryx Shell + Primitives with Layered Tailwind v3 Coexistence (Selected):**
   Uses `@astryxdesign/core` + `@astryxdesign/theme-stone` prebuilt CSS in explicit cascade layers alongside layered Tailwind v3 (`@layer tw-preflight` for base, utilities unlayered for local layout helpers and `@tailwindcss/typography` `prose`). Fits Next.js 16 Turbopack cleanly and preserves markdown/PDF rendering with zero compiler risk.
2. **Approach B — Pure Astryx + StyleX (Strip Tailwind Completely):**
   Removes Tailwind and `@tailwindcss/typography`, adds `@stylexswc/nextjs-plugin`, and manually re-styles markdown tables, headings, lists, and code blocks. Rejected due to unnecessary bundler complexity and regression risk on markdown paper rendering.

## 5. Architecture & Surface Design

### 5.1 Foundation, CSS Layers & Theme Provider
- **`src/app/layers.css`** (imported first in `src/app/layout.tsx`, before `globals.css` and any Astryx/theme imports):
  Declares `@layer reset, tw-preflight, astryx-base, astryx-theme;` so Tailwind utilities remain unlayered (winning when explicitly applied) while Astryx `astryx-base` and `astryx-theme` sit cleanly above `reset` and `tw-preflight`.
- **`src/app/globals.css`**:
  - Imports `@astryxdesign/core/reset.css` and `@astryxdesign/core/astryx.css` (plus `@import "./layers.css"` is already loaded first in `layout.tsx`).
  - Wraps `@tailwind base;` inside `@layer tw-preflight { @tailwind base; }` and keeps `@tailwind components; @tailwind utilities;`.
  - Removes old hardcoded `#ffffff` / `#111111` body/article/input overrides that conflict with `<Theme>` tokens, retaining only scrollbar styling and scoped `.prose` / `.mermaid` helpers.
- **`src/components/AppProviders.tsx`** (client provider mounted in `src/app/layout.tsx`):
  - Manages `themeMode` (`"light" | "dark"`, initialized from `localStorage.getItem("theme")` or OS `prefers-color-scheme`), toggles `.dark` on `<html>`, and wraps children in `<Theme theme={themes[defaultThemeSlug]} mode={themeMode}>` (from `src/astryx-themes.ts` generated by `astryx theme add stone`).
  - Provides a shared `useThemeMode()` context so `Navbar`, `ContributionsPage`, and `AdminLayout` all toggle the root theme mode cleanly.
  - Bridges `useToast()` (`showToast(message, type)`) onto Astryx's toast mechanism (or styled with Astryx `Toast` / `Banner` primitives) inside `<Theme>`.

### 5.2 Public Shell & Routes
- **Shared Public Header (`src/components/Navbar.tsx`) & Footer (`src/components/Footer.tsx`):**
  - `Navbar`: Astryx `TopNav` with GGV PYQ Hub logo/link, centered `TextInput` search field (preserving `/` shortcut across all public routes: live filtering on `/` and `/saved`, and submitting with Enter to `/?q=...` on `/papers/[id]` and `/contributions`), navigation links (`Browse`, `Saved`, `Contributors`), theme toggle `IconButton`, and mobile menu support. `src/app/page.tsx` reads and syncs `?q=` via `useSearchParams()` inside a `<Suspense>` boundary.
  - `Footer`: Clean token-backed footer with Quick Links and an Astryx `Dialog` for "Request a Paper" (`TextInput`s, `Selector`, `Button`s) wired to `addPaperRequest`.
- **Home / Browse (`src/app/page.tsx` + `FilterBar`, `FilterDrawer`, `ResultsBar`, `PaperCard`, `Sidebar`, `Pagination`, `EmptyState`, `LoadingSkeletons`):**
  - Structured after Astryx's **`library`** template inside a responsive `Layout` / `Container`.
  - `FilterBar`: Astryx `ToggleButtonGroup` for exam type (`All`, `End Semester`, `Class Test`) + `Button` with active filter count `Badge` to open the Advanced Filter panel.
  - `FilterDrawer`: Astryx `Drawer` (or collapsible `Card`/`Section`) using Astryx `Selector` (Department, Course, Sort By), year range controls (`Slider` or numeric range inputs), and `ToggleButton` grid for Semesters, plus `Reset All` and `Apply Filters` `Button`s.
  - `ResultsBar`: Result count `Text`, `ToggleButtonGroup` for grid/list view switch, and removable `Token` chips for active filters.
  - `PaperCard`: Astryx `Card` (grid or horizontal list layout) with exam type & course code `Badge`s, `Heading`/`Text`, `Token`s for topics, bookmark `IconButton`, download count `Text`, and `Download PDF` `Button`.
  - `Sidebar`: Astryx `Card` + `List`/`ListItem` for "Recently Added" papers.
  - `Pagination`, `EmptyState`, `LoadingSkeletons`: Migrated to Astryx `Pagination` (or button group), `EmptyState`, and `Skeleton` primitives.
- **Paper Detail (`src/app/papers/[id]/page.tsx`):**
  - Follows Astryx's **`detail-page`** two-column pattern (`Layout` / responsive 2-column grid with sticky side rail).
  - Left column: Astryx `Card` with `Badge`s, `Heading`, metadata row, `Divider`, and `#paper-content-area` rendering `ReactMarkdown` + `remarkGfm` + `MermaidDiagram` inside `@tailwindcss/typography` `prose`.
  - Right rail: Astryx `Card` ("Paper Tools") with `Button`s ("Solve with Gemini", secondary; "Download PDF", primary), `Divider`, `MetadataList` for Quick Info, `Divider`, and `Token` chips for Topics.
- **Saved (`/saved`) & Contributions (`/contributions`):**
  - `/saved`: Uses shared `Navbar`, `Footer`, `PaperCard` grid, and Astryx `EmptyState`.
  - `/contributions`: Uses shared `Navbar`, `Footer`, centered hero `Heading`/`Text` + stat summary, and a responsive `Grid` of Astryx `Card`s featuring Astryx `Avatar`s and contributor metadata.

### 5.3 Admin Shell & Routes (`/admin/*`)
- **Admin Shell (`src/app/admin/layout.tsx`):**
  - Follows Astryx's **`shell-nav`** pattern (`AppShell` + `TopNav` + `SideNav`) using Astryx nav items for `Dashboard`, `Manage Papers`, `Upload Paper`, `Requests`, `Contributors`, `Settings`, `View Site`, and `Logout`, plus theme mode toggle and admin/mock badge in `TopNav`.
  - Preserves existing auth gate (`isMockAdminSignedIn()` in mock mode, Firebase `onAuthStateChanged` + `isAdmin()` otherwise).
- **Admin Login (`src/app/admin/login/page.tsx`):**
  - Follows **`login-card`** template (`Center` + `Card` + `Heading`/`Text` + `Banner` for error + `Button` for Google / Mock Admin login).
- **Admin Dashboard (`src/app/admin/dashboard/page.tsx`):**
  - Follows **`dashboard`** layout: 4 stat `Card`s (`Total Papers`, `Active`, `Archived`, `Total Downloads`), Department distribution `Card` using Astryx `ProgressBar` rows, and Recent Uploads `Table` / `List`.
- **Admin Manage Papers (`src/app/admin/papers/page.tsx`) & Preview (`AdminPreviewDetailedView.tsx`):**
  - Follows **`table-filter`** pattern: toolbar `Card` with `TextInput` search, `ToggleButtonGroup` status filter (`all` / `active` / `archived`), bulk action `Button`s, Astryx `Table` with row selection & sorting, `AlertDialog` for delete/archive confirmations, and `Dialog` wrapping `AdminPreviewDetailedView` (restyled with Astryx `Card`, `Badge`, `MetadataList`, `Token`, preserving `prose` markdown).
- **Admin Upload (`src/app/admin/upload/page.tsx`):**
  - Structured with Astryx `Card` sections (`form-two-column` / stacked cards): multi-page image upload & AI extraction section with `Banner` status feedback, metadata inputs (`TextInput` for Title/Subject/Course Code, Astryx `TextInput` paired with quick-pick `Token` suggestions from `DEPARTMENT_OPTIONS` & `COURSE_TYPE_OPTIONS` for Department & Course Type so custom/AI-extracted values remain editable, `Selector` for Exam Type, `NumberInput`/`TextInput` for Year & Semester, topic `Tokenizer` or `TextInput` + `Token`s), markdown `TextArea`, live preview `Dialog` / panel, and save/cancel `Button`s.
- **Admin Requests (`src/app/admin/requests/page.tsx`):**
  - Header + refresh `Button` + Astryx `Table` showing subject, course, semester, year, exam type `Badge`, status `Badge`, and toggle/delete `IconButton` actions (with `AlertDialog` delete confirmation).
- **Admin Contributors (`src/app/admin/contributors/page.tsx`):**
  - Header + collapsible Add/Edit `Card` (`TextInput`s + `Button`s) + contributor `Grid` of Astryx `Card`s with `Avatar`, edit/remove `IconButton`s, and `AlertDialog` confirmation.
- **Admin Settings (`src/app/admin/settings/page.tsx`):**
  - Follows **`settings`** layout: `Card` for adding a new admin (`TextInput` + `Button`, shown for super admin) and `Card`/`Table` or `List` for current admins with role `Badge` and remove `Button`.

## 6. Left to the Builder

- Exact Astryx component prop mappings verified via `astryx component <Name>` during implementation (e.g., exact `Table`, `Selector`, `Dialog`, `AlertDialog`, `Drawer`, `Toast`, `Pagination`, `AppShell`, `SideNav`, `TopNav`, `ProgressBar`, `MetadataList`, `Slider` props).
- Exact Astryx spacing/typography token scales (`gap`, `padding`) and `@heroicons/react` icon choices within Astryx buttons/nav items.
- Removing any leftover unused Cal.com color/shadow definitions in `tailwind.config.js` once all components are migrated (keeping `darkMode: 'class'` and `@tailwindcss/typography`).
