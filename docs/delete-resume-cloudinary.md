# Delete Resume Flow

## Purpose

Delete a resume from both Cloudinary storage and MongoDB.

---

## Flow

User Clicks Delete
↓
Send DELETE Request
↓
Find Resume by ID and User ID
↓
Resume Found?
├── No → Return 404
└── Yes
↓
Delete File from Cloudinary
↓
Delete Resume Metadata from MongoDB
↓
Return Success Response

---

## Why Delete Cloudinary First?

Bad Flow:

Delete MongoDB Record
↓
Cloudinary Delete Fails
↓
File Remains in Storage (Orphan File)

Good Flow:

Delete Cloudinary File
↓
Delete MongoDB Record
↓
Success

---

## Cloudinary Utility

Input:

- publicId

Action:

- Delete file from Cloudinary

Output:

- Success / Failed

---

## Success Response

```json
{
  "success": true,
  "message": "Resume deleted successfully"
}
```

## Error Response

```json
{
  "success": false,
  "message": "Resume not found"
}
```
