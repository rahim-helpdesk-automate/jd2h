"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WeeklyRoadmapTable } from "./WeeklyRoadmapTable";
import { LeadCaptureModal } from "@/components/modals/LeadCaptureModal";
import { PostDownloadModal } from "@/components/modals/PostDownloadModal";
import { toast } from "sonner";

interface BlueprintContent {
  strategic_title: string;
  gap_analysis: string;
  weekly_roadmap: { day: string; focus_area: string; objectives: string; tasks: string }[];
  top_3_skills: string[];
  recommended_tools: string[];
  success_metrics: string[];
  estimated_time_to_hire: string;
  empathy_note: string;
}

interface BlueprintViewProps {
  blueprintId: string;
  content: BlueprintContent;
  userName?: string;
  userEmail?: string;
  isUnlocked?: boolean;
}

export function BlueprintView({ blueprintId, content, userName, userEmail, isUnlocked: initialUnlocked = false }: BlueprintViewProps) {
  const [unlocked, setUnlocked] = useState(initialUnlocked);
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);

  function handleDownload() {
    if (!unlocked) {
      setShowLeadModal(true);
    } else {
      triggerDownload();
    }
  }

  function triggerDownload() {
    // Simple print-to-PDF approach; can be swapped for server-side PDF generation
    window.print();
  }

  function handleLeadSuccess() {
    setShowLeadModal(false);
    setUnlocked(true);
    toast.success("Blueprint unlocked! Downloading now…");
    setTimeout(() => {
      triggerDownload();
      setShowPostModal(true);
    }, 500);
  }

  return (
    <>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8 print:py-4 print:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Your Overseas Growth Blueprint</div>
            <h1 className="text-3xl font-bold text-slate-900">{content.strategic_title}</h1>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">
                Est. {content.estimated_time_to_hire}
              </Badge>
            </div>
          </div>
          <Button
            onClick={handleDownload}
            className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold shrink-0 print:hidden"
          >
            {unlocked ? "Download PDF" : "🔒 Unlock & Download"}
          </Button>
        </div>

        {/* Empathy note */}
        {content.empathy_note && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl px-5 py-4 text-sm text-amber-800 italic">
            💬 {content.empathy_note}
          </div>
        )}

        {/* Gap Analysis */}
        <div className="bg-white rounded-2xl border p-6 space-y-2">
          <h2 className="font-semibold text-slate-700 text-sm uppercase tracking-wider">Strategic Gap Analysis</h2>
          <p className="text-slate-700 leading-relaxed">{content.gap_analysis}</p>
        </div>

        {/* Skills & Tools */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className={`bg-white rounded-2xl border p-5 space-y-3 ${!unlocked ? "relative overflow-hidden" : ""}`}>
            {!unlocked && <div className="absolute inset-0 backdrop-blur-sm bg-white/70 rounded-2xl z-10 flex items-center justify-center"><span className="text-xs text-muted-foreground">🔒 Unlock to view</span></div>}
            <h3 className="font-semibold text-sm text-slate-700">Top 3 Skills</h3>
            <ul className="space-y-1.5">
              {content.top_3_skills.map((s) => (
                <li key={s} className="text-sm flex gap-2 items-start"><span className="text-amber-500 mt-0.5">✓</span>{s}</li>
              ))}
            </ul>
          </div>
          <div className={`bg-white rounded-2xl border p-5 space-y-3 ${!unlocked ? "relative overflow-hidden" : ""}`}>
            {!unlocked && <div className="absolute inset-0 backdrop-blur-sm bg-white/70 rounded-2xl z-10 flex items-center justify-center"><span className="text-xs text-muted-foreground">🔒 Unlock to view</span></div>}
            <h3 className="font-semibold text-sm text-slate-700">Recommended Tools</h3>
            <div className="flex flex-wrap gap-1.5">
              {content.recommended_tools.map((t) => (
                <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
              ))}
            </div>
          </div>
          <div className={`bg-white rounded-2xl border p-5 space-y-3 ${!unlocked ? "relative overflow-hidden" : ""}`}>
            {!unlocked && <div className="absolute inset-0 backdrop-blur-sm bg-white/70 rounded-2xl z-10 flex items-center justify-center"><span className="text-xs text-muted-foreground">🔒 Unlock to view</span></div>}
            <h3 className="font-semibold text-sm text-slate-700">Success Metrics</h3>
            <ul className="space-y-1.5">
              {content.success_metrics.map((m) => (
                <li key={m} className="text-sm flex gap-2 items-start"><span className="text-green-500 mt-0.5">◎</span>{m}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 40-Hour Roadmap */}
        <div className={`space-y-3 ${!unlocked ? "relative" : ""}`}>
          {!unlocked && (
            <div className="absolute inset-0 backdrop-blur-sm bg-white/60 rounded-2xl z-10 flex items-center justify-center">
              <Button onClick={() => setShowLeadModal(true)} className="rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold">
                🔒 Unlock Full Blueprint
              </Button>
            </div>
          )}
          <h2 className="font-semibold text-slate-700">The 40-Hour Weekly System-Builder Roadmap</h2>
          <WeeklyRoadmapTable roadmap={content.weekly_roadmap} />
        </div>
      </div>

      <LeadCaptureModal
        open={showLeadModal}
        blueprintId={blueprintId}
        prefillName={userName}
        prefillEmail={userEmail}
        onSuccess={handleLeadSuccess}
      />
      <PostDownloadModal
        open={showPostModal}
        onClose={() => setShowPostModal(false)}
      />
    </>
  );
}
