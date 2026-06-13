"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAnalysis } from "../context";
import {
  LayoutDashboard,
  UploadCloud,
  FileText,
  Layers,
  Search,
  AlertTriangle,
  TrendingUp,
  Compass,
  Award,
  Map,
  MessageSquare,
  Download,
  RefreshCw,
  Atom,
} from "lucide-react";

interface SidebarProps {
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { analysisId, papers, agentStatus, resetAnalysis } = useAnalysis();

  interface MenuItem {
    name: string;
    path: string;
    icon: React.ComponentType<any>;
    disabled?: boolean;
  }

  interface MenuGroup {
    group: string;
    items: MenuItem[];
  }

  const menuItems: MenuGroup[] = [
    {
      group: "Workspace Setup",
      items: [
        { name: "Upload Center", path: "/upload", icon: UploadCloud, disabled: false },
        { name: "Dashboard Overview", path: "/dashboard", icon: LayoutDashboard, disabled: false },
      ],
    },
    {
      group: "Synthesis & Extraction",
      items: [
        { name: "Summary Explorer", path: "/summaries", icon: FileText, disabled: !analysisId },
        { name: "Methodology Explorer", path: "/methodologies", icon: Layers, disabled: !analysisId },
      ],
    },
    {
      group: "Intelligence Dashboards",
      items: [
        { name: "Research Gaps", path: "/gaps", icon: AlertTriangle, disabled: !analysisId },
        { name: "Contradiction Center", path: "/contradictions", icon: Atom, disabled: !analysisId },
        { name: "Research Radar", path: "/radar", icon: TrendingUp, disabled: !analysisId },
        { name: "Novelty Indicator", path: "/novelty", icon: Award, disabled: !analysisId },
      ],
    },
    {
      group: "Knowledge Graph & QA",
      items: [
        { name: "Literature Relationship Map", path: "/map", icon: Map, disabled: !analysisId },
        { name: "RAG Assistant Chat", path: "/chat", icon: MessageSquare, disabled: !analysisId },
        { name: "Report Exporter", path: "/reports", icon: Download, disabled: !analysisId },
      ],
    },
  ];

  const handleReset = () => {
    resetAnalysis();
    router.push("/upload");
  };

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 backdrop-blur-md flex flex-col h-screen sticky top-0">
      {/* Brand Title */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
          <Compass className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-lg leading-tight tracking-wide text-white">ResearchMind AI</h1>
          <span className="text-[10px] text-indigo-400 font-mono tracking-widest uppercase">Multi-Agent RAG</span>
        </div>
      </div>

      {/* Active Corpus Status Info */}
      <div className="px-6 py-4 border-b border-slate-800/60 bg-slate-950/20">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-400">Analysis Status</span>
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                agentStatus === "completed"
                  ? "bg-emerald-400 animate-pulse"
                  : agentStatus === "processing" || agentStatus === "pending"
                  ? "bg-amber-400 animate-ping"
                  : "bg-slate-600"
              }`}
            />
            <span className="font-mono text-slate-300 capitalize text-[10px]">{agentStatus}</span>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 truncate">
          {analysisId ? `ID: ${analysisId.substring(0, 8)}...` : "No active session"}
        </p>
        <p className="text-[11px] text-indigo-400 mt-1 font-semibold">
          {papers.length > 0 ? `${papers.length} PDF Paper(s) Loaded` : "0 papers uploaded"}
        </p>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {menuItems.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-2">
            <h3 className="px-3 text-[10px] font-mono tracking-widest text-slate-500 uppercase">
              {group.group}
            </h3>
            <ul className="space-y-1">
              {group.items.map((item, itemIdx) => {
                const Icon = item.icon;
                const isActive = pathname === item.path;
                
                if (item.disabled) {
                  return (
                    <li
                      key={itemIdx}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 cursor-not-allowed text-xs font-medium"
                      title="Please upload papers first to unlock this dashboard"
                    >
                      <Icon className="w-4 h-4 text-slate-700" />
                      <span>{item.name}</span>
                    </li>
                  );
                }

                return (
                  <li key={itemIdx}>
                    <Link
                      href={item.path}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                        isActive
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                      <span>{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Reset Session / Exit */}
      {analysisId && (
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
          <button
            onClick={handleReset}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 hover:border-rose-500/40 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Analysis</span>
          </button>
        </div>
      )}
    </aside>
  );
};
