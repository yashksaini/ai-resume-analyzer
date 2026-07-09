# PDF Viewer (Inline Preview) - Documentation

## Purpose

Display uploaded PDF resumes directly inside the application without downloading or opening a new browser tab.

---

## Library Used

```bash
npm install react-pdf pdfjs-dist
```

---

## Features Implemented

- Inline PDF preview
- Previous / Next page navigation
- Zoom In / Zoom Out
- Current page indicator
- Total page count
- Open in new tab
- Download PDF
- Loading state
- Error state
- Responsive layout

---

## PDF.js Worker Setup

Create:

```ts
// src/lib/pdf.ts

import { pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
```

Import once in application entry file.

```ts
import "./lib/pdf";
```

---

## Backend Requirements

### Resume API

```http
GET /api/resumes/:id
```

Response:

```json
{
  "success": true,
  "data": {
    "resume": {
      "id": "123",
      "fileName": "resume.pdf",
      "fileUrl": "https://..."
    }
  }
}
```

---

## React PDF Components

### Document

Responsible for:

- Loading PDF file
- Getting total page count
- Managing PDF state

```tsx
<Document file={resume.fileUrl} />
```

---

### Page

Responsible for:

- Rendering current page
- Applying zoom level

```tsx
<Page pageNumber={pageNumber} />
```

---

## State Management

### Resume Data

```ts
const [resume, setResume] = useState(null);
```

### Viewer State

```ts
const [numPages, setNumPages] = useState(0);
const [pageNumber, setPageNumber] = useState(1);
const [scale, setScale] = useState(1);
```

### Loading State

```ts
const [loading, setLoading] = useState(true);
const [pdfLoading, setPdfLoading] = useState(true);
```

---

## Must Have Controls

### Page Navigation

```text
Previous Page
Next Page
Current Page Number
Total Pages
```

---

### Zoom Controls

```text
Zoom In
Zoom Out
Current Zoom Percentage
```

Recommended limits:

```ts
Minimum Zoom = 0.6
Maximum Zoom = 3
```

---

### File Actions

```text
Open PDF in New Tab
Download PDF
Back Navigation
```

---

## Loading States

### Resume Loading

Shown while fetching resume data from backend.

```text
Loading resume...
```

### PDF Loading

Shown while PDF.js processes the document.

```text
Loading PDF...
```

---

## Error Handling

### Resume Not Found

```text
Resume not found
```

### PDF Failed to Load

```text
Failed to load PDF
```

---

## Important Fix

### Duplicate Text Issue

By default React PDF renders:

- Canvas Layer
- Text Layer
- Annotation Layer

This may cause duplicate text to appear.

Use:

```tsx
<Page
  pageNumber={pageNumber}
  scale={scale}
  renderTextLayer={false}
  renderAnnotationLayer={false}
/>
```

---

## Recommended Route Structure

```text
/resumes/:id
```

Example:

```text
/resumes/685c3b8a123456789
```

---

## User Flow

```text
Dashboard
    ↓
Click View Resume
    ↓
Navigate to /resumes/:id
    ↓
Fetch Resume Details
    ↓
Load PDF
    ↓
Display Inline Viewer
```
