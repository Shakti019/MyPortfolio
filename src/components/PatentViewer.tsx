"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { ExternalLink, FileText, X, Download, Maximize2, Minimize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ResearchEntry {
  _id: string;
  title: string;
  abstract: string;
  documentUrl?: string;
  link?: string;
  type: "research_paper" | "patent";
  publicationDate?: string;
}

interface PatentViewerProps {
  item: ResearchEntry;
  onClose: () => void;
}

export default function PatentViewer({ item, onClose }: PatentViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-md"
    >
      <div className={cn(
        "relative bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden flex flex-col transition-all duration-500",
        isFullscreen ? "w-full h-full" : "w-full max-w-7xl h-[85vh]"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-bottom border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <span className={cn(
              "px-2 py-1 text-[10px] font-bold tracking-wider uppercase rounded border",
              item.type === 'research_paper' 
                ? "bg-blue-500/10 text-blue-400 border-blue-500/20" 
                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
            )}>
              {item.type === 'research_paper' ? 'Paper' : 'Patent'}
            </span>
            <h2 className="text-white font-medium truncate max-w-[200px] md:max-w-md">
              {item.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="text-white/40 hover:text-white hover:bg-white/10"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white/40 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content Body - Two Panels */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Panel: Details */}
          <div className="w-full md:w-1/2 p-6 md:p-8 overflow-y-auto border-r border-white/10 custom-scrollbar">
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block mb-2">
                  Title
                </label>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-white leading-tight">
                  {item.title}
                </h1>
              </div>

              {item.publicationDate && (
                <div>
                  <label className="text-[10px] font-mono text-white/30 uppercase tracking-widest block mb-1">
                    Publication Date
                  </label>
                  <p className="text-white/70">
                    {new Date(item.publicationDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              )}

              <div>
                <label className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block mb-3">
                  Technical Abstract
                </label>
                <div className="text-white/60 leading-relaxed space-y-4 font-light text-sm md:text-base whitespace-pre-wrap">
                  {item.abstract}
                </div>
              </div>

              <div className="pt-6 flex flex-wrap gap-4">
                {item.documentUrl && (
                  <a 
                    href={item.documentUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "default" }),
                      "bg-cyan-500 hover:bg-cyan-400 text-black font-bold h-12 px-6 flex items-center gap-2"
                    )}
                  >
                    <Download className="w-4 h-4" />
                    Download Full Document
                  </a>
                )}
                {item.link && (
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "border-white/10 hover:bg-white/5 text-white h-12 px-6 flex items-center gap-2"
                    )}
                  >
                    <ExternalLink className="w-4 h-4" />
                    View Registry
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Drawing/Document Preview */}
          <div className="w-full md:w-1/2 bg-neutral-950 flex flex-col overflow-hidden relative">
            <div className="absolute top-4 left-4 z-10">
               <span className="px-3 py-1 bg-black/50 backdrop-blur-md border border-white/10 rounded-full text-[10px] text-white/50 font-mono flex items-center gap-2">
                 <FileText className="w-3 h-3" />
                 DRAWING_PREVIEW.PDF
               </span>
            </div>
            
            {item.documentUrl ? (
              <iframe
                src={`${item.documentUrl}#toolbar=0`}
                className="w-full h-full border-none"
                title="Document Preview"
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-white/20 p-12 text-center">
                <div className="w-20 h-20 rounded-full border border-dashed border-white/10 flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 opacity-20" />
                </div>
                <p className="font-mono text-xs tracking-widest uppercase">
                  No technical drawing available for preview
                </p>
                {item.link && (
                  <p className="text-[10px] mt-2 italic">
                    Refer to external registry link for official drawings
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <style jsx global>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 4px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.02);
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 2px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(255, 255, 255, 0.2);
          }
        `}</style>
      </div>
    </motion.div>
  );
}
