"use client";

import React from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import { AlertTriangle, Sparkles, BookOpen, Quote, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function ResearchGaps() {
  const { papers, results } = useAnalysis();

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <AlertTriangle className="w-8 h-8 text-indigo-400" />
          <span>No active research gap discovery logs. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const gaps = results.gaps || [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Research Gap Discovery</h1>
            <p className="text-slate-400 text-xs mt-1">
              Identify underexplored domains, missing benchmarks, and unanswered questions in the current literature corpus.
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-semibold uppercase tracking-wider">
            <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
            <span>{gaps.length} Gaps Discovered</span>
          </div>
        </div>

        {/* Gaps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {gaps.length > 0 ? (
            gaps.map((gap: any, idx: number) => (
              <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden border-l-4 border-l-amber-500 shadow-xl">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -z-10" />
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-amber-500/15 text-amber-400 shrink-0">
                      <HelpCircle className="w-4 h-4" />
                    </div>
                    <h2 className="text-sm font-bold text-white leading-snug">{gap.title}</h2>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-normal">
                    {gap.description}
                  </p>
                </div>

                {gap.reference && (
                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex gap-2 text-[10px] text-slate-400 leading-relaxed">
                    <Quote className="w-4 h-4 text-indigo-400/50 shrink-0 mt-0.5" />
                    <p className="italic font-medium">"{gap.reference}"</p>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="col-span-2 text-center p-12 glass-panel rounded-2xl text-slate-500 text-xs">
              No prominent research gaps or limitations were discovered in this collection.
            </div>
          )}
        </div>

        {/* Methodological Context Summary */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
          
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Gap Discovery Methodology</span>
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            The Research Gap Discovery Agent conducts theme clustering across the extracted methodologies of all papers in the corpus. By comparing variables (e.g. datasets, metrics, architectures) against standard scientific paradigms, it checks for coverage weaknesses—such as missing real-world deployments, low resource evaluations, or unaddressed scaling limitations.
          </p>
        </div>
      </main>
    </div>
  );
}
