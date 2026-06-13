"use client";

import React, { useEffect, useRef } from "react";
import { Check, Loader2, Play, AlertCircle, ScrollText } from "lucide-react";

interface AgentTrackerProps {
  currentAgent: string;
  agentStatus: string;
  logs: string[];
}

export const AgentTracker: React.FC<AgentTrackerProps> = ({
  currentAgent,
  agentStatus,
  logs,
}) => {
  const logEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll logs to bottom
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // List of agents in the LangGraph workflow sequence
  const agents = [
    { key: "summary_agent", name: "Summary Agent", desc: "Extracts abstracts and compiles section summaries" },
    { key: "methodology_agent", name: "Methodology Agent", desc: "Pulls datasets, architectures, and hyperparameters" },
    { key: "gap_agent", name: "Research Gap Agent", desc: "Discovers white spaces and coverage gaps" },
    { key: "contradiction_agent", name: "Contradiction Agent", desc: "Performs pairwise NLI claims contradiction checks" },
    { key: "novelty_agent", name: "Novelty Indicator Agent", desc: "Rates innovative factors and score index" },
    { key: "radar_agent", name: "Research Radar Agent", desc: "Calculates domain trends and emerging topics" },
    { key: "judge_agent", name: "Judge Agent", desc: "Validates all results to produce balanced consensus" },
    { key: "lit_map_agent", name: "Literature Mapping Agent", desc: "Builds citation and extension relationship graphs" },
    { key: "evidence_agent", name: "Evidence Traceability Agent", desc: "Extracts exact sentence verification snippets" },
  ];

  // Helper to determine status style of an agent
  const getAgentStatus = (agentKey: string) => {
    if (agentStatus === "completed") return "success";
    if (agentStatus === "failed") return "failed";
    if (agentStatus === "idle") return "idle";

    const currentIndex = agents.findIndex((a) => a.key === currentAgent);
    const agentIndex = agents.findIndex((a) => a.key === agentKey);

    if (agentIndex < currentIndex) return "success";
    if (agentKey === currentAgent) return "active";
    return "pending";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Visual Workflow Steps */}
      <div className="lg:col-span-2 glass-panel rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -z-10" />
        
        <h2 className="text-sm font-semibold text-slate-200 mb-6 flex items-center gap-2">
          <Loader2 className={`w-4 h-4 text-indigo-400 ${agentStatus === "processing" ? "animate-spin" : ""}`} />
          <span>LangGraph Multi-Agent Orchestrator Pipeline</span>
        </h2>

        <div className="space-y-4 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800">
          {agents.map((agent, index) => {
            const status = getAgentStatus(agent.key);
            
            return (
              <div
                key={agent.key}
                className={`flex gap-4 relative transition-all duration-300 ${
                  status === "active" ? "scale-[1.01]" : ""
                }`}
              >
                {/* Node Status Circle */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border z-10 transition-all ${
                    status === "success"
                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                      : status === "active"
                      ? "bg-indigo-600 border-indigo-400 text-white animate-pulse-glow"
                      : status === "failed"
                      ? "bg-rose-500/10 border-rose-500/40 text-rose-400"
                      : "bg-slate-900 border-slate-800 text-slate-500"
                  }`}
                >
                  {status === "success" ? (
                    <Check className="w-5 h-5" />
                  ) : status === "active" ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : status === "failed" ? (
                    <AlertCircle className="w-5 h-5" />
                  ) : (
                    <span className="text-xs font-mono">{index + 1}</span>
                  )}
                </div>

                {/* Node Details */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3
                      className={`text-xs font-semibold ${
                        status === "active"
                          ? "text-indigo-400"
                          : status === "success"
                          ? "text-slate-300"
                          : "text-slate-500"
                      }`}
                    >
                      {agent.name}
                    </h3>
                    {status === "active" && (
                      <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">
                        Running
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{agent.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real-time Agent Logs */}
      <div className="glass-panel rounded-2xl p-6 flex flex-col h-[520px] relative">
        <h2 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <ScrollText className="w-4 h-4 text-indigo-400" />
          <span>Orchestration Execution Logs</span>
        </h2>
        
        <div className="flex-1 bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 font-mono text-[10px] text-slate-300 overflow-y-auto space-y-2.5">
          {logs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 gap-2">
              <Play className="w-6 h-6 animate-pulse text-slate-600" />
              <span>Waiting for analysis triggers...</span>
            </div>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="flex gap-2 leading-relaxed border-b border-slate-900/50 pb-1.5 last:border-b-0">
                <span className="text-indigo-400/70 select-none">[{idx + 1}]</span>
                <span className={log.includes("error") || log.includes("failed") ? "text-rose-400" : log.includes("success") || log.includes("finished") ? "text-emerald-400" : "text-slate-300"}>
                  {log}
                </span>
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>
      </div>
    </div>
  );
};
