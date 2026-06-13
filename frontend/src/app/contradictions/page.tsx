"use client";

import React from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import { Atom, HelpCircle, ShieldAlert, Sparkles, Quote } from "lucide-react";
import Link from "next/link";

export default function ContradictionCenter() {
  const { papers, results } = useAnalysis();

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <Atom className="w-8 h-8 text-indigo-400" />
          <span>No active contradiction results loaded. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const contradictions = results.contradictions || [];

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Contradiction Center</h1>
            <p className="text-slate-400 text-xs mt-1">
              Locate conflicting findings, diverging claims, and parameters disagreement across the loaded literature.
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-[10px] font-mono font-semibold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
            <span>{contradictions.length} Conflicts Detected</span>
          </div>
        </div>

        {/* Contradictions Grid */}
        <div className="space-y-6">
          {contradictions.length > 0 ? (
            contradictions.map((contra: any, idx: number) => (
              <div key={idx} className="glass-panel p-6 rounded-2xl border-l-4 border-l-rose-500 relative overflow-hidden shadow-xl space-y-4">
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl -z-10" />
                
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 shrink-0">
                    <Atom className="w-4 h-4 animate-spin-slow" />
                  </div>
                  <div>
                    <h2 className="text-xs font-mono text-rose-400 uppercase tracking-widest font-semibold">
                      Conflict Area #{idx + 1}
                    </h2>
                    <h3 className="text-sm font-bold text-white mt-1 leading-snug">
                      {contra.claim}
                    </h3>
                  </div>
                </div>

                <div className="bg-slate-950/45 border border-slate-900/60 rounded-xl p-4 text-xs text-slate-300 leading-relaxed space-y-3">
                  <p className="font-semibold text-slate-200">Disagreement Explanation:</p>
                  <p className="font-normal">{contra.explanation}</p>
                </div>

                {contra.evidence && (
                  <div className="flex gap-2 text-[10px] text-slate-400 leading-relaxed pt-2">
                    <Quote className="w-4 h-4 text-indigo-400/50 shrink-0 mt-0.5" />
                    <p className="italic font-medium">Source Evidence: {contra.evidence}</p>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center p-12 glass-panel rounded-2xl text-slate-500 text-xs">
              No conflicting claims, opposing methods, or performance disagreements were detected in this collection.
            </div>
          )}
        </div>

        {/* Methodology Note */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
          
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>NLI Claim Contradiction Process</span>
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            The Contradiction Detection Agent maps extracted findings from each paper into pairwise comparison vectors. Using Natural Language Inference (NLI) models, it evaluates logical contradiction alignments (Entailment vs Contradiction). Any identified contradictions are then fed back to the LLM to write full contextual explanations evaluating hyperparameter or environmental setup mismatches.
          </p>
        </div>
      </main>
    </div>
  );
}
