import multer from "multer";

// Using memory storage to store the uploaded files in memory as Buffer objects
const storage = multer.memoryStorage();

export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});
