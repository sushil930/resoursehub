# Contributing

> How to contribute to GGV PYQ Hub.

---

## Getting Started

```mermaid
flowchart LR
    A["Fork repo"] --> B["Clone & setup"]
    B --> C["Create feature branch"]
    C --> D["Make changes"]
    D --> E["Test locally"]
    E --> F["Submit PR"]
    F --> G["Review & merge"]

    style A fill:#f8f9fa,stroke:#dee2e6
    style F fill:#e8f4fd,stroke:#0d6efd
    style G fill:#d1e7dd,stroke:#198754
```

1. Fork the repository
2. Clone your fork and set up the dev environment (see [workflows.md](./workflows.md#1-development-setup))
3. Create a feature branch: `git checkout -b feature/your-feature`
4. Make your changes
5. Test locally with `npm run dev`
6. Submit a Pull Request

## Project Structure

See [architecture.md](./architecture.md#3-directory-structure) for the full directory layout.

## Code Conventions

### TypeScript
- Strict mode enabled
- All components are typed — no `any` without justification
- Use types from `src/lib/types.ts` for paper-related data

### Styling
- Tailwind CSS for all styling
- Follow the Cal.com-inspired design system in `DESIGN.md`
- Use the established color palette and shadow system

### Components
- Functional components with hooks only
- Client components marked with `"use client"` directive
- Keep components focused — one responsibility per file

### Firestore Data
- Never pass `undefined` to Firestore — always use fallback defaults
- Use `invalidatePapersCache()` after any data mutation
- Batch operations for bulk actions (archive/delete)

## Contributing Papers

The easiest way to contribute is by adding question papers:

1. Place paper images/PDFs in `data/papers/`
2. Follow the [Paper Extraction Workflow](./workflows.md#2-paper-extraction-workflow)
3. Submit a PR with the new JSON files in `data/extracted-papers/`

## Reporting Issues

- Use GitHub Issues
- Include: steps to reproduce, expected behavior, actual behavior
- For UI bugs: include a screenshot
- For console errors: include the full error message and stack trace
