'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, Search, Filter, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import PatentViewer from '@/components/PatentViewer';
import { AnimatePresence } from 'framer-motion';

function ResearchContent() {
  const [research, setResearch] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'research_paper' | 'patent'>('all');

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

  const filteredResearch = research.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.abstract.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-cyan-500/30 overflow-x-hidden">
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

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-12 border-y border-white/5 py-12">
            <h1 className="font-display font-black text-6xl lg:text-9xl tracking-tighter leading-[0.8]">
              LOGS<span className="text-cyan-500">.</span>
            </h1>

            <div className="flex flex-col gap-6 max-w-xl">
              <p className="text-white/40 text-lg leading-relaxed font-light italic">
                "Precision in documentation is as critical as the innovation itself."
              </p>
              
              {/* Filter Controls */}
              <div className="flex flex-col sm:flex-row items-stretch gap-4">
                 <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-cyan-500 transition-colors" />
                    <input 
                      type="text"
                      placeholder="FILTER_BY_KEYWORDS..."
                      className="w-full bg-white/[0.02] border border-white/10 rounded-full px-12 py-4 text-xs font-mono focus:outline-none focus:border-cyan-500/30 focus:bg-white/[0.04] transition-all placeholder:text-white/10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                 </div>
                 <div className="flex bg-white/[0.02] border border-white/10 rounded-full p-1.5 shrink-0 overflow-x-auto scrollbar-hide">
                    {(['all', 'research_paper', 'patent'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        className={cn(
                          "px-6 py-2.5 text-[10px] whitespace-nowrap font-mono tracking-[0.2em] rounded-full uppercase transition-all duration-500",
                          filterType === type 
                            ? "bg-white text-black font-black font-bold shadow-xl scale-105" 
                            : "text-white/30 hover:text-white/60"
                        )}
                      >
                        {type.replace('_', ' ')}
                      </button>
                    ))}
                 </div>
              </div>
            </div>
          </div>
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

        {!loading && !error && (
          <>
            {filteredResearch.length === 0 ? (
              <div className="text-center py-20 border border-white/5 rounded-lg bg-white/[0.02]">
                <p className="text-white/30 font-mono text-lg">NO ENTRIES MATCH YOUR SEARCH</p>
              </div>
            ) : (
              <div className="space-y-12">
                {filteredResearch.map((paper: any, index: number) => (
                  <div
                    key={paper._id}
                    onClick={() => setSelectedItem(paper)}
                    className="group relative cursor-pointer border-b border-white/5 pb-12 transition-all duration-300 hover:border-cyan-500/30"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                      {/* Article Number & Type */}
                      <div className="shrink-0 flex flex-col items-start gap-4 pt-2">
                        <span className="font-mono text-4xl font-black text-white/5 group-hover:text-cyan-500/10 transition-colors">
                          {(index + 1).toString().padStart(2, '0')}
                        </span>
                        <span className={cn(
                          "px-2 py-0.5 text-[9px] font-bold tracking-widest uppercase rounded-full border",
                          paper.type === 'research_paper' 
                            ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                            : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        )}>
                          {paper.type === 'research_paper' ? 'PAPER' : 'PATENT'}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex flex-col gap-2 mb-4">
                          <div className="flex items-center gap-4 text-white/40 font-mono text-[10px] tracking-[0.2em] uppercase">
                            {paper.publicationDate && (
                              <span>{new Date(paper.publicationDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                            )}
                            <span className="w-1 h-1 rounded-full bg-white/20" />
                            <span>{paper.type === 'patent' ? 'Intellectual Property' : 'Technical Publication'}</span>
                          </div>
                          <h2 className="font-display font-bold text-2xl lg:text-3xl text-white group-hover:text-cyan-400 transition-colors leading-tight">
                            {paper.title}
                          </h2>
                        </div>

                        <p className="text-white/50 text-base md:text-lg leading-relaxed font-light mb-8 max-w-4xl">
                          {paper.abstract}
                        </p>

                        {/* Actions */}
                        <div className="flex items-center gap-6">
                          <button className="flex items-center gap-2 group/btn text-xs font-mono tracking-widest uppercase text-cyan-400 hover:text-cyan-300">
                            <span className="pb-0.5 border-b border-cyan-400/30 group-hover/btn:border-cyan-400 transition-all">READ_FULL_MEMO</span>
                            <ArrowLeft className="w-3 h-3 rotate-180 group-hover/btn:translate-x-1 transition-transform" />
                          </button>
                          
                          <div className="flex items-center gap-3">
                            {paper.documentUrl && (
                              <span className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 text-white/40 hover:bg-cyan-500/20 hover:text-cyan-400 transition-all">
                                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                 </svg>
                              </span>
                            )}
                            {paper.link && (
                              <span className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 text-white/40 hover:bg-cyan-500/20 hover:text-cyan-400 transition-all">
                                 <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                 </svg>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <AnimatePresence>
              {selectedItem && (
                <PatentViewer 
                  item={selectedItem} 
                  onClose={() => setSelectedItem(null)} 
                />
              )}
            </AnimatePresence>

            {/* Footer Stats */}
            <div className="mt-20 pt-10 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center font-mono">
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

export default function ResearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-white/10 border-t-cyan-400 rounded-full animate-spin" />
      </div>
    }>
      <ResearchContent />
    </Suspense>
  );
}
