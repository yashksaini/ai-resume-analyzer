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

export type ResumeAnalysis = {
  _id: string;
  userId: string;
  resumeId: string;

  score: number;
  summary: string;

  skills: string[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];

  createdAt: string;
  updatedAt: string;
};

export type ResumeAnalysisResponse = {
  analysis: ResumeAnalysis;
};
