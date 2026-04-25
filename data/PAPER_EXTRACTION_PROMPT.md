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
  "content": "# Subject Name\n\n**Course:**\n**Semester:**\n**Year:**\n**Course Code:**\n**Exam Type:**\n**Time:**\n**Max Marks:**\n\n---\n\n## Instructions\n\n- \n\n## Questions\n\n### Q1\n\n",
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
17. `content` must preserve the question paper format as clean markdown:

# Subject Name

**Course:** course name or blank
**Semester:** semester number or blank
**Year:** year or blank
**Course Code:** course code or blank
**Exam Type:** exam type or blank
**Time:** time printed on paper or blank
**Max Marks:** total marks printed on paper or blank

---

## Instructions

- instruction printed on paper

## Section A

### Q1
Full question text.

## Section B

### Q2
Full question text.

18. Keep the original question order, section names, and sub-question structure.
19. Include instructions, duration/time, max marks, and notes only when they are printed on the paper.
20. Keep `downloads` as 0, `status` as "active", and `uploadedBy` as "admin".
21. If the image/PDF is rotated, blurry, cropped, or partially unreadable, still extract what is visible and use empty strings or nulls for uncertain fields.
22. The final answer must be parseable by `JSON.parse`.
```

## Quick Use

Paste the prompt above, upload the paper image/PDF, and add this final line:

```text
The uploaded file path is: data/papers/FILE_NAME.jpg
```
