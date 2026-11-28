"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import axios from "axios";

interface PaperMetadata {
  id: number;
  title: string;
  author: string;
  filename: string;
  pages: number;
}

interface AnalysisContextType {
  analysisId: string | null;
  setAnalysisId: (id: string | null) => void;
  papers: PaperMetadata[];
  setPapers: (papers: PaperMetadata[]) => void;
  agentStatus: "idle" | "pending" | "processing" | "completed" | "failed";
  currentAgent: string;
  logs: string[];
  results: any | null;
  triggerAnalysis: (id: string) => Promise<void>;
  resetAnalysis: () => void;
  apiBaseUrl: string;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export const useAnalysis = () => {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error("useAnalysis must be used within an AnalysisProvider");
  }
  return context;
};

export const AnalysisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [analysisId, setAnalysisIdState] = useState<string | null>(null);
  const [papers, setPapers] = useState<PaperMetadata[]>([]);
  const [agentStatus, setAgentStatus] = useState<"idle" | "pending" | "processing" | "completed" | "failed">("idle");
  const [currentAgent, setCurrentAgent] = useState<string>("");
  const [logs, setLogs] = useState<string[]>([]);
  const [results, setResults] = useState<any | null>(null);
  
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Custom setter that saves to localStorage so page refresh doesn't lose state
  const setAnalysisId = (id: string | null) => {
    setAnalysisIdState(id);
    if (id) {
      localStorage.setItem("rm_analysis_id", id);
    } else {
      localStorage.removeItem("rm_analysis_id");
      localStorage.removeItem("rm_papers");
      localStorage.removeItem("rm_agent_status");
    }
  };

  useEffect(() => {
    // Hydrate state from localStorage
    const savedId = localStorage.getItem("rm_analysis_id");
    const savedPapers = localStorage.getItem("rm_papers");
    const savedStatus = localStorage.getItem("rm_agent_status");
    if (savedId) {
      setAnalysisIdState(savedId);
      if (savedPapers) {
        setPapers(JSON.parse(savedPapers));
      }
      // Only resume polling if analysis was actively running — avoids 404 on stale IDs
      if (savedStatus === "pending" || savedStatus === "processing") {
        pollStatus(savedId);
      } else if (savedStatus === "completed") {
        setAgentStatus("completed");
      }
    }
  }, []);

  useEffect(() => {
    if (papers.length > 0) {
      localStorage.setItem("rm_papers", JSON.stringify(papers));
    }
  }, [papers]);

  useEffect(() => {
    localStorage.setItem("rm_agent_status", agentStatus);
  }, [agentStatus]);

  const resetAnalysis = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setAnalysisId(null);
    setPapers([]);
    setAgentStatus("idle");
    setCurrentAgent("");
    setLogs([]);
    setResults(null);
  };

  const pollStatus = async (id: string) => {
    try {
      const response = await axios.get(`${apiBaseUrl}/analyze/${id}/status`);
      const { status, current_agent, logs: remoteLogs, has_results } = response.data;
      
      setAgentStatus(status);
      setCurrentAgent(current_agent);
      setLogs(remoteLogs || []);

      if (status === "completed" && has_results) {
        const resultsResponse = await axios.get(`${apiBaseUrl}/analyze/${id}/results`);
        setResults(resultsResponse.data);
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      } else if (status === "failed") {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      }
    } catch (error: any) {
      console.error("Error polling analysis status:", error);
      if (error.response?.status === 404) {
        // Clear interval and reset analysis state if backend session doesn't exist anymore
        resetAnalysis();
      } else {
        // Fallback for offline/mock demo
        setLogs(prev => [...prev, "Polling connection error... (Simulating offline run)"]);
      }
    }
  };

  const triggerAnalysis = async (id: string) => {
    setAnalysisId(id);
    setAgentStatus("pending");
    setLogs(["Initiating connection to LangGraph server..."]);
    setResults(null);

    try {
      await axios.post(`${apiBaseUrl}/analyze?analysis_id=${id}`);
      
      // Start polling
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      
      pollingIntervalRef.current = setInterval(() => {
        pollStatus(id);
      }, 2000);
      
    } catch (error) {
      console.error("Failed to start analysis:", error);
      setAgentStatus("failed");
      setLogs(prev => [...prev, "Failed to connect to backend router."]);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  return (
    <AnalysisContext.Provider
      value={{
        analysisId,
        setAnalysisId,
        papers,
        setPapers,
        agentStatus,
        currentAgent,
        logs,
        results,
        triggerAnalysis,
        resetAnalysis,
        apiBaseUrl,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};
