import { useState } from "react";
import { toast } from "sonner";
import { resumeApi } from "../../api/resume.api";
import { Button } from "../ui/Button";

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

      toast.loading("Uploading resume...");
      for (const [key, value] of formData.entries()) {
        console.log(key, value);
      }

      const response = await resumeApi.uploadResume(formData);
      setFile(null);
      fetchResumes();
      toast.success(response.message);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <input
        type="file"
        accept=".pdf"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
      />

      <Button
        onClick={handleUpload}
        disabled={loading}
        className="rounded bg-black px-4 py-2 text-white"
      >
        {loading ? "Uploading..." : "Upload Resume"}
      </Button>
    </div>
  );
}
