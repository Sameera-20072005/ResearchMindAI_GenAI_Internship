"use client";

import React from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import {
  BookOpen,
  Atom,
  AlertTriangle,
  Award,
  Sparkles,
  ArrowRight,
  GitBranch,
} from "lucide-react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function Dashboard() {
  const { papers, results, agentStatus } = useAnalysis();

  // Handle loading or empty states
  if (!results) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <Sparkles className="w-8 h-8 text-indigo-400 animate-spin" />
          <span>Loading synthesis results or waiting for upload...</span>
          <Link
            href="/upload"
            className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
          >
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  // Extract statistics
  const paperCount = papers.length;
  const contradictionCount = (results.contradictions || []).length;
  const gapCount = (results.gaps || []).length;
  const confidenceScore = results.judge_verdict?.confidence_score || 0;
  
  // Format novelty data for Recharts
  const noveltyData = Object.entries(results.novelty_scores || {}).map(
    ([filename, data]: [string, any]) => ({
      name: filename.length > 15 ? filename.substring(0, 15) + "..." : filename,
      score: data.score,
    })
  );

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Dashboard Overview</h1>
            <p className="text-slate-400 text-xs mt-1">
              Synthesized knowledge map and overall status indicators of the current analysis session.
            </p>
          </div>
          <div className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 px-3 py-1.5 rounded-lg">
            Active Session ID: {results.judge_verdict?.confidence_score ? "Live Synthesized Corpus" : "Offline Cached"}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: "Analyzed Papers", value: paperCount, icon: BookOpen, color: "text-indigo-400", bg: "bg-indigo-500/10" },
            { label: "Detected Contradictions", value: contradictionCount, icon: Atom, color: "text-rose-400", bg: "bg-rose-500/10" },
            { label: "Discovered Gaps", value: gapCount, icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/10" },
            { label: "Judge Confidence", value: `${confidenceScore}/10`, icon: Award, color: "text-emerald-400", bg: "bg-emerald-500/10" },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium block">{stat.label}</span>
                  <span className="text-xl font-bold text-white mt-1 block">{stat.value}</span>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Executive Verdict and Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Judge Verdict Panel */}
          <div className="lg:col-span-2 glass-panel rounded-2xl p-6 relative overflow-hidden border border-indigo-500/20 shadow-lg shadow-indigo-950/10 flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
            
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-indigo-400 flex items-center gap-2">
                <Sparkles className="w-4 h-4 animate-pulse" />
                <span>Executive Verdict (Chief Judge Agent)</span>
              </h2>
              <p className="text-sm font-semibold text-white leading-relaxed">
                {results.judge_verdict?.verdict}
              </p>
              <div className="border-t border-slate-800/80 pt-4">
                <h3 className="text-xs font-semibold text-slate-400">Synthesis Explanation</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  {results.judge_verdict?.balanced_interpretation}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-800/60 text-xs">
              <span className="text-slate-500">Evidence links verified: {Object.keys(results.evidence_traces || {}).length} papers</span>
              <Link
                href="/map"
                className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold transition-all"
              >
                <span>View Relation Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Novelty Score chart */}
          <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-200 mb-2">Novelty Distribution</h2>
              <p className="text-slate-400 text-[10px] mb-4">
                Innovation scores computed dynamically by the Novelty Indicator Agent.
              </p>
            </div>

            <div className="h-44 w-full text-xs">
              {noveltyData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={noveltyData} margin={{ left: -30, right: 10, top: 10 }}>
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 8 }} />
                    <YAxis domain={[0, 10]} tick={{ fill: "#64748b", fontSize: 8 }} />
                    <Tooltip
                      contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: "8px", fontSize: "10px" }}
                      labelClassName="text-slate-400 font-semibold"
                    />
                    <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-[11px]">
                  No score data available
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Papers List */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-200">Analyzed Corpus</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">ID</th>
                  <th className="pb-3 font-semibold">Title</th>
                  <th className="pb-3 font-semibold">Author</th>
                  <th className="pb-3 font-semibold">File Name</th>
                  <th className="pb-3 font-semibold text-right">Pages</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {papers.map((paper, idx) => (
                  <tr key={idx} className="text-slate-300 hover:bg-slate-900/30 transition-all">
                    <td className="py-3.5 font-semibold text-indigo-400">{idx + 1}</td>
                    <td className="py-3.5 font-medium max-w-xs truncate">{paper.title}</td>
                    <td className="py-3.5 text-slate-400">{paper.author}</td>
                    <td className="py-3.5 font-mono text-slate-500 text-[10px]">{paper.filename}</td>
                    <td className="py-3.5 text-right font-mono text-slate-400">{paper.pages}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
