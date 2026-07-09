# Cloudinary Authenticated Assets & Signed URLs

## Goal

Store resumes securely in Cloudinary and generate temporary access URLs when users want to view them.

---

# Why Not Public URLs?

### Public Upload Flow

```text
User
  ↓
Upload Resume
  ↓
Cloudinary (Public)
  ↓
Store secure_url in MongoDB
  ↓
Anyone with URL can access file
```

Example:

```text
https://res.cloudinary.com/.../resume.pdf
```

Problems:

- URL never expires
- Anyone with the link can view the file
- Not suitable for sensitive documents

---

# Secure Solution

Use:

- Authenticated Assets
- Signed URLs
- Temporary Access Links

### Secure Flow

```text
User
  ↓
Upload Resume
  ↓
Cloudinary (Authenticated)
  ↓
Store publicId in MongoDB
```

When viewing:

```text
User
  ↓
JWT Authentication
  ↓
Check Resume Ownership
  ↓
Generate Signed URL
  ↓
Return URL
  ↓
Open PDF
```

---

# Upload Configuration

Instead of:

```ts
type: "upload";
```

Use:

```ts
type: "authenticated";
```

Example:

```ts
cloudinary.uploader.upload(filePath, {
  resource_type: "raw",
  folder: "resumes",
  type: "authenticated",
});
```

---

# MongoDB Schema

Store:

```ts
{
  (userId, originalName, publicId);
}
```

Do NOT store:

```ts
{
  fileUrl;
}
```

Reason:

- URLs can be regenerated anytime
- publicId is the source of truth

---

# View Resume API

```http
GET /api/resumes/:id/view
```

Responsibilities:

1. Verify JWT
2. Find resume
3. Verify ownership
4. Generate signed URL
5. Return URL

---

# Signed URL Generation

Example:

```ts
const signedUrl = cloudinary.utils.private_download_url(publicId, "pdf", {
  resource_type: "raw",
  expires_at: Math.floor(Date.now() / 1000) + 900,
});
```

---

# Expiration Time

```text
900 seconds = 15 minutes
```

Examples:

```text
300   = 5 minutes
900   = 15 minutes
1800  = 30 minutes
3600  = 1 hour
```

---

# Backend Flow

```text
Dashboard
   ↓
Click View
   ↓
GET /api/resumes/:id/view
   ↓
JWT Verify
   ↓
Ownership Check
   ↓
Generate Signed URL
   ↓
Return URL
```

Response:

```json
{
  "success": true,
  "data": {
    "url": "https://..."
  }
}
```

---

# Frontend Flow

Instead of:

```ts
window.open(resume.fileUrl);
```

Use:

```ts
const res = await resumeApi.getViewUrl(id);

window.open(res.data.url);
```

---

# Security Benefits

### Public URL

```text
URL Leaked
     ↓
Works Forever
```

### Signed URL

```text
URL Leaked
     ↓
Works For 15 Minutes
     ↓
Expires
     ↓
Access Denied
```

---

# Production Architecture

```text
                ┌──────────────┐
                │    React     │
                └──────┬───────┘
                       │
                       ▼
                ┌──────────────┐
                │ Express API  │
                └──────┬───────┘
                       │
              JWT Authentication
                       │
                       ▼
                ┌──────────────┐
                │   MongoDB    │
                │  publicId    │
                └──────┬───────┘
                       │
                       ▼
                ┌──────────────┐
                │ Cloudinary   │
                │Authenticated │
                │    Assets    │
                └──────┬───────┘
                       │
             Generate Signed URL
                       │
                       ▼
                 Temporary URL
                  (15 Minutes)
```

---

# Summary

Level 0:

- Upload PDF
- Public URL
- View Resume

Production Upgrade:

- Authenticated Assets
- Store publicId
- Ownership Validation
- Signed URLs
- Temporary Access (15 min)

This pattern is similar to:

- AWS S3 Presigned URLs
- Google Drive Secure Links
- Dropbox Temporary Links

and is commonly used for secure document delivery in production systems.
