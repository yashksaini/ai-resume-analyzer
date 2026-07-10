import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  TbCalendar,
  TbFileOff,
  TbFileText,
  TbEye,
  TbTrash,
  TbLogout2,
} from "react-icons/tb";
import { toast } from "sonner";
import { Button } from "../../components/ui/Button";
import { Modal } from "../../components/ui/Modal";
import { resumeApi } from "../../api/resume.api";
import type { Resume } from "../../types/resume";
import UploadResume from "../../components/resume/UploadResume";

export default function Dashboard() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null);

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const navigate = useNavigate();

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
    }).format(new Date(date));

  const fetchResumes = async () => {
    try {
      setLoading(true);

      const res = await resumeApi.getResumes();

      if (!res.data) {
        throw new Error(res.message || "Failed to fetch Resumes");
      }
      setResumes(res.data.resumes);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteResume = async (id: string) => {
    try {
      const res = await resumeApi.delete(id);

      if (res?.success) {
        toast.success(res.message);
        setResumes((prev) => prev.filter((resume) => resume.id !== id));
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  };

  const logout = () => {
    localStorage.removeItem("token");

    toast.success("Logged out successfully");

    setTimeout(() => {
      navigate("/login");
    }, 500);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchResumes();
  }, []);

  return (
    <div className="w-full min-h-screen bg-surface-muted/10">
      <div className="max-w-2xl mx-auto min-h-screen bg-white border-l border-r border-surface-muted">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-surface-muted px-4 md:px-6 py-4 flex items-center gap-4">
          <div className="flex items-center justify-center w-10 md:w-14 aspect-square rounded-full bg-primary text-white text-2xl">
            <TbFileText />
          </div>

          <div>
            <h1 className="text-xl md:text-3xl font-bold">
              AI Resume Analyzer
            </h1>

            <p className="text-xs md:text-base text-foreground-muted">
              Upload, manage and analyze your resumes.
            </p>
          </div>
        </div>

        {/* Top Bar */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted flex items-center justify-between gap-3">
          <p className="text-sm text-foreground-muted">
            Manage all your uploaded resumes.
          </p>

          <Button
            variant="secondary"
            onClick={() => setLogoutModalOpen(true)}
            className="flex items-center gap-2"
          >
            <TbLogout2 size={18} />
            Logout
          </Button>
        </div>

        {/* Upload */}
        <div className="px-4 md:px-6 py-4 border-b border-surface-muted bg-white">
          <UploadResume fetchResumes={fetchResumes} />
        </div>

        {/* Resume List */}
        <div className="bg-white min-h-100">
          {loading ? (
            <div className="h-80 flex flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 rounded-full border-b border-primary animate-spin" />
              <p className="text-sm text-foreground-muted">Loading...</p>
            </div>
          ) : resumes.length === 0 ? (
            <div className="h-80 flex flex-col items-center justify-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-muted">
                <TbFileOff size={24} />
              </div>

              <p className="text-sm text-foreground-muted">
                No resumes found. Upload your first resume.
              </p>
            </div>
          ) : (
            resumes.map((resume) => (
              <div
                key={resume.id}
                className="border-b border-surface-muted px-4 md:px-6 py-4"
              >
                <h3 className="font-semibold truncate" title={resume.fileName}>
                  {resume.fileName}
                </h3>

                <div className="mt-2 flex items-center gap-2 text-xs text-foreground-muted">
                  <TbCalendar size={14} />
                  {formatDate(resume.createdAt)}
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      navigate(`/app/resume/${resume.id}`);
                    }}
                    className="flex items-center gap-2"
                  >
                    <TbEye size={18} />
                    View
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      navigate(`/app/analysis/${resume.id}`);
                    }}
                    className="flex items-center gap-2"
                  >
                    <TbEye size={18} />
                    View Analaysis
                  </Button>

                  <Button
                    variant="danger"
                    onClick={() => {
                      setSelectedResume(resume);
                      setShowDeleteModal(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <TbTrash size={18} />
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Delete Resume Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete Resume"
          size="md"
        >
          <div className="space-y-5">
            <p className="text-foreground-muted">
              Are you sure you want to delete this resume?
            </p>

            <div className="border border-surface-muted rounded-lg p-3 bg-surface-muted/10">
              <p className="font-medium">{selectedResume?.fileName}</p>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                onClick={() => {
                  deleteResume(selectedResume?.id || "");
                  setShowDeleteModal(false);
                }}
              >
                Delete Resume
              </Button>
            </div>
          </div>
        </Modal>

        {/* Logout Modal */}
        <Modal
          isOpen={logoutModalOpen}
          onClose={() => setLogoutModalOpen(false)}
          title="Logout"
          size="sm"
        >
          <div className="space-y-5">
            <p className="text-foreground-muted">
              Are you sure you want to logout?
            </p>

            <div className="flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setLogoutModalOpen(false)}
              >
                Cancel
              </Button>

              <Button variant="danger" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
