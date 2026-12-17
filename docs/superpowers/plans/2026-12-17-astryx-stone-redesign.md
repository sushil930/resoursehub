# Astryx Stone Redesign Implementation Plan

> **For agentic workers:** Executed natively with strict step-by-step verification against [2026-12-17-astryx-stone-redesign-design.md](file:///home/suseal/Projects/resoursehub/docs/superpowers/specs/2026-12-17-astryx-stone-redesign-design.md).

**Goal:** Redesign both the public GGV PYQ Hub pages and `/admin` control panel using `@astryxdesign/core@0.7.28` and `@astryxdesign/theme-stone@0.7.28` while preserving all data, mock/Firebase modes, search, filters, PDF export, Mermaid diagrams, and AI extraction workflows.

**Architecture:** Layered Tailwind v3 coexistence (`src/app/layers.css` + `@layer tw-preflight` in `src/app/globals.css`) paired with root `<Theme>` (`src/components/AppProviders.tsx`) and Astryx primitives/templates across all 11 routes.

**Tech Stack:** Next.js `16.2.4` (Turbopack), React `19.2.4`, TypeScript `5`, Tailwind CSS `3.4.19`, `@astryxdesign/core@0.7.28`, `@astryxdesign/cli@0.7.28`, `@astryxdesign/theme-stone@0.7.28`, `@stylexjs/stylex`, `@heroicons/react`.

**Spec:** [2026-12-17-astryx-stone-redesign-design.md](file:///home/suseal/Projects/resoursehub/docs/superpowers/specs/2026-12-17-astryx-stone-redesign-design.md)

## Global Constraints
- Pin `@astryxdesign/core` and `@astryxdesign/cli` to exact `0.7.28` (no `^` or `~`).
- Read `astryx component <Name>` before writing code with any Astryx component.
- Preserve `NEXT_PUBLIC_USE_MOCK_DATA` / Firebase behavior, `#paper-content-area` PDF export, `MermaidDiagram`, and `prose` markdown styling.
- Verify Foundation Smoke Test (non-zero button `paddingInline`), light + dark modes, `npx tsc --noEmit`, and `npm run build`.

## Review Focus
- Cascade layer order breaking Astryx component padding/borders under Tailwind v3 (`layers.css` vs `globals.css`).
- `Navbar` cross-route `?q=` search & `/` shortcut syncing cleanly with `src/app/page.tsx` `<Suspense>`.
- `/admin/upload` preserving free-text/AI-extracted `Department` & `Course Type` alongside quick-pick suggestions.
- Light/dark sync between `<Theme mode={mode}>` and Tailwind `.dark` class (`prose-invert`, `MermaidDiagram`).
- `html2pdf.js` capture on `#paper-content-area` and `AdminPreviewDetailedView` inside `Dialog`.

---

### Task 1: Package Install, Astryx Init & Stone Theme Setup
- Install `@astryxdesign/core@0.7.28 @astryxdesign/cli@0.7.28 @astryxdesign/theme-stone@0.7.28 @stylexjs/stylex @heroicons/react`.
- Run `npx astryx init` and `npx astryx theme add stone`; inspect generated `AGENTS.md` and `src/astryx-themes.ts`.

### Task 2: CSS Cascade Layers, Root Providers & Toast Bridge
**Interfaces:** `src/app/layers.css`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/AppProviders.tsx` (`useThemeMode()`), `src/components/Toast.tsx` (`ToastProvider`, `useToast()`).
- Create `src/app/layers.css` declaring `@layer reset, tw-preflight, astryx-base, astryx-theme;`.
- Update `src/app/globals.css` with Astryx CSS imports and `@layer tw-preflight { @tailwind base; }`.
- Build `AppProviders` wrapping `<Theme theme={themes[defaultThemeSlug]} mode={mode}>` and synced `.dark` class + `localStorage("theme")`.
- Rebuild `ToastProvider` using Astryx `Toast` / token surfaces.

### Task 3: Public Navigation, Footer Request Dialog & Home Browse (`/`)
**Interfaces:** `src/components/Navbar.tsx`, `src/components/Footer.tsx`, `src/components/FilterBar.tsx`, `src/components/FilterDrawer.tsx`, `src/components/ResultsBar.tsx`, `src/components/PaperCard.tsx`, `src/components/Sidebar.tsx`, `src/components/Pagination.tsx`, `src/components/EmptyState.tsx`, `src/components/LoadingSkeletons.tsx`, `src/app/page.tsx`.
- Inspect Astryx component APIs (`TopNav`, `Card`, `Button`, `IconButton`, `Badge`, `Token`, `ToggleButtonGroup`, `Selector`, `Drawer`, `Dialog`, `Slider`, `Pagination`, `EmptyState`, `Skeleton`, `List`, `TextInput`, `Heading`, `Text`, `Divider`).
- Implement `Navbar` cross-route `?q=` search + `/` shortcut and `Footer` `Dialog`.
- Refactor `src/app/page.tsx` with `<Suspense>` + `?q=` sync and migrate browse UI components.

### Task 4: Public Detail, Saved & Contributions (`/papers/[id]`, `/saved`, `/contributions`)
**Interfaces:** `src/app/papers/[id]/page.tsx`, `src/app/saved/page.tsx`, `src/app/contributions/page.tsx`.
- Migrate `/papers/[id]` to `detail-page` two-column layout (`Card`, `Badge`, `Button`, `MetadataList`, `Token`, `Divider`, `Skeleton`, preserving `#paper-content-area`, `MermaidDiagram`, PDF download, and Gemini solve).
- Migrate `/saved` and `/contributions` (using shared `Navbar`, `Footer`, `Card`, `Avatar`, `EmptyState`).

### Task 5: Admin Shell & All Admin Routes (`/admin/*`)
**Interfaces:** `src/app/admin/layout.tsx`, `src/app/admin/login/page.tsx`, `src/app/admin/dashboard/page.tsx`, `src/app/admin/papers/page.tsx`, `src/components/AdminPreviewDetailedView.tsx`, `src/app/admin/upload/page.tsx`, `src/app/admin/requests/page.tsx`, `src/app/admin/contributors/page.tsx`, `src/app/admin/settings/page.tsx`.
- Migrate `AdminLayout` to `AppShell` + `TopNav` + `SideNav` (`shell-nav` pattern) + `Breadcrumbs` + theme toggle.
- Migrate `/admin/login` (`login-card`), `/admin/dashboard` (`dashboard` stat cards + `ProgressBar` + `Table`), `/admin/papers` (`table-filter` + `Table` + `AlertDialog` + `Dialog`), `/admin/upload` (two-column cards with `TextInput` + suggestion `Token`s for Department/Course Type, `Selector` for Exam Type, `TextArea`, AI extraction `Banner`s, and `AdminPreviewDetailedView`), `/admin/requests`, `/admin/contributors`, and `/admin/settings`.

### Task 6: Compliance Audit, Foundation Smoke Test, Build & Visual Verification
- Re-read modified components for stray raw `<div>`/`<span>`/hardcoded `#hex` where Astryx components/tokens apply.
- Run `npx tsc --noEmit && npm run build`.
- Start dev/prod server and verify rendered pages + Foundation Smoke Test (`getComputedStyle(button).paddingInline !== '0px'`) + light & dark mode in headless browser / browser subagent.
