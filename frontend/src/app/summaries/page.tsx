"use client";

import React, { useState } from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import { FileText, Sparkles, BookOpen, Quote, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function SummaryExplorer() {
  const { papers, results } = useAnalysis();
  const [activePaperIdx, setActivePaperIdx] = useState<number>(0);

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <FileText className="w-8 h-8 text-indigo-400" />
          <span>No active analysis results. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const activePaper = papers[activePaperIdx];
  const activeFilename = activePaper.filename;
  const activeSummary = results.summaries?.[activeFilename] || {};
  const activeEvidence = results.evidence_traces?.[activeFilename] || [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-white">Summary Explorer</h1>
          <p className="text-slate-400 text-xs mt-1">
            Browse abstract summaries, detailed section breakdowns, and verify evidence linkages.
          </p>
        </div>

        {/* Paper Selector Tabs */}
        <div className="flex border-b border-slate-800 overflow-x-auto pb-px">
          {papers.map((paper, idx) => (
            <button
              key={idx}
              onClick={() => setActivePaperIdx(idx)}
              className={`px-5 py-3 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                activePaperIdx === idx
                  ? "border-indigo-500 text-indigo-400 font-semibold"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              {paper.filename}
            </button>
          ))}
        </div>

        {/* Grid layout for Summary & Evidence */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Summary Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview / Brief */}
            <div className="glass-panel p-6 rounded-2xl space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>Executive Overview</span>
              </h2>
              <p className="text-sm font-semibold text-white leading-relaxed">
                {activeSummary.brief || "No overview summary loaded."}
              </p>
            </div>

            {/* Detailed Synthesis */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>Technical Synthesis Summary</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                {activeSummary.detailed || "No detailed summary loaded."}
              </p>
            </div>

            {/* Key Findings list */}
            <div className="glass-panel p-6 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Key Scientific Findings</h3>
              <ul className="space-y-3">
                {activeSummary.key_findings?.map((finding: string, i: number) => (
                  <li key={i} className="flex gap-3 text-xs text-slate-300">
                    <span className="text-indigo-400 font-bold font-mono">0{i+1}.</span>
                    <span className="leading-relaxed">{finding}</span>
                  </li>
                )) || <p className="text-xs text-slate-500">No findings extracted.</p>}
              </ul>
            </div>
          </div>

          {/* Evidence Traceability Sidebar */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden h-fit">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -z-10" />
            
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Evidence Traceability Mapping</span>
            </h2>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Every key claim above is mapped back to its source coordinates to ensure scientific rigor and block hallucinations.
            </p>

            <div className="space-y-4 pt-2">
              {activeEvidence.length > 0 ? (
                activeEvidence.map((trace: any, i: number) => (
                  <div key={i} className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="font-semibold text-slate-300 truncate max-w-[120px]">
                        Claim: {trace.claim}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 uppercase font-mono tracking-wider font-semibold text-[8px]">
                        {trace.section}
                      </span>
                    </div>
                    
                    <div className="flex gap-2 text-[10px] text-slate-300 leading-relaxed">
                      <Quote className="w-4 h-4 text-indigo-400/50 shrink-0 mt-0.5" />
                      <p className="italic">"{trace.snippet}"</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center rounded-xl border border-slate-800 bg-slate-950/20 text-[10px] text-slate-500">
                  No explicit evidence references registered for this file.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
