import type { ResumeResponse } from "../types/resume";
import { handleApi, type ApiResponse } from "./apiHandler";
import { axiosClient } from "./axiosClient";

export const resumeApi = {
  uploadResume: (payload: FormData): Promise<ApiResponse<null>> =>
    handleApi(
      axiosClient.post("/resume/upload", payload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }),
    ),
  delete: (id: string): Promise<ApiResponse<null>> =>
    handleApi(axiosClient.delete(`/resume/${id}`)),
  getResumes: (): Promise<ApiResponse<ResumeResponse>> =>
    handleApi(axiosClient.get("/resume")),
};
