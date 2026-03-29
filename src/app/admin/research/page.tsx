"use client";

import { useEffect, useState } from "react";
import ResearchManager from "@/components/admin/ResearchManager";
import { getAllResearch, getResearch } from "@/app/actions/portfolio";
import { AlertCircle, RefreshCw } from "lucide-react";

export default function ResearchPage() {
  const [research, setResearch] = useState<any[]>([]);
  const [publicResearch, setPublicResearch] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDebug, setShowDebug] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const adminData = await getAllResearch();
      const publicData = await getResearch();
      
      if (adminData.error) {
        setError(adminData.error);
        setResearch([]);
      } else {
        setResearch(adminData || []);
      }
      
      setPublicResearch(publicData || []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setError(msg);
      setResearch([]);
      setPublicResearch([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8">
        <div className="text-center py-12">
          <p className="text-white/60">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Research & Innovation</h1>
        <div className="flex items-center gap-2">
          <p className="text-white/60 text-sm">Manage research papers and patents</p>
          <button
            onClick={fetchData}
            className="p-2 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10 rounded transition-all"
            title="Refresh data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowDebug(!showDebug)}
            className="px-3 py-1 text-xs bg-white/10 hover:bg-white/20 rounded transition-all"
          >
            {showDebug ? "Hide" : "Show"} Debug
          </button>
        </div>
      </div>

      {/* Debug Panel */}
      {showDebug && (
        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-6 space-y-4">
          <h3 className="font-bold text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Debug Information
          </h3>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-800 p-3 rounded">
              <div className="text-slate-400 mb-1">Total in Database (Admin View):</div>
              <div className="text-lg font-bold text-cyan-400">{research.length}</div>
            </div>
            
            <div className="bg-slate-800 p-3 rounded">
              <div className="text-slate-400 mb-1">Visible on Main Page (Public):</div>
              <div className="text-lg font-bold text-cyan-400">{publicResearch.length}</div>
            </div>
          </div>

          {research.length > 0 && (
            <div className="bg-slate-800 p-3 rounded space-y-2">
              <div className="text-slate-400 font-semibold">Database Entries:</div>
              {research.map((item, idx) => (
                <div key={item._id} className="text-xs text-slate-300 p-2 bg-slate-700/50 rounded">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold">{idx + 1}. {item.title?.substring(0, 40)}...</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${item.isVisible ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                      {item.isVisible ? "✓ VISIBLE" : "✗ HIDDEN"}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 space-y-0.5">
                    <div>Type: {item.type}</div>
                    <div>Date: {item.publicationDate ? new Date(item.publicationDate).toLocaleDateString() : "Not set"}</div>
                    <div>Document: {item.documentUrl ? "✓ Present" : "✗ Missing"}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {publicResearch.length === 0 && research.length > 0 && (
            <div className="bg-red-900/30 border border-red-700 p-3 rounded text-sm text-red-300">
              ⚠️ <strong>Issue Found:</strong> {research.length} entries exist but 0 are visible! 
              Check isVisible flags or refresh the main page.
            </div>
          )}

          {publicResearch.length > 0 && (
            <div className="bg-green-900/30 border border-green-700 p-3 rounded text-sm text-green-300">
              ✓ <strong>Good:</strong> {publicResearch.length} research entries are visible on main page!
            </div>
          )}
        </div>
      )}

      <ResearchManager initialResearch={research || []} />
    </div>
  );
}
