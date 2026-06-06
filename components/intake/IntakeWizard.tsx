"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useIntakeStore } from "@/lib/intake-store";
import { QUESTIONS, TOTAL_STEPS } from "@/lib/questions";
import { OptionCard } from "./OptionCard";
import { PillGrid } from "./PillGrid";
import { VoiceTextInput } from "./VoiceTextInput";
import { IntakeSlider } from "./IntakeSlider";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface IntakeWizardProps {
  initialSessionId?: string;
  initialStep?: number;
  initialAnswers?: Record<string, string | string[] | number>;
}

export function IntakeWizard({ initialSessionId, initialStep = 1, initialAnswers = {} }: IntakeWizardProps) {
  const router = useRouter();
  const { sessionId, currentStep, answers, setSessionId, setStep, setAnswer } = useIntakeStore();
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genLabel, setGenLabel] = useState("Building Blueprint…");
  const genLabelRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const GEN_MESSAGES = [
    "Analyzing your answers…",
    "Identifying skill gaps…",
    "Crafting your job title…",
    "Building 40-hour roadmap…",
    "Finalizing your blueprint…",
    "Almost there…",
  ];

  function startGenLabel() {
    let i = 0;
    setGenLabel(GEN_MESSAGES[0]);
    genLabelRef.current = setInterval(() => {
      i = (i + 1) % GEN_MESSAGES.length;
      setGenLabel(GEN_MESSAGES[i]);
    }, 4000);
  }

  function stopGenLabel() {
    if (genLabelRef.current) clearInterval(genLabelRef.current);
  }

  // Initialize from server-side data on first load
  useEffect(() => {
    if (initialSessionId && !sessionId) {
      setSessionId(initialSessionId);
      Object.entries(initialAnswers).forEach(([k, v]) => setAnswer(k, v));
      setStep(initialStep);
    }
  }, []);

  const question = QUESTIONS[currentStep - 1];
  const progress = Math.round((currentStep / TOTAL_STEPS) * 100);
  const currentAnswer = answers[question?.id];

  function isAnswered() {
    if (!question) return false;
    if (question.type === "multiselect") return Array.isArray(currentAnswer) && currentAnswer.length > 0;
    if (question.type === "slider") return typeof currentAnswer === "number";
    return typeof currentAnswer === "string" && currentAnswer.trim().length > 0;
  }

  async function saveStep(questionId: string, value: string | string[] | number) {
    if (!sessionId) return;
    setSaving(true);
    try {
      await fetch("/api/intake/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, questionId, value, step: currentStep }),
      });
    } catch {
      // Non-blocking: local state is source of truth
    } finally {
      setSaving(false);
    }
  }

  async function handleNext() {
    if (!isAnswered()) {
      toast.error("Please answer before continuing.");
      return;
    }
    await saveStep(question.id, currentAnswer!);

    if (currentStep === TOTAL_STEPS) {
      setGenerating(true);
      startGenLabel();
      try {
        const res = await fetch("/api/blueprint/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, answers }),
        });
        const data = await res.json();
        if (data.blueprintId) {
          stopGenLabel();
          router.push(`/blueprint/${data.blueprintId}`);
        } else {
          stopGenLabel();
          toast.error(data.error ?? "Blueprint generation failed. Please try again.");
          setGenerating(false);
        }
      } catch {
        stopGenLabel();
        toast.error("Something went wrong. Please try again.");
        setGenerating(false);
      }
    } else {
      setStep(currentStep + 1);
    }
  }

  function handleBack() {
    if (currentStep > 1) setStep(currentStep - 1);
  }

  if (!question) return null;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-br from-slate-50 to-amber-50">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b px-4 sm:px-6 py-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            Step {currentStep} of {TOTAL_STEPS}
          </span>
          <span className="text-xs text-muted-foreground bg-slate-100 px-2 py-0.5 rounded-full">
            {question.category}
          </span>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-start justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-2xl space-y-8">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug mb-1">
              {question.question}
            </h2>
          </div>

          {/* Question type rendering */}
          {question.type === "option" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {question.options!.map((opt) => (
                <OptionCard
                  key={opt}
                  label={opt}
                  selected={currentAnswer === opt}
                  onClick={() => setAnswer(question.id, opt)}
                />
              ))}
            </div>
          )}

          {question.type === "text" && (
            <VoiceTextInput
              value={(currentAnswer as string) ?? ""}
              onChange={(v) => setAnswer(question.id, v)}
              placeholder={question.placeholder}
              empathyPrompt={question.empathyPrompt}
            />
          )}

          {question.type === "multiselect" && (
            <PillGrid
              options={question.options!}
              selected={(currentAnswer as string[]) ?? []}
              onChange={(v) => setAnswer(question.id, v)}
            />
          )}

          {question.type === "slider" && (
            <IntakeSlider
              value={(currentAnswer as number) ?? question.sliderMin!}
              onChange={(v) => setAnswer(question.id, v)}
              min={question.sliderMin!}
              max={question.sliderMax!}
              step={question.sliderStep!}
              labels={question.sliderLabels}
            />
          )}

          {/* Navigation */}
          <div className="flex items-center gap-3 pt-4">
            {currentStep > 1 && (
              <Button variant="outline" onClick={handleBack} className="rounded-xl" disabled={generating}>
                ← Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={!isAnswered() || saving || generating}
              className="flex-1 sm:flex-none sm:min-w-[160px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold"
            >
              {generating
                ? genLabel
                : currentStep === TOTAL_STEPS
                ? "Generate My Blueprint →"
                : "Continue →"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
