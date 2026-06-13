"use client";

import React from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import { Layers, CheckCircle2, Cpu, BarChart3, Settings } from "lucide-react";
import Link from "next/link";

export default function MethodologyExplorer() {
  const { papers, results } = useAnalysis();

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <Layers className="w-8 h-8 text-indigo-400" />
          <span>No active methodology results loaded. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const methodologies = results.methodologies || {};

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-white">Methodology Comparison</h1>
          <p className="text-slate-400 text-xs mt-1">
            Analyze datasets, architectural structures, evaluation metrics, and optimization parameters side-by-side.
          </p>
        </div>

        {/* Comparison Table */}
        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[800px]">
              <thead>
                <tr className="bg-slate-900/60 border-b border-slate-800 text-slate-300">
                  <th className="p-5 font-semibold w-1/4">Evaluation Category</th>
                  {papers.map((paper, idx) => (
                    <th key={idx} className="p-5 font-semibold border-l border-slate-800/80 max-w-xs truncate" title={paper.filename}>
                      {paper.filename}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {/* Datasets */}
                <tr className="hover:bg-slate-900/20 transition-all">
                  <td className="p-5 font-semibold text-slate-200 align-top flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Datasets Evaluated</span>
                  </td>
                  {papers.map((paper, idx) => {
                    const data = methodologies[paper.filename] || {};
                    return (
                      <td key={idx} className="p-5 border-l border-slate-800/60 align-top text-slate-300">
                        <div className="flex flex-wrap gap-1.5">
                          {data.datasets?.map((ds: string, i: number) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50 text-[10px] text-indigo-300 font-medium">
                              {ds}
                            </span>
                          )) || <span className="text-slate-500 italic">None specified</span>}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Model Architectures */}
                <tr className="hover:bg-slate-900/20 transition-all">
                  <td className="p-5 font-semibold text-slate-200 align-top flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>Proposed Architectures</span>
                  </td>
                  {papers.map((paper, idx) => {
                    const data = methodologies[paper.filename] || {};
                    return (
                      <td key={idx} className="p-5 border-l border-slate-800/60 align-top text-slate-300">
                        <div className="flex flex-wrap gap-1.5">
                          {data.architectures?.map((arch: string, i: number) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50 text-[10px] text-purple-300 font-medium">
                              {arch}
                            </span>
                          )) || <span className="text-slate-500 italic">None specified</span>}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Evaluation Metrics */}
                <tr className="hover:bg-slate-900/20 transition-all">
                  <td className="p-5 font-semibold text-slate-200 align-top flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Evaluation Metrics</span>
                  </td>
                  {papers.map((paper, idx) => {
                    const data = methodologies[paper.filename] || {};
                    return (
                      <td key={idx} className="p-5 border-l border-slate-800/60 align-top text-slate-300">
                        <div className="flex flex-wrap gap-1.5">
                          {data.metrics?.map((m: string, i: number) => (
                            <span key={i} className="px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/50 text-[10px] text-cyan-300 font-medium">
                              {m}
                            </span>
                          )) || <span className="text-slate-500 italic">None specified</span>}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Hyperparameters */}
                <tr className="hover:bg-slate-900/20 transition-all">
                  <td className="p-5 font-semibold text-slate-200 align-top flex items-center gap-2">
                    <Settings className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Hyperparameters & Opt</span>
                  </td>
                  {papers.map((paper, idx) => {
                    const data = methodologies[paper.filename] || {};
                    return (
                      <td key={idx} className="p-5 border-l border-slate-800/60 align-top text-slate-300 leading-relaxed font-mono text-[10px]">
                        {data.hyperparameters || <span className="text-slate-500 italic">None specified</span>}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
