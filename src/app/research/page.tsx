'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

export default function ResearchPage() {
  const [research, setResearch] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResearch = async () => {
      try {
        const response = await fetch('/api/research');
        if (!response.ok) throw new Error('Failed to fetch research');
        const data = await response.json();
        setResearch(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchResearch();
  }, []);

  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-500/30">
      <div className="fixed inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        {/* Header */}
        <div className="mb-16">
          <Link
            href="/#research"
            className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors mb-8 font-mono text-sm tracking-wider uppercase group"
          >
            <span className="group-hover:-translate-x-1 transition-transform duration-300">←</span>
            Back to Portfolio
          </Link>
          
          <div className="flex items-center gap-4 mb-6">
            <span className="text-cyan-400 font-mono text-sm tracking-widest">[ RESEARCH_ARCHIVE ]</span>
            <div className="h-px bg-cyan-900/50 flex-1" />
          </div>

          <h1 className="font-display font-black text-5xl lg:text-7xl leading-none tracking-tight mb-6">
            INNOVATION <span className="text-cyan-400">LOGS</span>
          </h1>
          <p className="text-white/60 text-lg max-w-2xl leading-relaxed font-light">
            A comprehensive collection of my published research papers, patents, and technical articles exploring the frontiers of technology.
          </p>
        </div>

        {/* Content */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-white/30 gap-4">
            <div className="w-12 h-12 border-2 border-white/10 border-t-cyan-400 rounded-full animate-spin" />
            <p className="font-mono text-sm tracking-widest animate-pulse">LOADING_DATA...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900/20 border border-red-500/30 p-6 rounded-lg backdrop-blur-sm">
            <p className="text-red-400 font-mono mb-2">⚠ ERROR_FETCHING_DATA</p>
            <p className="text-white/60">{error}</p>
          </div>
        )}

        {!loading && !error && research.length === 0 && (
          <div className="text-center py-20 border border-white/5 rounded-lg bg-white/[0.02]">
            <p className="text-white/30 font-mono text-lg">NO ENTRIES FOUND</p>
          </div>
        )}

        {!loading && !error && research.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {research.map((paper: any, index: number) => (
                <div
                  key={paper._id}
                  className="group relative flex flex-col h-full border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] rounded-xl overflow-hidden transition-all duration-300 hover:border-cyan-500/30 hover:shadow-[0_0_30px_-5px_rgba(34,211,238,0.1)]"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Card Header */}
                  <div className="p-6 pb-0 flex items-start justify-between gap-4">
                    <span className="font-mono text-xs text-white/30">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                    <span className={cn(
                      "px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase rounded border",
                      paper.type === 'research_paper' 
                        ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                        : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    )}>
                      {paper.type === 'research_paper' ? 'Paper' : 'Patent'}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 flex-1 flex flex-col">
                    <h2 className="font-display font-bold text-xl text-white mb-3 group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {paper.title}
                    </h2>
                    
                    <p className="text-white/50 text-sm leading-relaxed mb-6 line-clamp-4 flex-1">
                      {paper.abstract}
                    </p>

                    {/* Meta & Actions */}
                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between gap-4">
                      {paper.publicationDate && (
                        <span className="text-xs font-mono text-white/40">
                          {new Date(paper.publicationDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      )}

                      <div className="flex items-center gap-2">
                        {paper.documentUrl && (
                          <a
                            href={paper.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-cyan-400 bg-cyan-400/10 rounded hover:bg-cyan-400/20 transition-colors"
                            title="Download PDF"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                          </a>
                        )}
                        {paper.link && (
                          <a
                            href={paper.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-white/70 bg-white/5 rounded hover:bg-white/10 hover:text-white transition-colors"
                            title="View External Link"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Stats */}
            <div className="mt-20 pt-10 border-t border-white/10 grid grid-cols-3 gap-8 text-center font-mono">
              <div>
                <div className="text-4xl font-bold text-white mb-1">{research.length}</div>
                <div className="text-xs text-white/40 tracking-widest uppercase">Total Entries</div>
              </div>
              <div className="border-l border-white/10">
                <div className="text-4xl font-bold text-blue-400 mb-1">
                  {research.filter((p: any) => p.type === 'research_paper').length}
                </div>
                <div className="text-xs text-white/40 tracking-widest uppercase">Papers</div>
              </div>
              <div className="border-l border-white/10">
                <div className="text-4xl font-bold text-amber-400 mb-1">
                  {research.filter((p: any) => p.type === 'patent').length}
                </div>
                <div className="text-xs text-white/40 tracking-widest uppercase">Patents</div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
