# Question Paper Markdown Format Guide

Use this format when extracting question paper content. Keep the paper readable and close to the original layout while still using clean markdown.

## Format

```md
# Subject Name

**Course:** Course Name  
**Semester:** Semester Number  
**Year:** Year or blank  
**Course Code:** Course Code or blank  
**Exam Type:** Class Test or End Semester  
**Time:** Time printed on paper  
**Max Marks:** Total marks printed on paper

---

## Instructions

- Instruction 1
- Instruction 2

## Section A

### Q1
1. First short question
2. Second short question

## Section B

### Q2
Full question text.

### Q3
Full question text.
```

## Rules

- Preserve the question order from the paper.
- Preserve section names like `Section A`, `Section B`, or `Attempt any three`.
- Use `### Q1`, `### Q2`, and so on for question headings.
- Use numbered lists for sub-questions.
- Use `(A)`, `(B)`, `(a)`, `(b)` labels when the paper uses them.
- Keep equations, sets, and code-like terms readable in plain ASCII when possible.
- Do not invent missing question text.
- If text is unreadable, write `[unreadable]` only for that exact part.
- Keep the markdown clean enough to render in the app and export to PDF.

## Question Marks

Question marks should also be stored in the JSON `questionMarks` array.

Use this markdown pattern inside `content` when marks are visible:

```md
### Q1 (5 marks)
Question text.

### Q2(A) (2 marks)
Question part text.
```
