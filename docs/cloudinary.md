# AI Resume Analyzer - Resume Upload Module Documentation

## Goal

Allow authenticated users to upload a PDF resume, store it in Cloudinary, save metadata in MongoDB, and prepare the foundation for future AI analysis.

---

# 1. Resume Schema

Created a Resume model to store uploaded file metadata.

### Fields

- userId
- fileName
- fileUrl
- publicId
- createdAt
- updatedAt

### Purpose

| Field     | Purpose                                 |
| --------- | --------------------------------------- |
| userId    | Owner of the resume                     |
| fileName  | Original uploaded filename              |
| fileUrl   | Cloudinary secure URL                   |
| publicId  | Cloudinary identifier used for deletion |
| createdAt | Upload timestamp                        |
| updatedAt | Last update timestamp                   |

---

# 2. Cloudinary Setup

## Installed Package

```bash
npm install cloudinary
```

## Environment Variables

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## Cloudinary Config

Created:

```text
src/config/cloudinary.ts
```

Responsibilities:

- Configure Cloudinary SDK
- Export configured instance
- Centralize Cloudinary settings

---

# 3. Multer Setup

## Installed Packages

```bash
npm install multer
npm install -D @types/multer
```

## Upload Middleware

Created:

```text
src/middlewares/upload.middleware.ts
```

Responsibilities:

- Receive multipart/form-data
- Store uploaded file in memory
- Apply file size limits
- Validate uploaded file

### Storage Strategy

```text
multer.memoryStorage()
```

### Why Memory Storage?

- No temporary files on server
- Faster processing
- Upload directly to Cloudinary
- Cleaner architecture

---

# 4. Resume Upload Route

Created route:

```http
POST /api/resume/upload
```

### Middleware Chain

```text
Auth Middleware
      ↓
Multer Middleware
      ↓
Controller
```

### Route Responsibilities

- Verify authenticated user
- Accept PDF upload
- Forward file to controller

---

# 5. Cloudinary Upload Utility

Created:

```text
src/utils/cloudinary.ts
```

## Installed Packages

```bash
npm install streamifier
npm install -D @types/streamifier
```

### Responsibilities

- Convert Buffer to Stream
- Upload file to Cloudinary
- Return upload result

### Flow

```text
req.file.buffer
      ↓
streamifier
      ↓
Readable Stream
      ↓
Cloudinary upload_stream()
      ↓
secure_url + public_id
```

### Cloudinary Configuration

```text
Folder:
ai-resume-analyzer

Resource Type:
raw
```

### Why resource_type = raw?

Cloudinary treats PDFs as documents rather than images.

---

# 6. Resume Upload Service

Created:

```text
src/services/resume.service.ts
```

### Responsibilities

1. Validate uploaded file
2. Upload file to Cloudinary
3. Save metadata in MongoDB
4. Return created document

### Service Flow

```text
Validate File
      ↓
Upload To Cloudinary
      ↓
Get secure_url
      ↓
Get public_id
      ↓
Save Resume Document
      ↓
Return Resume
```

---

# 7. Resume Upload Controller

Created:

```text
src/controllers/resume.controller.ts
```

### Responsibilities

- Receive request
- Call service
- Send standardized response

### Success Response

```json
{
  "success": true,
  "message": "Resume uploaded successfully",
  "data": {}
}
```

---

# 8. Frontend Upload Component

Created:

```text
src/components/resume/UploadResume.tsx
```

### Features

- Select PDF
- Create FormData
- Upload resume
- Loading state
- Success toast
- Error handling

### Upload Flow

```text
Select File
      ↓
Create FormData
      ↓
POST Request
      ↓
Backend
      ↓
Cloudinary
      ↓
MongoDB
      ↓
Response
```

---

# 9. Dashboard Page

Created:

```text
src/pages/Dashboard.tsx
```

### Features

- Resume upload section
- Upload component integration

---

# 10. API Layer

Created:

```text
src/api/resume.api.ts
```

### Important Learning

File uploads use:

```text
FormData
```

instead of:

```text
application/json
```

### Example

```text
FormData
   ↓
append("resume", file)
   ↓
Axios POST
```

Axios automatically handles:

```text
multipart/form-data
```

and generates the required boundary.

---

# Architecture Overview

```text
React
   ↓
FormData
   ↓
Express Route
   ↓
Multer
   ↓
Cloudinary
   ↓
MongoDB
   ↓
Response
```

---

# Errors Encountered & Solutions

## Error 1

### Problem

```text
Must supply cloud_name
```

### Cause

Cloudinary configuration executed before environment variables were loaded.

### Log Output

```text
{
 cloud_name: undefined,
 api_key: undefined,
 api_secret: undefined
}
```

### Solution

Load environment variables before importing Cloudinary configuration.

```ts
import "dotenv/config";
```

or

```ts
dotenv.config();
```

at application startup.

---

## Error 2

### Problem

Cloudinary credentials appeared as undefined.

### Cause

Module import order caused Cloudinary config to execute before dotenv initialization.

### Solution

Ensure environment configuration runs before any service/config imports.

---

## Error 3

### Problem

Confusion around multipart/form-data headers.

### Cause

Assuming headers must be manually specified.

### Solution

When using FormData, Axios automatically generates:

```text
multipart/form-data
```

including the required boundary information.

Manual headers are usually unnecessary.

---

# Key Concepts Learned

- File Uploads
- Multipart Form Data
- Multer Middleware
- Memory Storage
- Buffer Handling
- Streams
- Cloudinary Upload Stream
- Media Management
- MongoDB Metadata Storage
- Service Layer Architecture
- Utility Functions
- Environment Variable Loading
- FormData in React
- Upload Pipeline Design
