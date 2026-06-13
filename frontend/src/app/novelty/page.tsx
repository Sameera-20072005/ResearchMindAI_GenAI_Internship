"use client";

import React, { useState } from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import { Award, Sparkles, BookOpen, Flame, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function NoveltyScorer() {
  const { papers, results } = useAnalysis();
  const [activeTabIdx, setActiveTabIdx] = useState<number>(0);

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <Award className="w-8 h-8 text-indigo-400" />
          <span>No active novelty indicators loaded. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const activePaper = papers[activeTabIdx];
  const activeFilename = activePaper.filename;
  const noveltyInfo = results.novelty_scores?.[activeFilename] || {};
  const score = noveltyInfo.score || 0.0;
  const factors = noveltyInfo.factors || [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Novelty Scorer</h1>
            <p className="text-slate-400 text-xs mt-1">
              Analyze the innovation indices and specific architectural or benchmark contribution vectors of each paper.
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-[10px] font-mono font-semibold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>Novelty Scoring System</span>
          </div>
        </div>

        {/* Paper Selector Tabs */}
        <div className="flex border-b border-slate-800 overflow-x-auto pb-px">
          {papers.map((paper, idx) => (
            <button
              key={idx}
              onClick={() => setActiveTabIdx(idx)}
              className={`px-5 py-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                activeTabIdx === idx
                  ? "border-indigo-500 text-indigo-400 font-semibold"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {paper.filename}
            </button>
          ))}
        </div>

        {/* Layout content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main factors list */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span>Innovation and Contribution Factors</span>
            </h2>

            <div className="space-y-3">
              {factors.length > 0 ? (
                factors.map((factor: string, idx: number) => {
                  const isPositive = factor.startsWith("✓") || factor.includes("Unique") || factor.includes("Innovative");
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border flex items-center gap-3 text-xs font-medium leading-relaxed ${
                        isPositive
                          ? "bg-emerald-500/5 border-emerald-500/10 text-slate-200"
                          : "bg-slate-900/40 border-slate-800/80 text-slate-400"
                      }`}
                    >
                      <span className={`text-sm shrink-0 ${isPositive ? "text-emerald-400" : "text-slate-500"}`}>
                        {isPositive ? "✓" : "✗"}
                      </span>
                      <span>{factor.replace(/^[✓✗]\s*/, "")}</span>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 text-center rounded-xl border border-slate-800 bg-slate-950/20 text-xs text-slate-500">
                  No novelty factors identified.
                </div>
              )}
            </div>
          </div>

          {/* Large circular/number score indicator */}
          <div className="glass-panel p-8 rounded-2xl flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden h-fit">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -z-10" />
            
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
              <span>Novelty Score</span>
            </h3>

            <div className="relative flex items-center justify-center w-32 h-32 rounded-full border-4 border-slate-800 bg-slate-900/30">
              <div className="absolute inset-0.5 rounded-full border-2 border-indigo-500/30 animate-pulse" />
              <span className="text-3xl font-extrabold text-white font-mono">{score}</span>
            </div>

            <div className="text-[10px] text-slate-400 leading-relaxed max-w-[200px]">
              This score aggregates architectural enhancements, benchmark complexity, training parameter innovation, and baseline comparisons.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
