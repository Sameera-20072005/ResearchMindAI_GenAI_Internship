"use client";

import React, { useState } from "react";
import { Sidebar } from "../components/sidebar";
import { AgentTracker } from "../components/agent-tracker";
import { useAnalysis } from "../context";
import axios from "axios";
import { UploadCloud, FileText, X, AlertTriangle, ArrowRight, Play } from "lucide-react";
import { useRouter } from "next/navigation";

export default function UploadCenter() {
  const router = useRouter();
  const {
    analysisId,
    setAnalysisId,
    setPapers,
    agentStatus,
    currentAgent,
    logs,
    triggerAnalysis,
    apiBaseUrl,
  } = useAnalysis();

  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files).filter(
        (file) => file.type === "application/pdf"
      );
      setFiles((prev) => [...prev, ...selectedFiles]);
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setErrorMsg("Please select at least one PDF research paper.");
      return;
    }
    
    setIsUploading(true);
    setErrorMsg("");

    const formData = new FormData();
    files.forEach((file) => {
      formData.append("files", file);
    });

    try {
      // 1. Upload files and get analysis session token
      const uploadRes = await axios.post(`${apiBaseUrl}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      const { analysis_id, papers: extractedPapers } = uploadRes.data;
      setPapers(extractedPapers);
      setAnalysisId(analysis_id);

      // 2. Trigger background multi-agent synthesis
      await triggerAnalysis(analysis_id);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.detail || "Upload failed. Verify the server is running."
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar />
      
      <main className="flex-1 p-8 overflow-y-auto max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-xl font-bold text-white">Upload Center</h1>
          <p className="text-slate-400 text-xs mt-1">
            Upload one or more PDF research papers to start the multi-agent orchestration pipeline.
          </p>
        </div>

        {agentStatus === "idle" ? (
          /* Dropzone / Upload Panel */
          <div className="space-y-6">
            <div className="glass-panel border-dashed border-2 border-slate-700/60 rounded-3xl p-10 text-center relative hover:border-indigo-500/50 transition-all">
              <input
                type="file"
                multiple
                accept=".pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <UploadCloud className="w-12 h-12 text-slate-500 mx-auto mb-4 animate-bounce" />
              <h3 className="text-sm font-semibold text-slate-200">Drag and drop your PDF papers here</h3>
              <p className="text-slate-400 text-[11px] mt-1">Accepts multiple academic PDF files</p>
              <button className="mt-4 px-4 py-2 rounded-lg bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold hover:bg-indigo-600 hover:text-white transition-all">
                Browse Files
              </button>
            </div>

            {/* Selected Files List */}
            {files.length > 0 && (
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-semibold text-slate-300">Selected Papers ({files.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {files.map((file, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/30 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                        <span className="truncate text-slate-200 font-medium">{file.name}</span>
                        <span className="text-[10px] text-slate-500">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <button
                        onClick={() => removeFile(idx)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-indigo-600/20 transition-all"
                  >
                    {isUploading ? "Uploading..." : "Upload & Run Synthesis"}
                    <Play className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Active Pipeline Progress Agent Tracker */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">Pipeline Status:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold font-mono uppercase tracking-wide ${
                    agentStatus === "completed"
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : agentStatus === "failed"
                      ? "bg-rose-500/10 border border-rose-500/20 text-rose-400"
                      : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                  }`}
                >
                  {agentStatus}
                </span>
              </div>

              {agentStatus === "completed" && (
                <button
                  onClick={() => router.push("/dashboard")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all hover:shadow-lg hover:shadow-indigo-600/20"
                >
                  <span>Explore Results</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <AgentTracker
              currentAgent={currentAgent}
              agentStatus={agentStatus}
              logs={logs}
            />
          </div>
        )}
      </main>
    </div>
  );
}
