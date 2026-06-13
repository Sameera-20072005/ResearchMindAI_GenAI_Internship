"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  ArrowRight,
  BookOpen,
  Atom,
  AlertTriangle,
  GitBranch,
  TrendingUp,
  Award,
} from "lucide-react";

export default function LandingPage() {
  const containerVariants: any = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants: any = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
  };

  const features = [
    {
      icon: BookOpen,
      title: "Multi-Paper Summarization",
      desc: "Summary agents extract abstracts, section structures, and key takeaways across multiple scientific works simultaneously.",
    },
    {
      icon: Atom,
      title: "Contradiction Detection",
      desc: "NLI models detect diverging claims, parameter sensitivity anomalies, and methodological conflicts across papers.",
    },
    {
      icon: AlertTriangle,
      title: "Research Gap Discovery",
      desc: "Theme clustering algorithms map coverage boundaries to isolate underexplored domains and suggested directions.",
    },
    {
      icon: GitBranch,
      title: "Interactive Literature Map",
      desc: "Visualize relational networks (cites, extends, contradicts) dynamically using zoomable React Flow graphs.",
    },
    {
      icon: TrendingUp,
      title: "Research Radar",
      desc: "Monitor emerging scientific topics, declining paradigms, and highly studied areas to focus on high-impact research.",
    },
    {
      icon: Award,
      title: "Novelty Estimator",
      desc: "Calculates an innovation rating based on architectural adjustments, new benchmarks, and dataset contributions.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background neon blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px] -z-10" />

      {/* Header navbar */}
      <header className="px-8 py-5 border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <Compass className="w-5 h-5" />
          </div>
          <span className="font-bold text-md tracking-wider text-white">ResearchMind AI</span>
        </div>
        <Link
          href="/upload"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-600/20 transition-all"
        >
          <span>Launch Platform</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-5xl mx-auto z-10">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-mono uppercase tracking-widest">
            <span>Powered by Multi-Agent LangGraph Workflows</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight"
          >
            Scientific Literature Synthesis <br/>
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Driven by Autonomous AI Agents
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed"
          >
            ResearchMind AI coordinates a team of specialized LangGraph agents to analyze papers simultaneously. Discover hidden contradictions, map research gaps, estimate novelty, and generate evidence-backed review reports instantly.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4 pt-4">
            <Link
              href="/upload"
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-600/25 transition-all"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#architecture"
              className="px-6 py-3 rounded-xl border border-slate-800 bg-slate-900/30 text-sm font-semibold text-slate-300 hover:bg-slate-800/40 hover:text-white transition-all"
            >
              Learn Architecture
            </a>
          </motion.div>
        </motion.div>

        {/* Feature Grid */}
        <section className="mt-32 w-full space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Full-Spectrum Research Intelligence</h2>
            <p className="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
              Every insight matches strict scientific criteria, cross-referenced with exact citation coordinates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="glass-panel glass-panel-hover p-6 rounded-2xl flex flex-col gap-3.5 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl -z-10" />
                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 w-fit">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-100">{feature.title}</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed flex-1">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Architecture Section */}
        <section id="architecture" className="mt-32 w-full glass-panel rounded-3xl p-8 sm:p-12 text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl -z-10" />
          
          <div className="max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-4">Autonomous LangGraph Orchestration</h2>
            <p className="text-slate-400 text-xs leading-relaxed mb-8">
              Rather than a simple chat RAG, ResearchMind AI executes a structured graph. The Summary and Methodology agents build contextual matrices, which are compared by the Contradiction and Gap agents. The Chief Judge agent evaluates conflicts, while the Evidence Traceability agent verifies source quotes.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-center text-[10px] font-mono">
            {["PDF Parser", "Summary Node", "Contradiction Node", "Gap Discovery", "Novelty Scorer", "Radar Node", "Judge Node", "Map Node", "Evidence Agent", "Report Generator"].map((node, i) => (
              <div
                key={i}
                className="p-3 rounded-xl border border-slate-800 bg-slate-950/60 text-slate-300 flex flex-col items-center justify-center gap-1.5 shadow-md"
              >
                <span className="text-indigo-400 font-bold">0{i+1}</span>
                <span className="truncate w-full">{node}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="px-8 py-6 border-t border-slate-900 bg-slate-950 text-slate-500 text-xs text-center">
        <p>© 2026 ResearchMind AI. Developed for hackathons and production portfolios.</p>
      </footer>
    </div>
  );
}
