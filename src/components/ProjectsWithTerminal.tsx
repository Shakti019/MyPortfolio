"use client";

import { useState } from "react";
import HackerTerminal from "./HackerTerminal";
import Link from "next/link";

interface ProjectsWithTerminalProps {
  projects: any[];
}

export default function ProjectsWithTerminal({
  projects,
}: ProjectsWithTerminalProps) {
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const handleProjectClick = (project: any) => {
    setSelectedProject(project);
    setTerminalOpen(true);
  };

  const handleClose = () => {
    setTerminalOpen(false);
    setTimeout(() => setSelectedProject(null), 300);
  };

  return (
    <>
      {/* Projects Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <button
            key={project._id}
            onClick={() => handleProjectClick(project)}
            className="group relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-left shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer"
          >
            {/* Hover Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-purple-500/0 group-hover:from-cyan-500/10 group-hover:to-purple-500/10 transition-all duration-300"></div>

            <div className="relative z-10 space-y-3">
              {/* Project Title */}
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-cyan-400 group-hover:to-purple-400 transition-all">
                {project.title}
              </h3>

              {/* Project Description */}
              <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                {project.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 pt-2">
                {project.tags?.slice(0, 3).map((tag: string, idx: number) => (
                  <span
                    key={idx}
                    className="px-2 py-1 text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Click Indicator */}
              <div className="text-xs text-cyan-500 font-mono pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                $ CLICK_TO_DECRYPT
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Hacker Terminal */}
      <HackerTerminal
        isOpen={terminalOpen}
        onClose={handleClose}
        projectTitle={selectedProject?.title || ""}
        projectDescription={selectedProject?.description || ""}
        projectId={selectedProject?._id || ""}
      />
    </>
  );
}
