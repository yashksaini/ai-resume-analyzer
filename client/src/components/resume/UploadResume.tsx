import { useState } from "react";
import { toast } from "sonner";
import { resumeApi } from "../../api/resume.api";
import { Button } from "../ui/Button";
import { TbFileText, TbUpload } from "react-icons/tb";

export default function UploadResume({
  fetchResumes,
}: {
  fetchResumes: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a resume");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("resume", file);

      const response = await resumeApi.uploadResume(formData);

      setFile(null);
      fetchResumes();
      toast.success(response.message);
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload resume");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white w-full">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-gray-900">Upload Resume</h2>
        <p className="mt-1 text-sm text-gray-500">
          Upload your resume in PDF format.
        </p>
      </div>

      <label
        htmlFor="resume-upload"
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 transition-all hover:border-black hover:bg-gray-100"
      >
        <TbUpload className="mb-3 h-10 w-10 text-gray-500" />

        <span className="font-medium text-gray-700">Click to choose a PDF</span>

        <span className="mt-1 text-sm text-gray-500">PDF files only</span>

        <input
          id="resume-upload"
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>

      {file && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-surface-muted bg-gray-50 p-3">
          <TbFileText className="text-3xl text-primary" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-800">
              {file.name}
            </p>
            <p className="text-xs text-gray-500">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
        </div>
      )}

      <Button
        onClick={handleUpload}
        disabled={loading || !file}
        className="w-full my-3"
      >
        {loading ? "Uploading..." : "Upload Resume"}
      </Button>
    </div>
  );
}
