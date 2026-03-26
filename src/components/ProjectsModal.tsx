'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

interface ProjectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: any[];
  onProjectSelect: (project: any) => void;
}

export default function ProjectsModal({
  isOpen,
  onClose,
  projects,
  onProjectSelect,
}: ProjectsModalProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 }}>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        style={{ 
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'opacity 0.3s duration-300',
          zIndex: 40
        }}
        onClick={onClose}
      />

      {/* Modal - Apple Style Window - Absolutely Centered */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: isOpen ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.95)',
          width: '90vw',
          maxWidth: '900px',
          maxHeight: '85vh',
          zIndex: 50,
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'all 0.3s duration-300',
          backgroundColor: 'rgba(255, 255, 255, 0.02)',
          backgroundImage: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.02))',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '8px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Window Header - Apple Style */}
        <div className="sticky top-0 z-50 bg-gradient-to-r from-white/[0.03] to-white/[0.01] border-b border-white/[0.08] px-6 py-4 flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-3">
            {/* Traffic light dots */}
            <div className="flex gap-2">
              <div className="w-3 h-3 rounded-full bg-white/20 hover:bg-red-400/60 transition-colors cursor-pointer" />
              <div className="w-3 h-3 rounded-full bg-white/20 hover:bg-yellow-400/60 transition-colors cursor-pointer" />
              <div className="w-3 h-3 rounded-full bg-white/20 hover:bg-green-400/60 transition-colors cursor-pointer" />
            </div>
            <span className="font-mono text-xs text-white/50 ml-2">all_projects.prj</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-white/10 transition-colors text-white/60 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Content */}
        <div className="overflow-y-auto h-full">
          {/* Table Header */}
          <div className="sticky top-0 bg-white/[0.02] border-b border-white/[0.08] px-6 py-3">
            <div className="grid grid-cols-12 gap-4 text-xs font-mono text-white/50 uppercase tracking-wider">
              <div className="col-span-4">Project</div>
              <div className="col-span-4">Tech Stack</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">View</div>
            </div>
          </div>

          {/* Projects Table */}
          <div className="divide-y divide-white/[0.05]">
            {(() => {
              const withLive = projects.filter(p => p.liveUrl);
              const withoutLive = projects.filter(p => !p.liveUrl);
              
              const searchIndex = withLive.findIndex(p => p.title?.toLowerCase().includes('schloar'));
              const schloarProject = searchIndex !== -1 ? withLive.splice(searchIndex, 1)[0] : null;
              
              let sortedList = [...withLive, ...withoutLive];
              if (schloarProject && withLive.length > 0) {
                sortedList = [withLive[0], schloarProject, ...withLive.slice(1), ...withoutLive];
              } else if (schloarProject) {
                sortedList = [schloarProject, ...withLive, ...withoutLive];
              }

              return sortedList.map((project) => (
              <button
                key={project._id}
                onClick={() => onProjectSelect(project)}
                onMouseEnter={() => setHoveredId(project._id)}
                onMouseLeave={() => setHoveredId(null)}
                className="w-full px-6 py-4 text-left transition-all duration-200 border-l-2 border-transparent hover:border-cyan-400/50 hover:bg-white/[0.03] group"
              >
                <div className="grid grid-cols-12 gap-4 items-center">
                  {/* Project Title & Description */}
                  <div className="col-span-4 min-w-0">
                    <h4 className="font-display font-medium text-sm text-white group-hover:text-cyan-400 transition-colors truncate">
                      {project.title}
                    </h4>
                    <p className="text-xs text-white/35 truncate mt-1">
                      {project.description?.substring(0, 50)}...
                    </p>
                  </div>

                  {/* Tech Stack */}
                  <div className="col-span-4">
                    <div className="flex flex-wrap gap-1">
                      {project.tags?.slice(0, 2).map((tag: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 text-[10px] bg-white/[0.04] border border-white/[0.1] text-white/50 rounded font-mono"
                        >
                          {tag}
                        </span>
                      ))}
                      {project.tags?.length > 2 && (
                        <span className="px-2 py-0.5 text-[10px] text-white/40 font-mono">
                          +{project.tags.length - 2}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status */}
                  <div className="col-span-2">
                    {project.liveUrl ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 text-xs rounded font-mono">
                        <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
                        Live
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/[0.05] border border-white/[0.1] text-white/50 text-xs rounded font-mono">
                        <span className="w-1.5 h-1.5 bg-white/40 rounded-full" />
                        Source
                      </span>
                    )}
                  </div>

                  {/* View Button */}
                  <div className="col-span-2 flex justify-end">
                    <div className="w-6 h-6 rounded border border-white/20 group-hover:border-cyan-400/60 group-hover:bg-cyan-400/5 flex items-center justify-center transition-all">
                      <span className="text-xs text-white/40 group-hover:text-cyan-400">→</span>
                    </div>
                  </div>
                </div>

                {/* Hover glow */}
                <div
                  className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/0 to-transparent group-hover:via-cyan-400/50 transition-all duration-500"
                  style={{
                    opacity: hoveredId === project._id ? 1 : 0,
                  }}
                />
              </button>
            ));
            })()}
          </div>

          {/* Empty state */}
          {projects.length === 0 && (
            <div className="flex flex-col items-center justify-center h-48 text-white/40">
              <p className="font-mono text-sm">No projects found</p>
            </div>
          )}

          {/* Footer */}
          <div className="sticky bottom-0 bg-white/[0.02] border-t border-white/[0.08] px-6 py-3 text-xs text-white/40 font-mono">
            Showing {projects.length} project{projects.length !== 1 ? 's' : ''} • Click to decrypt
          </div>
        </div>
      </div>
    </div>
  );
}
