"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Calendar, Briefcase, GraduationCap } from "lucide-react";
import LinkedInTerminal from "@/components/LinkedInTerminal";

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

interface LinkedInSectionProps {
  data: LinkedInData | null;
}

export function LinkedInSection({ data }: LinkedInSectionProps) {
  const [terminalOpen, setTerminalOpen] = useState(false);

  if (!data) {
    return null;
  }

  return (
    <>
      <section id="linkedin" className="py-12 md:py-24 lg:py-32 w-full">
        <div className="container mx-auto px-4 max-w-[58rem]">
          {/* Profile Card */}
          <div className="bg-gradient-to-b from-white/[0.02] to-white/[0.01] border border-white/[0.08] rounded-lg overflow-hidden mb-8 backdrop-blur-xl">
            {/* Cover Image Placeholder or Actual */}
            <div className="h-32 md:h-48 bg-gradient-to-br from-cyan-500/5 via-white/[0.03] to-white/[0.01] relative border-b border-white/[0.08]">
               {data.coverImage && (
                  <Image 
                    src={data.coverImage} 
                    alt="Cover" 
                    fill 
                    className="object-cover opacity-40"
                  />
               )}
            </div>
            
            <div className="px-6 pb-8 relative">
              {/* Profile Image */}
              <div className="relative -mt-16 md:-mt-20 mb-6 inline-block">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-2 border-cyan-400/30 bg-gradient-to-br from-cyan-400/10 to-white/[0.05] overflow-hidden relative shadow-xl">
                  {data.profileImage ? (
                    <Image 
                      src={data.profileImage} 
                      alt={data.fullName || "Profile"} 
                      fill 
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cyan-400/20 to-white/[0.05] text-white/60">
                      <span className="text-4xl font-bold">{data.fullName?.charAt(0) || "U"}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl md:text-3xl font-display font-black text-white">{data.fullName}</h3>
                    <p className="text-lg text-cyan-400/80 font-semibold mt-1">{data.headline}</p>
                  </div>
                  {data.profileUrl && (
                    <button 
                      onClick={() => setTerminalOpen(true)}
                      className="inline-flex items-center justify-center rounded-lg text-sm font-mono font-semibold h-10 px-5 bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 hover:bg-cyan-500/30 hover:border-cyan-400/80 transition-all duration-200 whitespace-nowrap cursor-pointer"
                    >
                      → VIEW PROFILE
                    </button>
                  )}
                </div>

                {data.location && (
                  <div className="flex items-center text-white/60 text-sm font-mono pt-2">
                    <MapPin className="w-4 h-4 mr-2 text-cyan-400/70" />
                    {data.location}
                  </div>
                )}

                {data.about && (
                  <div className="pt-4 border-t border-white/[0.08]">
                    <p className="text-white/70 whitespace-pre-line text-sm md:text-base leading-relaxed font-light">{data.about}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Experience Section */}
          {data.experience && data.experience.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <Briefcase className="w-5 h-5 text-cyan-400/70" />
                <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Experience</h3>
              </div>
              <div className="space-y-6 pl-4 border-l border-white/[0.08]">
                {data.experience.map((exp, idx) => (
                  <div key={idx} className="group">
                    <div className="relative pl-6 -ml-[25px]">
                      <div className="absolute left-0 top-1 w-5 h-5 rounded-full bg-cyan-400/20 border border-cyan-400/50 group-hover:bg-cyan-400/40 transition-colors" />
                      
                      <h4 className="font-display font-bold text-white">{exp.title}</h4>
                      <p className="text-cyan-400/70 font-mono text-sm mt-1">{exp.company}</p>
                      <p className="text-xs text-white/45 font-mono flex items-center gap-2 mt-2">
                        <Calendar className="w-3 h-3" />
                        {exp.startDate} - {exp.isCurrent ? "Present" : exp.endDate}
                        {exp.location && <span className="text-white/30">•</span>}
                        {exp.location && <span>{exp.location}</span>}
                      </p>
                      {exp.description && (
                        <p className="text-sm text-white/50 mt-3 whitespace-pre-line leading-relaxed">{exp.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education Section */}
          {data.education && data.education.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <GraduationCap className="w-5 h-5 text-cyan-400/70" />
                <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide">Education</h3>
              </div>
              <div className="space-y-6 pl-4 border-l border-white/[0.08]">
                {data.education.map((edu, idx) => (
                  <div key={idx} className="group">
                    <div className="relative pl-6 -ml-[25px]">
                      <div className="absolute left-0 top-1 w-5 h-5 rounded-full bg-cyan-400/20 border border-cyan-400/50 group-hover:bg-cyan-400/40 transition-colors" />
                      
                      <h4 className="font-display font-bold text-white">{edu.school}</h4>
                      <p className="text-cyan-400/70 font-mono text-sm mt-1">
                        {edu.degree} {edu.fieldOfStudy && <span>• {edu.fieldOfStudy}</span>}
                      </p>
                      <p className="text-xs text-white/45 font-mono flex items-center gap-2 mt-2">
                        <Calendar className="w-3 h-3" />
                        {edu.startDate} - {edu.endDate}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills Section */}
          {data.skills && data.skills.length > 0 && (
              <div>
                  <h3 className="text-xl font-display font-bold text-white uppercase tracking-wide mb-6">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                      {data.skills.map((skill, idx) => (
                          <span 
                            key={idx} 
                            className="px-3 py-1.5 bg-white/[0.04] border border-white/[0.08] text-white/70 hover:text-white/90 hover:border-cyan-400/30 hover:bg-cyan-400/5 rounded-full text-xs font-mono font-semibold transition-all duration-200"
                          >
                              {skill}
                          </span>
                      ))}
                  </div>
              </div>
          )}
        </div>
      </section>

      {/* LinkedIn Profile Terminal Modal */}
      <LinkedInTerminal
        isOpen={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        linkedInData={data}
      />
    </>
  );
}
