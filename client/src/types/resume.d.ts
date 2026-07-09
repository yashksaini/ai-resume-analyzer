export type Resume = {
  id: string;
  fileName: string;
  fileUrl: string;
  createdAt: string;
};

export type ResumeResponse = {
  resumes: Resume[];
};

export type OneResumeResponse = {
  resume: Resume;
};
