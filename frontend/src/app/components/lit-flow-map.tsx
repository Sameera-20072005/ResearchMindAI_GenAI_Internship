"use client";

import React, { useMemo } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  MarkerType,
  Node,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";

interface LitFlowMapProps {
  graphData: {
    nodes: Array<{ id: string; title: string; author: string; x: number; y: number }>;
    edges: Array<{ source: string; target: string; type: string; label: string }>;
  };
}

const nodeTypes = {};
const edgeTypes = {};
export const LitFlowMap: React.FC<LitFlowMapProps> = ({ graphData }) => {
  // Map graphData to React Flow structures
  const flowNodes: Node[] = useMemo(() => {
    return (graphData?.nodes || []).map((node) => ({
      id: node.id,
      position: { x: node.x, y: node.y },
      data: {
        label: (
          <div className="text-left">
            <div className="font-bold text-[11px] text-white truncate max-w-[200px]" title={node.title}>
              {node.title}
            </div>
            <div className="text-[9px] text-slate-400 mt-1">Author: {node.author}</div>
          </div>
        ),
      },
      style: {
        background: "rgba(15, 23, 42, 0.85)",
        color: "#f8fafc",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "12px",
        padding: "12px",
        width: 220,
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
      },
    }));
  }, [graphData]);

  const flowEdges: Edge[] = useMemo(() => {
    return (graphData?.edges || []).map((edge, idx) => {
      // Determine color based on edge type
      let color = "#475569"; // slate-600 (default similarity)
      let className = "similar";
      
      if (edge.type === "contradicts") {
        color = "#ef4444"; // red
        className = "contradicts";
      } else if (edge.type === "extends") {
        color = "#10b981"; // green
        className = "extends";
      }
      
      return {
        id: `edge_${idx}`,
        source: edge.source,
        target: edge.target,
        label: edge.label,
        type: "smoothstep",
        animated: true,
        className: className,
        labelStyle: { fill: "#f8fafc", fontSize: 8, fontWeight: 500, pointerEvents: "none" },
        labelBgPadding: [4, 2],
        labelBgBorderRadius: 4,
        labelBgStyle: { fill: "#1e293b", fillOpacity: 0.85 },
        style: { stroke: color, strokeWidth: 2 },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 15,
          height: 15,
          color: color,
        },
      };
    });
  }, [graphData]);

  return (
    <div className="w-full h-[580px] bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden relative shadow-2xl">
      {/* Absolute legends overlay */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5 p-3 rounded-xl bg-slate-900/95 border border-slate-800/80 backdrop-blur text-[10px]">
        <div className="font-semibold text-slate-300 mb-1">Relationship Legend:</div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-[2px] bg-emerald-400 block" />
          <span className="text-slate-400">Extends Methods</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-[2px] bg-rose-500 border-dashed border-t block" />
          <span className="text-slate-400">Contradicts Findings</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3.5 h-[2px] bg-cyan-400 block" />
          <span className="text-slate-400">Similar Content</span>
        </div>
      </div>

      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        minZoom={0.2}
        maxZoom={1.5}
        attributionPosition="bottom-right"
      >
        <Background color="#1e293b" gap={16} size={1} />
        <Controls showInteractive={false} className="fill-slate-100" />
        <MiniMap
          style={{ background: "rgba(15, 23, 42, 0.9)", border: "1px solid rgba(255, 255, 255, 0.1)" }}
          nodeColor={() => "rgba(79, 70, 229, 0.4)"}
          maskColor="rgba(2, 6, 23, 0.7)"
        />
      </ReactFlow>
    </div>
  );
};
export default LitFlowMap;
