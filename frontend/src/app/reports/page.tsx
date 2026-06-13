"use client";

import React, { useState } from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import { Download, Sparkles, FileText, CheckCircle2, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function ReportExporter() {
  const { analysisId, papers, results, apiBaseUrl } = useAnalysis();
  const [isDownloading, setIsDownloading] = useState(false);

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <Download className="w-8 h-8 text-indigo-400" />
          <span>No active analysis results available to export. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      // Trigger native download by redirecting/opening window or triggering fetch
      window.open(`${apiBaseUrl}/report/${analysisId}`, "_blank");
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-white">Report Export Center</h1>
          <p className="text-slate-400 text-xs mt-1">
            Generate and export fully formatted, evidence-backed scientific synthesis reports compiles all findings.
          </p>
        </div>

        {/* Exporter Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Main Card */}
          <div className="md:col-span-2 glass-panel p-8 rounded-3xl border border-indigo-500/20 shadow-xl relative overflow-hidden flex flex-col justify-between h-[340px]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
            
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h2 className="text-sm font-bold text-white">Academic Literature Review Report</h2>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-normal">
                This report aggregates the executive consensus of the Judge Agent, methodology comparison matrices, contradictions, research gaps, novelty indicator ratings, and research radar trends. Every claim is validated with source document references.
              </p>
              
              <div className="grid grid-cols-2 gap-3 pt-2 text-[10px] text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Executive Summaries</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Methodology Matrix</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Contradictions & Gaps</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Evidence Tracing Coordinates</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800/80">
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-indigo-600/25 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>{isDownloading ? "Generating Report..." : "Download Synthesis Report (PDF)"}</span>
              </button>
            </div>
          </div>

          {/* Info Panels */}
          <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden h-fit">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -z-10" />
            
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Scientific Rigor & Citations</span>
            </h2>
            <p className="text-[10px] text-slate-400 leading-relaxed font-normal">
              Reports compiled by ResearchMind AI follow strict IEEE/ACM literature synthesis conventions. Claims are annotated with source documents and section indexes to enable instant peer verification.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
