"use client";

import { useEffect, useState } from "react";
import { X, MapPin, Calendar, Briefcase, GraduationCap } from "lucide-react";
import Image from "next/image";

interface LinkedInData {
  fullName?: string;
  headline?: string;
  location?: string;
  about?: string;
  profileImage?: string;
  coverImage?: string;
  profileUrl?: string;
  experience?: Array<{
    title: string;
    company: string;
    location?: string;
    startDate?: string;
    endDate?: string;
    isCurrent?: boolean;
    description?: string;
  }>;
  education?: Array<{
    school: string;
    degree?: string;
    fieldOfStudy?: string;
    startDate?: string;
    endDate?: string;
  }>;
  skills?: string[];
}

interface LinkedInTerminalProps {
  isOpen: boolean;
  onClose: () => void;
  linkedInData: LinkedInData;
}

const linkedInScripts = [
  "$ connect /social/linkedin",
  "$ authenticate --profile=shakti-singh",
  "Connection established...",
  "Initializing profile sync...",
  "total 156",
  "-rw-r--r--  1 user user   2.4K Mar 26 10:00 profile.json",
  "-rw-r--r--  1 user user   4.8K Mar 26 10:00 experience.json",
  "drwxr-xr-x  2 user user   4096 Mar 26 10:00 achievements/",
  "$ cat profile.json | decrypt",
  "# PROFILE_DATA_EXTRACTED",
  "Parsing credentials...",
  "Loading: ████████████████████░░░░░░░░░░ 67%",
  "Analyzing: ██████████████████████████░░░░ 87%",
  "$ openssl verify -protocol linkedin_v4",
  "✓ Profile verified",
  "✓ Identity confirmed",
  "✓ Ready to connect",
];

