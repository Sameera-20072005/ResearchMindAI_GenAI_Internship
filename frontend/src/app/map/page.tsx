"use client";

import React from "react";
import { Sidebar } from "../components/sidebar";
import { LitFlowMap } from "../components/lit-flow-map";
import { useAnalysis } from "../context";
import { Map, Sparkles } from "lucide-react";
import Link from "next/link";

export default function LiteratureMapPage() {
  const { papers, results } = useAnalysis();

  if (!results || papers.length === 0) {
    return (
      <div className="flex min-h-screen bg-slate-950 text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-3">
          <Map className="w-8 h-8 text-indigo-400" />
          <span>No active literature relationship map loaded. Upload papers first.</span>
          <Link href="/upload" className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold">
            Go to Upload Center
          </Link>
        </div>
      </div>
    );
  }

  const litMapData = results.lit_map || { nodes: [], edges: [] };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />

      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white">Literature Relationship Map</h1>
            <p className="text-slate-400 text-xs mt-1">
              Visualize methodological extensions, citations, similarities, and claims contradictions in an interactive zoomable network.
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-[10px] font-mono font-semibold uppercase tracking-wider">
            <Map className="w-3.5 h-3.5" />
            <span>Interactive Graph</span>
          </div>
        </div>

        {/* Network Graph Container */}
        <div className="relative">
          <LitFlowMap graphData={litMapData} />
        </div>

        {/* Informational Panel */}
        <div className="glass-panel rounded-2xl p-6 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
          
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Graph Interaction Guide</span>
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            Use scroll/wheel to zoom in and out of the map. Click and hold the empty space to pan the view. Node layouts are placed dynamically based on connection clusters. If there are contradictions or logical disagreements between papers, they will be connected by red dashed edges mapping the conflicts.
          </p>
        </div>
      </main>
    </div>
  );
}
