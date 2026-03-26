'use client';

import { useState, useEffect } from 'react';
import HackerTerminal from './HackerTerminal';
import ProjectsModal from './ProjectsModal';

interface ProjectsShowcaseProps {
  projects: any[];
}

export default function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    console.log('✧ ProjectsShowcase mounted');
    console.log('✧ Projects received:', projects);
    console.log('✧ Projects length:', projects?.length || 0);
  }, [projects]);

  if (!mounted) return null;

  // Use sample projects if none exist (for testing)
  const displayProjects = projects && projects.length > 0 ? projects : [
    {
      _id: 'sample-1',
      title: 'Portfolio Website',
      description: 'Modern portfolio built with Next.js 16, React 19, TypeScript, Tailwind CSS, and MongoDB',
      tags: ['Next.js', 'React', 'TypeScript', 'MongoDB']
    },
    {
      _id: 'sample-2',
      title: 'E-Commerce Platform',
      description: 'Full-stack e-commerce solution with payment integration and admin dashboard',
      tags: ['Node.js', 'Express', 'React', 'MongoDB']
    },
    {
      _id: 'sample-3',
      title: 'AI Chat Application',
      description: 'Real-time chat application powered by OpenAI API with streaming responses',
      tags: ['Next.js', 'OpenAI', 'WebSocket', 'PostgreSQL']
    }
  ];

  if (!displayProjects || displayProjects.length === 0) {
    return (
      <div className="p-6 border border-white/[0.085] bg-white/[0.02] rounded">
        <p className="text-white/50 text-sm font-mono text-center">
          ✧ Loading projects... Check console if this persists.
        </p>
      </div>
    );
  }

  // Sort projects with custom priority:
  // 1. Projects with liveUrl first
  // 2. SchloarGraph-Search-Engine as 2nd position if exists
  // 3. Then other projects
  const sortedProjects = (() => {
    const withLive = displayProjects.filter(p => p.liveUrl);
    const withoutLive = displayProjects.filter(p => !p.liveUrl);
    
    // Find SchloarGraph
    const searchIndex = withLive.findIndex(p => p.title?.toLowerCase().includes('schloar'));
    const schloarProject = searchIndex !== -1 ? withLive.splice(searchIndex, 1)[0] : null;
    
    // Reorder: [first with live or any], [schloar], [rest]
    if (schloarProject && withLive.length > 0) {
      return [withLive[0], schloarProject, ...withLive.slice(1), ...withoutLive];
    } else if (schloarProject) {
      return [schloarProject, ...withLive, ...withoutLive];
    } else {
      return [...withLive, ...withoutLive];
    }
  })();

  // Show only top 3 projects initially
  const topProjects = sortedProjects.slice(0, 3);

  const handleProjectClick = (project: any) => {
    console.log('✧ Project clicked:', project?.title);
    setSelectedProject(project);
    setTerminalOpen(true);
    setModalOpen(false);
  };

  const handleClose = () => {
    setTerminalOpen(false);
    setTimeout(() => setSelectedProject(null), 300);
  };

  return (
    <>
      {/* Top Projects Cards */}
      <div className="space-y-4">
        {/* Debug Info */}
        <div className="text-xs text-white/30 font-mono mb-4">
          Showing {topProjects.length} of {displayProjects.length} projects
        </div>

        {/* Projects Grid */}
        <div className="grid gap-5">
          {topProjects.map((project, idx) => (
            <button
              key={project._id || idx}
              onClick={() => handleProjectClick(project)}
              className="group relative overflow-hidden border border-white/[0.085] bg-white/[0.02] hover:bg-white/[0.045] rounded p-4 text-left transition-all duration-300 hover:border-white/20"
              style={{ 
                transitionDelay: `${idx * 80}ms`,
                opacity: 1,
                transform: 'none'
              }}
            >
              <div className="flex items-start justify-between gap-4">
                {/* Left Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-sm text-white group-hover:text-cyan-400 transition-colors mb-2 truncate">
                    {project.title || 'Untitled Project'}
                  </h3>
                  <p className="text-xs text-white/45 line-clamp-2 mb-3">
                    {project.description || 'No description provided'}
                  </p>
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {project.tags && Array.isArray(project.tags) && project.tags.slice(0, 2).map((tag: string, tidx: number) => (
                      <span
                        key={tidx}
                        className="px-2 py-0.5 text-[10px] border border-white/[0.1] text-white/60 rounded font-mono whitespace-nowrap"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Arrow + Live Badge */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {project.liveUrl && (
                    <span className="px-2 py-0.5 text-[9px] bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 rounded font-semibold tracking-wider uppercase whitespace-nowrap">
                      Live
                    </span>
                  )}
                  <div className="flex items-center justify-center w-8 h-8 rounded border border-white/[0.1] group-hover:border-cyan-400/50 group-hover:bg-cyan-400/5 transition-all">
                    <span className="text-xs text-white/40 group-hover:text-cyan-400 transition-colors">→</span>
                  </div>
                </div>
              </div>

              {/* Hover glow line */}
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/0 to-transparent group-hover:via-cyan-400/50 transition-all duration-500" />
            </button>
          ))}
        </div>

        {/* See More Button */}
        {displayProjects.length > 3 && (
          <button
            onClick={() => {
              console.log('✧ Opening projects modal with', displayProjects.length, 'projects');
              setModalOpen(true);
            }}
            className="w-full mt-6 py-3 px-4 border border-white/[0.1] text-white/70 hover:text-white hover:border-white/30 font-mono text-sm tracking-widest uppercase transition-all duration-300 hover:bg-white/[0.03]"
            style={{ opacity: 1, transform: 'none' }}
          >
            ↓ SEE ALL {displayProjects.length} PROJECTS
          </button>
        )}
      </div>

      {/* Projects Modal */}
      <ProjectsModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        projects={displayProjects}
        onProjectSelect={handleProjectClick}
      />

      {/* Hacker Terminal */}
      <HackerTerminal
        isOpen={terminalOpen}
        onClose={handleClose}
        projectTitle={selectedProject?.title || ''}
        projectDescription={selectedProject?.description || ''}
        projectId={selectedProject?._id || ''}
      />
    </>
  );
}
