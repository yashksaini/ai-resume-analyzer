# Gemini Analysis Flow

## Goal

Analyze an uploaded resume using Gemini AI and generate ATS-style feedback including:

- Resume Score
- Summary
- Skills
- Strengths
- Weaknesses
- Recommendations

The analysis should happen **only when the user clicks Analyze Resume**, not during upload.

---

# Architecture

```text
Upload Resume
     ↓
Cloudinary
     ↓
MongoDB (Resume)

--------------------------------

User clicks Analyze
     ↓
Read extractedText
     ↓
Gemini AI
     ↓
Validate Response
     ↓
Save Analysis
     ↓
MongoDB (ResumeAnalysis)
```

---

# Step 1 - Upload Resume

User uploads a PDF.

Backend:

```text
Validate PDF
     ↓
Upload to Cloudinary
     ↓
Extract Text
     ↓
Store Resume
```

---

## Resume Model

```ts
{
  (userId, fileName, fileUrl, publicId, extractedText, createdAt);
}
```

---

# Step 2 - Extract Resume Text

Library:

```bash
npm install pdf-parse@1.1.1
```

---

## Utility

```ts
extractPdfText(buffer);
```

Responsibilities:

- Read PDF
- Extract text
- Return plain text

Example:

```text
Name: John Doe

Skills:
React
Node.js
MongoDB
```

---

# Step 3 - Store Extracted Text

Save extracted text directly in MongoDB.

Example:

```ts
{
  fileName: "resume.pdf",

  extractedText: "John Doe React Node.js..."
}
```

---

## Why Store Text?

Without storing:

```text
Analyze
    ↓
Download PDF Again
    ↓
Extract Again
```

With storing:

```text
Analyze
    ↓
Use Existing Text
```

Benefits:

- Faster
- Cheaper
- Simpler
- Fewer failures

---

# Step 4 - Create Analysis Model

Separate collection.

---

## ResumeAnalysis Model

```ts
{
  userId,
  resumeId,

  score,
  summary,

  skills: [],

  strengths: [],

  weaknesses: [],

  recommendations: [],

  createdAt,
  updatedAt
}
```

---

## Why Separate Collection?

Resume responsibilities:

```text
Store files
Manage uploads
Delete files
```

Analysis responsibilities:

```text
AI processing
ATS score
Feedback
```

Keeping them separate follows better architecture.

---

# Step 5 - Analyze Resume Endpoint

Route:

```http
POST /api/resume-analysis/:resumeId
```

---

## Flow

```text
User Clicks Analyze
        ↓
Validate Resume
        ↓
Check Existing Analysis
        ↓
Read extractedText
        ↓
Send To Gemini
        ↓
Parse Response
        ↓
Validate Response
        ↓
Save Analysis
```

---

# Step 6 - Prevent Duplicate Analysis

Before calling Gemini:

```ts
const existingAnalysis = await ResumeAnalysis.findOne({
  resumeId,
});
```

If exists:

```text
Resume already analyzed
```

---

## Reason

One resume should only be analyzed once.

To analyze again:

```text
Delete Resume
     ↓
Upload New Resume
     ↓
Analyze Again
```

Simple and predictable.

---

# Step 7 - Gemini Integration

Install:

```bash
npm install @google/genai
```

---

## Gemini Config

```ts
const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
```

---

# Step 8 - Create Prompt

Prompt:

```text
Analyze this resume and return ONLY valid JSON.

Resume:

${resumeText}

Return:

{
  "score": number,
  "summary": string,
  "skills": [],
  "strengths": [],
  "weaknesses": [],
  "recommendations": []
}
```

---

## Important Rule

Always request:

```text
JSON ONLY
```

Never ask Gemini for paragraphs or markdown.

Structured output is easier to parse.

---

# Step 9 - Parse Gemini Response

Gemini returns:

```json
{
  "score": 82,
  "summary": "Strong MERN developer",

  "skills": ["React", "TypeScript"],

  "strengths": ["Strong backend skills"],

  "weaknesses": ["No cloud experience"],

  "recommendations": ["Learn AWS"]
}
```

---

# Step 10 - Validate AI Output

Never trust AI responses directly.

Use Zod.

---

## Schema

```ts
const ResumeAnalysisSchema = z.object({
  score: z.number(),
  summary: z.string(),
  skills: z.array(z.string()),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  recommendations: z.array(z.string()),
});
```

---

## Validation

```ts
const validated = ResumeAnalysisSchema.parse(aiResponse);
```

---

# Step 11 - Save Analysis

Store validated response.

```ts
await ResumeAnalysis.create({
  userId,
  resumeId,

  score,
  summary,

  skills,

  strengths,

  weaknesses,

  recommendations,
});
```

---

# Step 12 - Fetch Analysis

Route:

```http
GET /api/resume/analysis/:resumeId
```

---

## Response

```json
{
  "success": true,

  "data": {
    "analysis": {
      "score": 82,

      "summary": "...",

      "skills": [],

      "strengths": [],

      "weaknesses": [],

      "recommendations": []
    }
  }
}
```

---

# Step 13 - Frontend Analysis Page

Page:

```text
ATS Score

Summary

Skills Detected

Strengths

Weaknesses

ATS Improvement Checklist
```

---

# ATS Score Section

Displays:

```text
82 / 100
```

Status:

```text
90+ Excellent

80+ Strong

60+ Good

Below 60 Needs Improvement
```

---

# Skills Section

Display detected skills as chips.

Example:

```text
React
Node.js
MongoDB
TypeScript
```

---

# Strengths Section

Display positive findings.

Example:

```text
✓ Strong project portfolio

✓ Modern tech stack

✓ Backend experience
```

---

# Weaknesses Section

Display missing or weak areas.

Example:

```text
⚠ No cloud experience

⚠ Missing testing experience
```

---

# Recommendations Section

Display actionable improvements.

Example:

```text
□ Learn AWS

□ Add CI/CD experience

□ Improve System Design knowledge
```

---

# Final User Flow

```text
Upload Resume
      ↓
Cloudinary
      ↓
Extract Text
      ↓
Store Resume

--------------------------------

Dashboard
      ↓
Click Analyze

--------------------------------

Read extractedText
      ↓
Gemini AI
      ↓
Validate JSON
      ↓
Save Analysis

--------------------------------

Open Analysis Page
      ↓
ATS Score
      ↓
Skills
      ↓
Strengths
      ↓
Weaknesses
      ↓
Recommendations
```

---

# Technologies Learned

- Cloudinary
- File Uploads
- PDF Parsing
- Text Extraction
- Gemini AI
- Prompt Engineering
- JSON Structured Output
- Zod Validation
- MongoDB Aggregation
- AI Result Persistence
- ATS Style Resume Analysis
