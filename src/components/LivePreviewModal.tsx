"use client";

import { useState, useEffect } from "react";
import { X, Loader2, ExternalLink, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LivePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  liveUrl: string;
  projectTitle: string;
}

export function LivePreviewModal({ isOpen, onClose, liveUrl, projectTitle }: LivePreviewModalProps) {
  const [showTerminal, setShowTerminal] = useState(true);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [terminalLines, setTerminalLines] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) {
      setShowTerminal(true);
      setIframeLoaded(false);
      setIframeError(false);
      setTerminalLines([]);
      return;
    }

    // Terminal animation sequence
    const lines = [
      "$ cd portfolio",
      "$ npm run deploy",
      "",
      "[████████████████████] 100%",
      "",
      `⚡ Initializing live preview for: ${projectTitle}`,
      `🔗 Connecting to: ${liveUrl}`,
      "",
      "Decrypting access...",
      "▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
      "",
      "✓ ACCESS GRANTED",
      "✓ Loading preview...",
    ];

    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine <= lines.length) {
        setTerminalLines(lines.slice(0, currentLine));
        currentLine++;
      } else {
        clearInterval(interval);
        // After terminal animation, show iframe
        setTimeout(() => setShowTerminal(false), 500);
      }
    }, 150);

    return () => clearInterval(interval);
  }, [isOpen, projectTitle, liveUrl]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <style>{`
        @keyframes glitch {
          0% { transform: translate(0); }
          20% { transform: translate(-2px, 2px); }
          40% { transform: translate(-2px, -2px); }
          60% { transform: translate(2px, 2px); }
          80% { transform: translate(2px, -2px); }
          100% { transform: translate(0); }
        }
        @keyframes scanlines {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }
        @keyframes flicker {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.95; }
        }
        .hacker-glitch {
          animation: glitch 0.3s ease-in-out infinite;
        }
        .hacker-container {
          background: linear-gradient(135deg, rgba(0,0,0,0.95) 0%, rgba(10,10,20,0.95) 100%);
          box-shadow: 
            0 0 30px rgba(34,197,94,0.15),
            inset 0 0 30px rgba(34,197,94,0.05),
            0 0 60px rgba(34,197,94,0.1);
        }
        .hacker-header {
          border-color: rgb(34,197,94);
          box-shadow: 0 0 20px rgba(34,197,94,0.3), inset 0 0 20px rgba(34,197,94,0.1);
          animation: flicker 3s infinite;
        }
        .scanline {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(34,197,94,0.5), transparent);
          animation: scanlines 8s linear infinite;
          pointer-events: none;
        }
        /* Hide scrollbars */
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
      
      <div className="w-full max-w-6xl h-[90vh] bg-black border-2 border-green-500 rounded-lg flex flex-col overflow-hidden hacker-container">
        {/* Header with Hacker Effects */}
        <div className="border-b-2 border-green-500 px-6 py-4 flex items-center justify-between bg-gradient-to-r from-black via-green-950/10 to-black hacker-header relative overflow-hidden">
          {/* Scanline effect in header */}
          <div className="scanline"></div>
          
          <div className="relative z-10">
            <h3 className="text-lg font-mono font-black text-green-400 tracking-wider">
              █ LIVE_PREVIEW: {projectTitle.toUpperCase()} █
            </h3>
            <div className="flex items-center gap-2 text-xs text-green-400/70 font-mono mt-2">
              <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span>{liveUrl}</span>
              <span className="ml-auto text-yellow-400 flex items-center gap-1">
                <Zap className="h-3 w-3" />
                ⚠️ USE "OPEN IN NEW TAB" FOR LOGIN & NAVIGATION
              </span>
            </div>
          </div>
          
          <Button
            onClick={onClose}
            variant="ghost"
            size="icon"
            className="text-green-400 hover:text-green-300 hover:bg-green-500/30 relative z-10 border border-green-500/50"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden relative">
          {showTerminal ? (
            // Terminal Animation with Hacker Effects
            <div className="p-8 font-mono text-sm text-green-400 overflow-auto h-full bg-gradient-to-b from-black via-black to-black/80 relative no-scrollbar">
              {/* Background scanlines */}
              <div className="absolute inset-0 pointer-events-none opacity-20">
                {Array(50).fill(0).map((_, i) => (
                  <div key={i} className="h-px bg-green-500/30 my-1"></div>
                ))}
              </div>
              
              <div className="relative z-10">
                {terminalLines.map((line, idx) => (
                  <div 
                    key={idx} 
                    className="leading-relaxed text-green-400"
                    style={{
                      textShadow: '0 0 10px rgba(34,197,94,0.8)',
                      animation: `${idx % 2 === 0 ? 'flicker' : ''} 2s infinite`,
                    }}
                  >
                    {line === "" ? <br /> : <span>▶ {line}</span>}
                  </div>
                ))}
                {terminalLines.length > 0 && (
                  <span className="animate-pulse text-green-300" style={{ textShadow: '0 0 15px rgba(34,197,94,1)' }}>█</span>
                )}
              </div>
            </div>
          ) : iframeError ? (
            // Error State - iframe blocked
            <div className="w-full h-full flex flex-col items-center justify-center bg-black p-8 text-center relative">
              <div className="scanline"></div>
              <div className="text-red-500 mb-4 relative z-10">
                <X className="h-16 w-16 mx-auto mb-3 opacity-70" style={{ filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.8))' }} />
              </div>
              <h4 className="text-red-400 font-mono text-xl mb-2 font-black" style={{ textShadow: '0 0 20px rgba(239,68,68,0.8)' }}>
                ⚠️ SYSTEM_ACCESS_DENIED ⚠️
              </h4>
              <p className="text-green-400/80 font-mono text-sm mb-6 max-w-md" style={{ textShadow: '0 0 10px rgba(34,197,94,0.5)' }}>
                &gt; This website blocks embedded preview mode<br/>
                &gt; For login, navigation &amp; full features<br/>
                &gt; &gt; EXECUTE: Open_in_New_Tab.exe
              </p>
              <div className="flex gap-3 relative z-10">
                <Button
                  onClick={() => window.open(liveUrl, '_blank')}
                  className="bg-green-600 hover:bg-green-500 text-black font-black inline-flex items-center gap-2 border-2 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.6)]"
                >
                  <ExternalLink className="h-4 w-4" />
                  [EXECUTE_LAUNCH]
                </Button>
              </div>
            </div>
          ) : (
            // Live Preview IFrame
            <div className="w-full h-full flex flex-col relative bg-white">
              {/* IFrame Container */}
              <div className="flex-1 relative overflow-hidden no-scrollbar">
                <iframe
                  src={liveUrl}
                  title={`Live preview of ${projectTitle}`}
                  className="w-full h-full border-none"
                  sandbox="allow-same-origin allow-scripts allow-popups allow-popups-to-escape-sandbox allow-presentation allow-forms allow-top-navigation"
                  onLoad={() => setIframeLoaded(true)}
                  onError={() => setIframeError(true)}
                />
                {!iframeLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur">
                    <div className="flex flex-col items-center gap-3 relative">
                      <div className="relative">
                        <div className="absolute inset-0 blur-lg bg-green-500/30 animate-pulse"></div>
                        <Loader2 className="h-10 w-10 animate-spin text-green-400 relative" style={{ filter: 'drop-shadow(0 0 15px rgba(34,197,94,1))' }} />
                      </div>
                      <p className="text-green-400 font-mono text-sm font-bold" style={{ textShadow: '0 0 15px rgba(34,197,94,0.8)' }}>
                        ▶ INITIATE_SEQUENCE...
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!showTerminal && !iframeError && (
          <div className="border-t-2 border-green-500 px-6 py-4 bg-gradient-to-r from-black via-green-950/5 to-black flex items-center justify-between relative overflow-hidden">
            <div className="scanline"></div>
            <p className="text-xs text-green-400/80 font-mono font-bold relative z-10" style={{ textShadow: '0 0 10px rgba(34,197,94,0.6)' }}>
              ▶ SYSTEM_STATUS: ACTIVE | FRAME_MODE: EMBEDDED ◀
            </p>
            <div className="flex gap-2 relative z-10">
              <Button
                onClick={() => window.open(liveUrl, '_blank')}
                className="bg-blue-600 hover:bg-blue-500 text-white font-black inline-flex items-center gap-2 border-2 border-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.6)]"
              >
                <ExternalLink className="h-4 w-4" />
                [LAUNCH_FULL_APP]
              </Button>
              <Button
                onClick={onClose}
                className="bg-green-600 hover:bg-green-500 text-black font-black border-2 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.6)]"
              >
                [EXIT_SYSTEM]
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
