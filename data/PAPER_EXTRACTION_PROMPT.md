# Paper Data Extraction Prompt

Use this prompt with any AI agent when you upload a question paper image or PDF.

```text
You are extracting structured data from a university question paper image or PDF.

Return only one valid JSON object. Do not wrap the JSON in markdown. Do not add explanations, notes, comments, or extra text outside the JSON.

Fill this exact JSON preset:

{
  "sourceImage": "data/papers/image-file-name.jpg",
  "title": "",
  "subject": "",
  "department": "",
  "examType": "",
  "courseType": "",
  "courseCode": "",
  "year": null,
  "semester": null,
  "topics": [],
  "questionMarks": [
    {
      "question": "Q1",
      "marks": null
    }
  ],
  "content": "> **Time:** 3 Hours · **Max Marks:** 70\n\n## Instructions\n\n- \n\n## Questions\n\n### Q1 (2 marks)\n\n",
  "downloads": 0,
  "status": "active",
  "uploadedBy": "admin"
}

Extraction rules:

1. Keep all keys exactly as shown. Do not add new keys and do not remove keys.
2. Use the uploaded image or PDF filename in `sourceImage` if known. Otherwise keep it as an empty string.
3. Create a clear `title` using subject + exam type when possible, for example: "Discrete Mathematics Class Test 1".
4. `subject` must be the paper subject name printed on the paper.
5. `department` should be the academic department if visible or strongly inferable. If unsure, use an empty string.
6. `examType` must be either "Class Test" or "End Semester". If unclear, use an empty string.
7. `courseType` should be the course name like "BCA", "MCA", "B.Tech", "B.Sc", "M.Sc", "MBA", "BA", "MA", or "LLB". If unclear, use an empty string.
8. `courseCode` should be copied exactly if printed. If not available, use an empty string.
9. `year` must be a number if visible or confidently inferable. If not available, use null.
10. `semester` must be a number if visible or confidently inferable. If not available, use null.
11. `topics` should contain 3 to 8 short topic keywords based on the paper subject/questions. Use an empty array if the paper is unreadable.
12. `questionMarks` must list every visible question or question part with marks.
13. If a question has parts, write them like "Q4(A)", "Q4(B)".
14. If marks are explicitly printed, use that value as a number.
15. If marks are implied by instructions, calculate them only when the instruction is clear.
16. If marks are unknown, use null.
17. `content` must follow the standardized Markdown format:
    - Do NOT repeat `# Subject`, `**Course:**`, `**Semester:**`, `**Year:**`, `**Course Code:**`, or `**Exam Type:**` inside `content`.
    - If duration (`Time`) or total marks (`Max Marks`) are printed, put a single blockquote line at the top:
      `> **Time:** <time> · **Max Marks:** <marks>`
    - Use `## Instructions` with a bullet list when instructions are printed.
    - Use `## Questions` or `## Section A (2 × 10 = 20 marks)` / `## Section B (Attempt Any Five) (10 × 5 = 50 marks)` for sections.
    - Use `### Q1`, `### Q1(A)`, or `### Q1 (5 marks)` for question headings (never `### Q.1.` or `### Q 1.`, and never repeat `Q1.` or `1.` on the first line below the heading).
    - Always format sub-questions (`1. **(a)** ...`) and MCQ options (`- **a)** ...`) as proper Markdown lists so CommonMark never collapses them into one paragraph.
    - Format all tables, truth tables, and schedules as GFM tables (`| Col 1 | Col 2 |`), multi-line code in fenced code blocks, and inline code/formulas in backticks.
18. Keep the original question order, section names, and sub-question structure.
19. Include instructions, duration/time, max marks, and notes only when they are printed on the paper.
20. Keep `downloads` as 0, `status` as "active", and `uploadedBy` as "admin".
21. If the image/PDF is rotated, blurry, cropped, or partially unreadable, still extract what is visible and use empty strings or nulls for uncertain fields, marking unreadable fragments as `` `[unreadable]` ``.
22. The final answer must be parseable by `JSON.parse`.
```

## Quick Use

Paste the prompt above, upload the paper image/PDF, and add this final line:

```text
The uploaded file path is: data/papers/FILE_NAME.jpg
```
