import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  TbArrowLeft,
  TbFileOff,
  TbBulb,
  TbCircleCheck,
  TbCheck,
  TbAlertTriangle,
  TbStars,
  TbBriefcase,
  TbCode,
  TbFolders,
  TbSparkles,
} from "react-icons/tb";
import { toast } from "sonner";

import { resumeApi } from "../../api/resume.api";
import type { ResumeAnalysis } from "../../types/resume";
import { Button } from "../../components/ui/Button";

// Steps shown while the resume is being analyzed. Timings are staggered
// across ~20s (the typical time the analysis takes) so the user always
// sees forward progress instead of a single spinner.
const LOADING_STEPS = [
  { label: "Reading resume", icon: TbFileOff, duration: 2500 },
  { label: "Analyzing skills", icon: TbCode, duration: 5000 },
  { label: "Analyzing experience", icon: TbBriefcase, duration: 5000 },
  { label: "Analyzing projects", icon: TbFolders, duration: 5000 },
  { label: "Finalizing results", icon: TbSparkles, duration: 2500 },
] as const;

const TOTAL_DURATION = LOADING_STEPS.reduce((sum, s) => sum + s.duration, 0);

function AnalysisLoader() {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  // eslint-disable-next-line react-hooks/purity
  const startRef = useRef(performance.now());

  useEffect(() => {
    let raf: number;

    const tick = () => {
      const elapsed = performance.now() - startRef.current;

      // Overall progress bar, eases toward 100% but never quite reaches it
      // until the real response resolves and the component unmounts.
      const pct = Math.min(97, (elapsed / TOTAL_DURATION) * 100);
      setProgress(pct);

      // Work out which step we're on based on elapsed time.
      let acc = 0;
      let step = 0;
      for (let i = 0; i < LOADING_STEPS.length; i++) {
        acc += LOADING_STEPS[i].duration;
        if (elapsed < acc) {
          step = i;
          break;
        }
        step = i;
      }
      setActiveStep(step);

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-surface-muted bg-surface p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/15" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <TbStars size={26} className="text-primary" />
            </span>
          </div>

          <h1 className="mt-4 text-lg font-semibold text-foreground">
            Analyzing your resume
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            This usually takes about 20 seconds
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-7 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step list */}
        <ul className="space-y-1">
          {LOADING_STEPS.map((step, index) => {
            const Icon = step.icon;
            const isDone = index < activeStep;
            const isActive = index === activeStep;

            return (
              <li
                key={step.label}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors ${
                  isActive ? "bg-primary/5" : ""
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    isDone
                      ? "border-accent bg-accent/15 text-accent"
                      : isActive
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-surface-muted bg-surface text-foreground-muted"
                  }`}
                >
                  {isDone ? (
                    <TbCheck size={18} strokeWidth={3} />
                  ) : isActive ? (
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                  ) : (
                    <Icon size={16} />
                  )}
                </span>

                <span
                  className={`text-sm transition-colors ${
                    isDone
                      ? "text-foreground-muted line-through decoration-accent/40"
                      : isActive
                        ? "font-medium text-foreground"
                        : "text-foreground-muted"
                  }`}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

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
    return <AnalysisLoader />;
  }

  if (!analysis) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <TbFileOff size={40} className="text-foreground-muted" />
          <p className="text-foreground-muted">No analysis found</p>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <TbArrowLeft size={18} className="inline-flex mr-2" />
            Go back
          </Button>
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

  const scoreRingColor =
    analysis.score >= 80
      ? "stroke-accent"
      : analysis.score >= 60
        ? "stroke-primary"
        : "stroke-orange-500";

  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (analysis.score / 100) * circumference;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10 bg-white">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3 sm:mb-10">
          <button
            onClick={() => navigate(-1)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-surface-muted text-foreground-muted transition-colors hover:bg-surface-muted hover:cursor-pointer"
          >
            <TbArrowLeft size={18} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-foreground sm:text-xl">
              Resume Analysis
            </h1>
            <p className="text-xs text-foreground-muted sm:text-sm">
              AI generated resume insights
            </p>
          </div>
        </div>

        {/* Score */}
        <div className="mb-4 border-b border-surface-muted pb-8 sm:mb-6">
          <div className="flex flex-col items-center">
            <p className="text-xs font-medium uppercase tracking-wider text-foreground-muted">
              Overall Score
            </p>

            <div className="relative mt-5 flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36">
              <svg
                viewBox="0 0 120 120"
                className="absolute inset-0 -rotate-90"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  strokeWidth="6"
                  className="stroke-surface-muted"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  strokeWidth="6"
                  strokeLinecap="round"
                  className={`transition-[stroke-dashoffset] duration-700 ease-out ${scoreRingColor}`}
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <div
                className={`text-4xl font-semibold sm:text-5xl ${scoreColor}`}
              >
                {analysis.score}
              </div>
            </div>

            <p className="mt-2 text-xs text-foreground-muted">out of 100</p>
          </div>
        </div>

        {/* Summary */}
        <section className="border-b border-surface-muted py-6">
          <div className="mb-3 flex items-center gap-2">
            <TbStars size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-foreground">Summary</h2>
          </div>
          <p className="text-sm leading-7 text-foreground-muted">
            {analysis.summary}
          </p>
        </section>

        {/* Skills */}
        <section className="border-b border-surface-muted py-6">
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            Skills Identified
          </h2>
          <div className="flex flex-wrap gap-2">
            {analysis.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        {/* Strengths / Weaknesses */}
        <div className="grid gap-6 border-b border-surface-muted py-6 sm:grid-cols-2 sm:gap-10">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <TbCircleCheck size={18} className="text-accent" />
              <h2 className="text-sm font-semibold text-foreground">
                Strengths
              </h2>
            </div>
            <ul className="space-y-3">
              {analysis.strengths.map((item) => (
                <li
                  key={item}
                  className="flex gap-2.5 text-sm leading-6 text-foreground-muted"
                >
                  <TbCircleCheck
                    className="mt-0.5 shrink-0 text-accent"
                    size={16}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <TbAlertTriangle size={18} className="text-amber-600" />
              <h2 className="text-sm font-semibold text-foreground">
                Weaknesses
              </h2>
            </div>
            <ul className="space-y-3">
              {analysis.weaknesses.map((item) => (
                <li
                  key={item}
                  className="flex gap-2.5 text-sm leading-6 text-foreground-muted"
                >
                  <TbAlertTriangle
                    className="mt-0.5 shrink-0 text-amber-600"
                    size={16}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommendations */}
        <section className="py-6">
          <div className="mb-3 flex items-center gap-2">
            <TbBulb size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-foreground">
              Recommendations
            </h2>
          </div>
          <ul className="space-y-3">
            {analysis.recommendations.map((item) => (
              <li
                key={item}
                className="flex gap-2.5 text-sm leading-6 text-foreground-muted"
              >
                <TbBulb className="mt-0.5 shrink-0 text-primary" size={16} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
