# ResourceHub Ingestion Workflow

YES

This project supports an automated pipeline for converting question paper images into structured JSON and then inserting that JSON directly into the database.

## Workflow Diagram

```mermaid
flowchart TD
    A["Create input folder (data/question-paper-images)"]
    B["Paste all question paper images"]
    C["Agent processes images one by one"]
    D["Extract metadata fields"]
    E["Extract full content and recreate markdown layout"]
    F["Build structured JSON records"]
    G["Write output JSON file (data/extracted-papers.json)"]
    H["Validate required fields and schema"]
    I["Insert records into Firestore"]
    J["Verify papers in admin and public UI"]

    A --> B --> C
    C --> D --> F
    C --> E --> F
    F --> G --> H --> I --> J
```

## JSON Record Shape (Target)

Each extracted paper should map to one JSON object compatible with the admin form/database model:

```json
{
  "title": "Operating Systems End Semester 2024",
  "subject": "Operating Systems",
  "department": "Computer Science",
  "examType": "End Semester",
  "courseType": "B.Tech",
  "courseCode": "CS401",
  "year": 2024,
  "semester": 7,
  "fileFormat": "PDF",
  "fileSize": "0 MB",
  "topics": ["Process Scheduling", "Deadlock", "Memory Management"],
  "content": "# Section A\n1. ...",
  "addedDate": "2026-04-23",
  "downloads": 0,
  "status": "active",
  "uploadedBy": "admin"
}
```