export default function LinkedInTerminal({
  isOpen,
  onClose,
  linkedInData,
}: LinkedInTerminalProps) {
  const [displayedLines, setDisplayedLines] = useState<string[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) {
      setDisplayedLines([]);
      setShowProfile(false);
      setLineIndex(0);
      return;
    }

    if (lineIndex < linkedInScripts.length) {
      const timer = setTimeout(() => {
        setDisplayedLines((prev) => [...prev, linkedInScripts[lineIndex]]);
        setLineIndex((prev) => prev + 1);
      }, 100);

      return () => clearTimeout(timer);
    } else if (lineIndex === linkedInScripts.length) {
      const timer = setTimeout(() => {
        setShowProfile(true);
        setLineIndex((prev) => prev + 1);
      }, 600);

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

      {/* Modal Container - Perfectly Centered */}
      <div style={{
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: isOpen ? 'translate(-50%, -50%) scale(1)' : 'translate(-50%, -50%) scale(0.95)',
        width: '100%',
        maxWidth: '56rem',
        height: '90vh',
        maxHeight: '800px',
        zIndex: 50,
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
        transition: 'all 0.3s duration-300',
        padding: '1rem'
      }}>
        <div className="w-full h-full bg-black/95 border-2 border-cyan-500/50 rounded-lg shadow-2xl shadow-cyan-500/20 overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-cyan-900 to-cyan-800 px-4 py-2 flex items-center justify-between border-b border-cyan-500/30">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
              <span className="text-cyan-400 font-mono text-sm ml-2">
                {!showProfile ? "LINKEDIN_PROFILE_ACCESSOR v3.2" : "LINKEDIN_PROFILE_VIEWER"}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {!showProfile ? (
              // Terminal Animation
              <div className="p-4 font-mono text-sm bg-gradient-to-b from-black to-black/80">
                <div className="space-y-1">
                  {displayedLines.map((line, idx) => (
                    <div
                      key={idx}
                      className="text-cyan-400 animate-pulse-slow"
                      style={{
                        animation: `fadeInTerminal 0.3s ease-out forwards`,
                        animationDelay: `${idx * 0.05}s`,
                      }}
                    >
                      <span className="text-cyan-500 mr-2">▸</span>
                      {line}
                    </div>
                  ))}

                  {/* Cursor */}
                  {lineIndex < linkedInScripts.length && (
                    <div className="text-cyan-400 animate-blink">
                      <span className="text-cyan-500 mr-2">▸</span>
                      <span className="inline-block w-2 h-5 bg-cyan-400 ml-1"></span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              // Profile Content
              <div className="p-6 space-y-6 bg-gradient-to-b from-black to-black/80">
                {/* Profile Header */}
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    {linkedInData.profileImage && (
                      <div className="w-20 h-20 rounded-full border-2 border-cyan-400/30 overflow-hidden flex-shrink-0">
                        <Image 
                          src={linkedInData.profileImage} 
                          alt={linkedInData.fullName || "Profile"} 
                          width={80}
                          height={80}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-cyan-300">{linkedInData.fullName}</h3>
                      <p className="text-cyan-400/80">{linkedInData.headline}</p>
                      {linkedInData.location && (
                        <div className="flex items-center gap-2 text-cyan-400/60 text-sm mt-2">
                          <MapPin className="w-4 h-4" />
                          {linkedInData.location}
                        </div>
                      )}
                    </div>
                  </div>

                  {linkedInData.about && (
                    <div className="border-t border-cyan-500/20 pt-4">
                      <p className="text-cyan-400/70 text-sm leading-relaxed whitespace-pre-line">{linkedInData.about}</p>
                    </div>
                  )}
                </div>

                {/* Experience */}
                {linkedInData.experience && linkedInData.experience.length > 0 && (
                  <div>
                    <h4 className="text-cyan-300 font-bold mb-3 flex items-center gap-2">
                      <Briefcase className="w-4 h-4" />
                      EXPERIENCE
                    </h4>
                    <div className="space-y-3">
                      {linkedInData.experience.map((exp, idx) => (
                        <div key={idx} className="border-l-2 border-cyan-500/30 pl-3">
                          <div className="text-cyan-400 font-semibold text-sm">{exp.title}</div>
                          <div className="text-cyan-400/70 text-xs">{exp.company}</div>
                          <div className="text-cyan-400/50 text-xs flex items-center gap-2 mt-1">
                            <Calendar className="w-3 h-3" />
                            {exp.startDate} - {exp.isCurrent ? "Present" : exp.endDate}
                          </div>
                          {exp.description && (
                            <p className="text-cyan-400/60 text-xs mt-2 whitespace-pre-line">{exp.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {linkedInData.education && linkedInData.education.length > 0 && (
                  <div>
                    <h4 className="text-cyan-300 font-bold mb-3 flex items-center gap-2">
                      <GraduationCap className="w-4 h-4" />
                      EDUCATION
                    </h4>
                    <div className="space-y-3">
                      {linkedInData.education.map((edu, idx) => (
                        <div key={idx} className="border-l-2 border-cyan-500/30 pl-3">
                          <div className="text-cyan-400 font-semibold text-sm">{edu.school}</div>
                          <div className="text-cyan-400/70 text-xs">
                            {edu.degree} {edu.fieldOfStudy && `• ${edu.fieldOfStudy}`}
                          </div>
                          <div className="text-cyan-400/50 text-xs flex items-center gap-2 mt-1">
                            <Calendar className="w-3 h-3" />
                            {edu.startDate} - {edu.endDate}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {linkedInData.skills && linkedInData.skills.length > 0 && (
                  <div>
                    <h4 className="text-cyan-300 font-bold mb-3">SKILLS</h4>
                    <div className="flex flex-wrap gap-2">
                      {linkedInData.skills.map((skill, idx) => (
                        <span 
                          key={idx} 
                          className="px-2 py-1 text-xs bg-cyan-500/10 border border-cyan-500/30 text-cyan-400/70 rounded"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* View Full Profile Link */}
                {linkedInData.profileUrl && (
                  <div className="border-t border-cyan-500/20 pt-4 flex justify-center">
                    <a 
                      href={linkedInData.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-cyan-500 text-black rounded font-mono text-sm font-bold hover:bg-cyan-400 transition-all"
                    >
                      [VIEW_FULL_PROFILE]
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
