"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

interface HackerTerminalProps {
  isOpen: boolean;
  onClose: () => void;
  projectTitle: string;
  projectDescription: string;
  projectId: string;
}

const hackerScripts = [
  "$ cd /projects/",
  "$ ls -la",
  "total 42",
  "-rw-r--r--  1 dev dev   512 Mar 25 12:00 index.js",
  "-rw-r--r--  1 dev dev   1.2K Mar 25 12:00 package.json",
  "drwxr-xr-x  3 dev dev   4096 Mar 25 12:00 src/",
  "$ cat project.md",
  "# INITIALIZING PROJECT PROTOCOL...",
  "Processing: █████████████░░░░░░░░░░░░░░░░░░ 45%",
  "Decrypting: ████████████████████████████░░░░ 86%",
  "$ npm run build",
  "> Building project environment...",
  "✓ Dependencies resolved",
  "✓ Compilation complete",
  "✓ Ready for deployment",
];

export default function HackerTerminal({
  isOpen,
  onClose,
  projectTitle,
  projectDescription,
  projectId,
}: HackerTerminalProps) {
  const router = useRouter();
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [showProject, setShowProject] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);

  const handleExecute = () => {
    onClose();
    // Redirect to project detail page
    router.push(`/projects/${projectId}`);
  };

  useEffect(() => {
    if (!isOpen) {
      setDisplayedLines([]);
      setShowProject(false);
      setLineIndex(0);
      return;
    }

    if (lineIndex < hackerScripts.length) {
      const timer = setTimeout(() => {
        setDisplayedLines((prev) => [...prev, hackerScripts[lineIndex]]);
        setLineIndex((prev) => prev + 1);
      }, 150);

      return () => clearTimeout(timer);
    } else if (lineIndex === hackerScripts.length) {
      const timer = setTimeout(() => {
        setShowProject(true);
        setLineIndex((prev) => prev + 1);
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [isOpen, lineIndex]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 }}>
      {/* Blur Background */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-md"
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
      >
      </div>

      {/* Terminal Container - Perfectly Centered */}
      <div style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: isOpen ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.95)',
        width: '100%',
        maxWidth: '56rem',
        height: '600px',
        zIndex: 50,
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
        transition: 'all 0.3s duration-300',
        padding: '1rem'
      }}>
        <div className="w-full h-full bg-black/95 border-2 border-green-500/50 rounded-lg shadow-2xl shadow-green-500/20 overflow-hidden flex flex-col">
          {/* Terminal Header */}
          <div className="bg-gradient-to-r from-green-900 to-green-800 px-4 py-2 flex items-center justify-between border-b border-green-500/30">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-green-400 font-mono text-sm ml-2">
                PROTOCOL_ACCESS_TERMINAL v2.1
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-green-400 hover:text-green-300 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Terminal Content */}
          <div className="flex-1 overflow-y-auto p-4 font-mono text-sm bg-gradient-to-b from-black to-black/80">
            <div className="space-y-1">
              {displayedLines.map((line, idx) => (
                <div
                  key={idx}
                  className="text-green-400 animate-pulse-slow"
                  style={{
                    animation: `fadeInTerminal 0.3s ease-out forwards`,
                    animationDelay: `${idx * 0.05}s`,
                  }}
                >
                  <span className="text-green-500 mr-2">▸</span>
                  {line}
                </div>
              ))}

              {/* Cursor */}
              {!showProject && lineIndex < hackerScripts.length && (
                <div className="text-green-400 animate-blink">
                  <span className="text-green-500 mr-2">▸</span>
                  <span className="inline-block w-2 h-5 bg-green-400 ml-1"></span>
                </div>
              )}

              {/* Project Info - Revealed after hacking sequence */}
              {showProject && (
                <div className="mt-8 space-y-4 animate-fade-in-up">
                  <div className="text-green-300 font-bold text-lg border-b border-green-500/30 pb-2">
                    ✓ PROJECT_ENCRYPTED_DATA_DECRYPTED
                  </div>

                  <div className="space-y-2">
                    <div className="text-green-400">
                      <span className="text-yellow-400">PROJECT_NAME:</span>{" "}
                      {projectTitle}
                    </div>
                    <div className="text-green-400 text-xs leading-relaxed">
                      <span className="text-yellow-400">DESCRIPTION:</span>
                      <br />
                      {projectDescription}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-green-500/30 mt-6">
                    <button
                      onClick={onClose}
                      className="px-4 py-2 bg-green-500/20 border border-green-400 text-green-400 rounded hover:bg-green-500/40 hover:shadow-lg hover:shadow-green-500/20 transition-all font-mono text-sm"
                    >
                      [CLOSE_TERMINAL]
                    </button>
                    <button
                      onClick={handleExecute}
                      className="px-4 py-2 bg-green-500 border border-green-400 text-black rounded hover:bg-green-400 hover:shadow-lg hover:shadow-green-500/30 transition-all font-mono text-sm font-bold"
                    >
                      [EXECUTE_PROJECT]
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
