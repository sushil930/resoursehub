# Question Paper Markdown Format Guide

Use this format for every future extracted paper to keep layout clean and consistent in UI.

## 1. Title

- Start with one H1 title:

```md
# Subject Name
```

## 2. Instructions Block

- Always add `## Instructions` after title.
- Use concise bullet points.

```md
## Instructions
- Duration: 1 Hour
- Max Marks: 15
- Q1 is compulsory.
- Answer any three questions from Q2 to Q7.
```

## 3. Separator

- Add a separator line before questions:

```md
---
```

## 4. Question Sections

- Use `## Q1`, `## Q2`, ...
- If a question has parts (A, B, C...), format as ordered list with bold labels.

```md
## Q1 (Compulsory)
1. **(A)** First sub-question
2. **(B)** Second sub-question
```

## 5. Plain Questions

- For single questions, keep one short paragraph after heading.

```md
## Q2
Explain loop statements available in Java.
```

## 6. Consistency Rules

- Keep punctuation and capitalization consistent.
- Use backticks for code terms (for example: `if`, `else`, `float`).
- Avoid random spacing and extra blank lines.
- Do not add decorative symbols or emojis.
