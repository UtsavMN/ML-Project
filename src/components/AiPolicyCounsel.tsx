import React from "react";
import { Sparkles, Loader2, RefreshCw, AlertCircle, FileText, CheckCircle2, ShieldAlert } from "lucide-react";

interface AiPolicyCounselProps {
  aiReport: string;
  isAiLoading: boolean;
  aiError: string;
  triggerAiPolicyAnalysis: () => void;
  hasRegression: boolean;
}

export default function AiPolicyCounsel({
  aiReport,
  isAiLoading,
  aiError,
  triggerAiPolicyAnalysis,
  hasRegression
}: AiPolicyCounselProps) {
  return (
    <div id="ai-policy-counsel-card" className="space-y-6">
      
      {/* Policy Intake Panel */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 shadow-lg shadow-black/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-500/10 text-amber-400 p-2 rounded-lg border border-amber-500/20 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white drop-shadow-md font-sans">
                AI Analysis & Recommendations
              </h3>
              <p className="text-[11px] text-slate-400 font-sans">
                Get AI insights on how farmers choose their selling channels
              </p>
            </div>
          </div>

          <button
            onClick={triggerAiPolicyAnalysis}
            disabled={isAiLoading || !hasRegression}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-lg text-xs font-semibold hover:from-amber-400 hover:to-orange-500 transition-all font-mono shadow-lg shadow-amber-500/25 border border-amber-400/20 disabled:opacity-40 cursor-pointer hover:-translate-y-0.5"
          >
            {isAiLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            {aiReport ? "Regenerate AI Report" : "Generate AI Report"}
          </button>
        </div>

        {/* Informative Guidance card */}
        {!aiReport && !isAiLoading && (
          <div className="bg-slate-900/50 rounded-lg p-5 border border-white/10 max-w-2xl text-center mx-auto space-y-3 py-10">
            <Sparkles className="w-8 h-8 text-amber-400 mx-auto opacity-70 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white font-mono">
              Ready for AI Analysis
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md mx-auto">
              Our data is ready. Click "Generate AI Report" above to get an AI summary of what's driving farmer decisions in this market.
            </p>
          </div>
        )}

        {/* Loading core state */}
        {isAiLoading && (
          <div className="py-16 text-center space-y-4">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
            <div>
              <h4 className="font-mono text-xs font-bold text-slate-300 uppercase tracking-widest animate-pulse">
                Analyzing Data...
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Looking at the data patterns to give you real-world insights... (approx 10s)
              </p>
            </div>
          </div>
        )}

        {/* Error Core state */}
        {aiError && (
          <div className="p-4 bg-red-900/30 border border-red-500/30 rounded-lg text-red-300 max-w-xl mx-auto space-y-1 text-xs">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              <span>Could Not Execute Generation Pipeline</span>
            </div>
            <p className="text-red-400 ml-5">{aiError}</p>
          </div>
        )}

        {/* Report contents */}
        {aiReport && !isAiLoading && (
          <div className="bg-slate-900/50 p-2 rounded-lg space-y-5 border border-white/5">
            
            {/* Quick Summary Takeaway Box */}
            <div className="bg-amber-900/20 border border-amber-500/30 rounded-xl p-4 flex gap-3">
              <FileText className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 drop-shadow-[0_0_5px_rgba(251,191,36,0.5)]" />
              <div>
                <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                  Executive Briefing
                </span>
                <p className="text-xs text-slate-300 font-sans leading-relaxed mt-1">
                  This narrative converts odds ratios into concrete logistics solutions. Below, find regional bottlenecks categorized with structural reform ideas.
                </p>
              </div>
            </div>

            {/* Structured Report Paragraph Parser */}
            <div className="space-y-4 prose prose-sm text-slate-300 leading-relaxed font-sans max-w-none">
              {aiReport.split("\n\n").map((para, index) => {
                const text = para.trim();
                if (!text) return null;

                // Headers
                if (text.startsWith("###")) {
                  return (
                    <h4 key={index} className="text-xs font-bold text-amber-400 hover:text-amber-300 border-l-2 border-amber-500/50 pl-2 uppercase tracking-wide font-mono mt-5 mb-2">
                      {text.replace("###", "").trim()}
                    </h4>
                  );
                }
                if (text.startsWith("##")) {
                  return (
                    <h3 key={index} className="text-sm font-semibold text-white border-b border-white/10 pb-1 mt-6 mb-3">
                      {text.replace("##", "").trim()}
                    </h3>
                  );
                }
                if (text.startsWith("#")) {
                  return (
                    <h2 key={index} className="text-base font-bold text-white drop-shadow-sm mt-6 mb-3">
                      {text.replace("#", "").trim()}
                    </h2>
                  );
                }

                // Bullets list
                if (text.startsWith("-") || text.startsWith("*")) {
                  return (
                    <div key={index} className="space-y-1.5 pl-2">
                      {text.split("\n").map((line, lidx) => {
                        const pureLine = line.replace(/^[-*]\s*/, "").replace(/\*\*(.*?)\*\*/g, "$1");
                        return (
                          <div key={lidx} className="flex gap-2 text-xs text-slate-300 items-start">
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                            <span>{pureLine}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                // Format inline Bold parts
                const boldFormatted = text.split(/\*\*(.*?)\*\*/).map((part, pidx) => {
                  if (pidx % 2 === 1) {
                    return <strong key={pidx} className="font-semibold text-white font-sans">{part}</strong>;
                  }
                  return part;
                });

                return (
                  <p key={index} className="text-xs text-slate-300">
                    {boldFormatted}
                  </p>
                );
              })}
            </div>
            
          </div>
        )}

      </div>

    </div>
  );
}
