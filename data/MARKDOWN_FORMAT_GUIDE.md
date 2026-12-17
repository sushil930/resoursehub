# Question Paper Markdown Format Guide

Use this format when extracting or authoring question paper `content`. Keep the paper readable, close to the original exam structure, and strictly valid CommonMark / GitHub Flavored Markdown (GFM).

## Format

```md
> **Time:** 3 Hours · **Max Marks:** 70

## Instructions

- Attempt all questions from Section A.
- Attempt any five questions from Section B.

## Section A (2 × 10 = 20 marks)

### Q1(A) (2 marks)
First short question.

### Q1(B) (2 marks)
Second short question with options:

- **a)** Option one
- **b)** Option two
- **c)** Option three
- **d)** Option four

## Section B (Attempt Any Five) (10 × 5 = 50 marks)

### Q2 (10 marks)
Question prompt with sub-parts:

1. **(a)** First part.
2. **(b)** Second part.

### Q3 (10 marks)
Question with tabular data:

| Process | Arrival Time | Burst Time |
| --- | --- | --- |
| P1 | 0 | 5 |
| P2 | 1 | 3 |
```

## Rules

1. **No duplicate title/metadata header:** Do not repeat `# Subject`, `**Course:**`, `**Semester:**`, `**Year:**`, `**Course Code:**`, or `**Exam Type:**` inside `content`—the UI and PDF header render those from the paper's structured fields.
2. **Time & Max Marks callout:** If duration or total marks are printed on the paper, include a single blockquote line at the very top: `> **Time:** <time> · **Max Marks:** <marks>` (omit any unknown field).
3. **Section headings (`##`):** Preserve section names cleanly in Title Case (e.g. `## Instructions`, `## Questions`, `## Section A (2 × 10 = 20 marks)`, `## Section B (Attempt Any Five) (10 × 5 = 50 marks)`).
4. **Question headings (`###`):** Use uniform `### Q1`, `### Q1(A)`, or `### Q1 (5 marks)` headings—no dots or spaces (`### Q.1.` / `### Q 1.`), and do not repeat `Q1.` or `1.` at the start of the question body underneath.
5. **Sub-questions & MCQ options as real Markdown lists:** Never place `(a) ...`, `A. ...`, `i. ...`, or `a) ...` on consecutive single lines or on one line (CommonMark collapses them into a single paragraph). Always use proper Markdown lists (`1. **(a)** ...` for sub-parts, `- **a)** ...` for MCQ options).
6. **Code, math & diagrams:**
   - Wrap inline code identifiers, commands, and symbolic expressions in backticks (e.g. `` `final` ``, `` `~p ^ q` ``, `` `(x + y)*` ``).
   - Use fenced code blocks with language tags (```` ```python ````, ```` ```java ````, ```` ```sql ````) for multi-line code, and ```` ```mermaid ```` for flowcharts/state diagrams.
   - Format all truth tables, schedules, datasets, and matrices as standard GFM tables (`| Col 1 | Col 2 |`).
7. **Fidelity:** Preserve question order and wording. Never invent missing text; mark illegible parts with `` `[unreadable]` ``.
