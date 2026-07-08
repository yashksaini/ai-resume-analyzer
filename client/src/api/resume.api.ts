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
};
