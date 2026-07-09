import { useEffect, useState } from "react";
import { Document, Page } from "react-pdf";
import { useNavigate, useParams } from "react-router-dom";
import {
  TbArrowLeft,
  TbChevronLeft,
  TbChevronRight,
  TbDownload,
  TbFileOff,
  TbZoomIn,
  TbZoomOut,
} from "react-icons/tb";
import { toast } from "sonner";

import { resumeApi } from "../../api/resume.api";
import type { Resume } from "../../types/resume";

export default function ResumeViewerPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [resume, setResume] = useState<Resume | null>(null);

  const [loading, setLoading] = useState(true);
  const [pdfLoading, setPdfLoading] = useState(true);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        setLoading(true);

        if (!id) {
          throw new Error("Resume id is missing");
        }

        const res = await resumeApi.getResume(id);

        if (!res.success || !res.data) {
          throw new Error(res.message || "Failed to fetch resume");
        }
        setResume(res.data.resume);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResume();
  }, [id]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPdfLoading(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted/10">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-b border-primary" />
          <p className="text-sm text-foreground-muted">Loading resume...</p>
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-muted/10">
        <div className="flex flex-col items-center gap-3">
          <TbFileOff size={40} />
          <p className="text-foreground-muted">Resume not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-surface-muted/10">
      {/* Header */}

      <div className="border-b border-surface-muted bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate(-1)}
              className="rounded-lg p-2 transition hover:bg-surface-muted cursor-pointer"
            >
              <TbArrowLeft size={20} />
            </button>

            <div className="min-w-0">
              <h1 className="truncate font-semibold" title={resume.fileName}>
                {resume.fileName}
              </h1>

              <p className="text-xs text-foreground-muted">
                {numPages > 0 ? `${numPages} pages` : "Loading PDF"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resume.fileUrl}
              download
              className="rounded-lg p-2 transition hover:bg-surface-muted"
            >
              <TbDownload size={20} />
            </a>
          </div>
        </div>
      </div>

      {/* Toolbar */}

      <div className="border-b border-surface-muted bg-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setPageNumber((prev) => Math.max(prev - 1, 1))}
            disabled={pageNumber <= 1}
            className="disabled:opacity-40 cursor-pointer"
          >
            <TbChevronLeft size={22} />
          </button>

          <span className="text-sm">
            Page {pageNumber} of {numPages || "-"}
          </span>

          <button
            onClick={() =>
              setPageNumber((prev) => Math.min(prev + 1, numPages))
            }
            disabled={pageNumber >= numPages}
            className="disabled:opacity-40 cursor-pointer"
          >
            <TbChevronRight size={22} />
          </button>

          <div className="mx-3 h-5 w-px bg-surface-muted" />

          <button
            onClick={() => setScale((prev) => Math.max(prev - 0.2, 0.6))}
            className="cursor-pointer"
          >
            <TbZoomOut size={22} />
          </button>

          <span className="min-w-12 text-center text-sm">
            {Math.round(scale * 100)}%
          </span>

          <button
            onClick={() => setScale((prev) => Math.min(prev + 0.2, 3))}
            className="cursor-pointer"
          >
            <TbZoomIn size={22} />
          </button>
        </div>
      </div>

      {/* PDF Viewer */}

      <div className="flex-1 overflow-auto">
        <div className="flex justify-start bg-surface-muted/40">
          <Document
            file={resume.fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            className={"mx-auto"}
            loading={
              <div className="flex flex-col items-center gap-3 py-20">
                <div className="h-8 w-8 animate-spin rounded-full border-b border-primary" />
                <p className="text-sm text-foreground-muted">Loading PDF...</p>
              </div>
            }
            error={
              <div className="py-20 text-center text-red-500">
                Failed to load PDF
              </div>
            }
          >
            <Page
              pageNumber={pageNumber}
              scale={scale}
              loading={null}
              renderTextLayer={false}
              renderAnnotationLayer={false}
            />
          </Document>
        </div>

        {pdfLoading && (
          <div className="mt-4 text-center text-sm text-foreground-muted">
            Preparing document...
          </div>
        )}
      </div>
    </div>
  );
}
