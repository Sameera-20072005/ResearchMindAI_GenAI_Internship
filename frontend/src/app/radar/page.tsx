"use client";

import React from "react";
import { Sidebar } from "../components/sidebar";
import { useAnalysis } from "../context";
import { TrendingUp, TrendingDown, Eye, HelpCircle, Sparkles } from "lucide-react";
import Link from "next/link";

export default function ResearchRadar() {
  const { papers, results } = useAnalysis();

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <TrendingUp className="w-8 h-8 text-indigo-400" />
          <span>No active research radar results loaded. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const radar = results.radar || {};

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-xl font-bold text-white">Research Radar</h1>
          <p className="text-slate-400 text-xs mt-1">
            Track domain paradigms, rising technologies, declining approaches, and underexplored opportunities.
          </p>
        </div>

        {/* 4 Quadrants/Categories of Trends */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Emerging Topics */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border-l-4 border-l-emerald-500 shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -z-10" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
                <TrendingUp className="w-5 h-5 animate-pulse" />
              </div>
              <h2 className="text-sm font-bold text-white">Emerging Topics & Paradigms</h2>
            </div>
            <ul className="space-y-3">
              {radar.emerging?.map((item: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-xs text-slate-300 font-semibold p-2.5 rounded-xl border border-slate-800 bg-slate-900/10">
                  <span className="text-[10px] text-emerald-400 font-mono">↑</span>
                  <span>{item}</span>
                </li>
              )) || <p className="text-xs text-slate-500">None detected</p>}
            </ul>
          </div>

          {/* Declining Topics */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border-l-4 border-l-rose-500 shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl -z-10" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-rose-500/15 text-rose-400 shrink-0">
                <TrendingDown className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-white">Declining / Saturated Approaches</h2>
            </div>
            <ul className="space-y-3">
              {radar.declining?.map((item: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-xs text-slate-300 font-semibold p-2.5 rounded-xl border border-slate-800 bg-slate-900/10">
                  <span className="text-[10px] text-rose-400 font-mono">↓</span>
                  <span>{item}</span>
                </li>
              )) || <p className="text-xs text-slate-500">None detected</p>}
            </ul>
          </div>

          {/* Highly Studied Areas */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border-l-4 border-l-indigo-500 shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -z-10" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-400 shrink-0">
                <Eye className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-white">Highly Studied Core Realms</h2>
            </div>
            <ul className="space-y-3">
              {radar.highly_studied?.map((item: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-xs text-slate-300 font-semibold p-2.5 rounded-xl border border-slate-800 bg-slate-900/10">
                  <span className="text-[10px] text-indigo-400 font-mono">✓</span>
                  <span>{item}</span>
                </li>
              )) || <p className="text-xs text-slate-500">None detected</p>}
            </ul>
          </div>

          {/* Underexplored Opportunities */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border-l-4 border-l-cyan-500 shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl -z-10" />
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-cyan-500/15 text-cyan-400 shrink-0">
                <HelpCircle className="w-5 h-5 animate-bounce" />
              </div>
              <h2 className="text-sm font-bold text-white">Underexplored Opportunities</h2>
            </div>
            <ul className="space-y-3">
              {radar.underexplored?.map((item: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-xs text-slate-300 font-semibold p-2.5 rounded-xl border border-slate-800 bg-slate-900/10">
                  <span className="text-[10px] text-cyan-400 font-mono">⚠</span>
                  <span>{item}</span>
                </li>
              )) || <p className="text-xs text-slate-500">None detected</p>}
            </ul>
          </div>
        </div>

        {/* Methodology Note */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
          
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Radar Trend Extrapolation Model</span>
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            The Research Radar Agent parses keywords, architectures, datasets, and citation structures within the paper corpus, then compares them with broad temporal database trend indexes to map rising paradigms and declensions. It helps researchers align their methodologies with emerging scientific developments.
          </p>
        </div>
      </main>
    </div>
  );
}
