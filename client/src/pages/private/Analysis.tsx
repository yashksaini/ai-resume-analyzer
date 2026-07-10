import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  TbArrowLeft,
  TbFileOff,
  TbBulb,
  TbCircleCheck,
  TbAlertTriangle,
  TbStars,
} from "react-icons/tb";
import { toast } from "sonner";

import { resumeApi } from "../../api/resume.api";
import type { ResumeAnalysis } from "../../types/resume";
import { Button } from "../../components/ui/Button";

export default function Analysis() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        setLoading(true);

        if (!id) {
          throw new Error("Resume id is missing");
        }

        const res = await resumeApi.getResumeAnalysis(id);

        if (!res.success || !res.data) {
          throw new Error(res.message || "Failed to fetch analysis");
        }

        setAnalysis(res.data.analysis);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
          <p className="text-sm text-foreground-muted">Loading analysis...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <TbFileOff size={40} className="text-foreground-muted" />
          <p className="text-foreground-muted">No analysis found</p>
        </div>
      </div>
    );
  }

  const scoreColor =
    analysis.score >= 80
      ? "text-accent"
      : analysis.score >= 60
        ? "text-primary"
        : "text-orange-500";

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl p-4 md:p-6">
        {/* Header */}

        <div className="mb-6 flex items-center gap-3">
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <TbArrowLeft size={18} />
          </Button>

          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Resume Analysis
            </h1>

            <p className="text-sm text-foreground-muted">
              AI generated resume insights
            </p>
          </div>
        </div>

        {/* Score Card */}

        <div className="mb-6 rounded-3xl border border-surface-muted bg-surface p-8 shadow-sm">
          <div className="flex flex-col items-center justify-center">
            <p className="text-sm uppercase tracking-wider text-foreground-muted">
              Overall Score
            </p>

            <div className={`mt-2 text-7xl font-bold ${scoreColor}`}>
              {analysis.score}
            </div>

            <p className="mt-2 text-foreground-muted">out of 100</p>
          </div>
        </div>

        {/* Summary */}

        <div className="mb-6 rounded-3xl border border-surface-muted bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <TbStars size={20} className="text-primary" />
            <h2 className="font-semibold text-foreground">Summary</h2>
          </div>

          <p className="leading-7 text-foreground-muted">{analysis.summary}</p>
        </div>

        {/* Skills */}

        <div className="mb-6 rounded-3xl border border-surface-muted bg-surface p-6">
          <h2 className="mb-4 font-semibold text-foreground">
            Skills Identified
          </h2>

          <div className="flex flex-wrap gap-2">
            {analysis.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* Grid */}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Strengths */}

          <div className="rounded-3xl border border-surface-muted bg-surface p-6">
            <div className="mb-4 flex items-center gap-2">
              <TbCircleCheck size={20} className="text-accent" />
              <h2 className="font-semibold">Strengths</h2>
            </div>

            <ul className="space-y-3">
              {analysis.strengths.map((item) => (
                <li key={item} className="flex gap-3 text-foreground-muted">
                  <TbCircleCheck
                    className="mt-0.5 shrink-0 text-accent"
                    size={18}
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}

          <div className="rounded-3xl border border-surface-muted bg-surface p-6">
            <div className="mb-4 flex items-center gap-2">
              <TbAlertTriangle size={20} className="text-primary" />
              <h2 className="font-semibold">Weaknesses</h2>
            </div>

            <ul className="space-y-3">
              {analysis.weaknesses.map((item) => (
                <li key={item} className="flex gap-3 text-foreground-muted">
                  <TbAlertTriangle
                    className="mt-0.5 shrink-0 text-primary"
                    size={18}
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommendations */}

        <div className="mt-6 rounded-3xl border border-surface-muted bg-surface p-6">
          <div className="mb-4 flex items-center gap-2">
            <TbBulb size={20} className="text-primary" />
            <h2 className="font-semibold">Recommendations</h2>
          </div>

          <ul className="space-y-3">
            {analysis.recommendations.map((item) => (
              <li key={item} className="flex gap-3 text-foreground-muted">
                <TbBulb className="mt-0.5 shrink-0 text-primary" size={18} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
