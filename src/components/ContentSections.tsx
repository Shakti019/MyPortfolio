"use client"

import { useState } from "react"
import { 
  FileText, 
  Zap, 
  Briefcase, 
  GraduationCap, 
  Code2, 
  Mail, 
  Linkedin,
  X
} from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface ContentSectionsProps {
  about: { title?: string; content?: string } | null
  skills: any[]
  experience: any[]
  education: any[]
  projects: any[]
  contact: { email?: string; phone?: string; linkedin?: string; github?: string } | null
  linkedInProfile: any
}

type ModalType = "about" | "skills" | "experience" | "education" | "projects" | "contact" | null

export default function ContentSections({
  about,
  skills,
  experience,
  education,
  projects,
  contact,
  linkedInProfile
}: ContentSectionsProps) {
  const [activeModal, setActiveModal] = useState<ModalType>(null)

  const sections = [
    {
      id: "about",
      title: "About",
      icon: FileText,
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-500/20",
      data: about?.content
    },
    {
      id: "skills",
      title: "Skills",
      icon: Zap,
      color: "from-yellow-500 to-orange-500",
      bgColor: "bg-yellow-500/20",
      count: skills.length
    },
    {
      id: "experience",
      title: "Experience",
      icon: Briefcase,
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-500/20",
      count: experience.length
    },
    {
      id: "education",
      title: "Education",
      icon: GraduationCap,
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-green-500/20",
      count: education.length
    },
    {
      id: "projects",
      title: "Projects",
      icon: Code2,
      color: "from-red-500 to-rose-500",
      bgColor: "bg-red-500/20",
      count: projects.length
    },
    {
      id: "contact",
      title: "Contact",
      icon: Mail,
      color: "from-indigo-500 to-blue-500",
      bgColor: "bg-indigo-500/20",
      data: contact?.email
    }
  ]

  return (
    <div className="space-y-8">
      {/* SECTION CARDS GRID */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon
          return (
            <button
              key={section.id}
              onClick={() => setActiveModal(section.id as ModalType)}
              className={`group relative overflow-hidden rounded-2xl border border-white/20 ${section.bgColor} backdrop-blur-md p-6 text-left transition-all duration-300 hover:border-white/40 hover:bg-opacity-30 hover:shadow-lg hover:shadow-white/10 hover:scale-105`}
            >
              <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity" />
              
              <div className="relative z-10 flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <p className="text-xs font-bold text-white/60 uppercase tracking-widest">
                    {section.title}
                  </p>
                  <h3 className="text-2xl font-black text-white group-hover:text-cyan-300 transition-colors">
                    {section.count !== undefined ? section.count : (section.data ? "View" : section.title)}
                  </h3>
                </div>
                <div className={`rounded-lg bg-gradient-to-br ${section.color} p-3 text-white shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>

              <div className="absolute bottom-0 right-0 w-20 h-20 bg-gradient-to-tl from-white/5 to-transparent rounded-tl-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          )
        })}
      </div>

      {/* MODAL - GLASSMORPHISM */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setActiveModal(null)}
          />

          {/* Modal Window */}
          <div className="relative z-50 w-full max-w-4xl max-h-[85vh] rounded-3xl border border-white/20 bg-white/10 backdrop-blur-2xl shadow-2xl overflow-hidden flex flex-col">
            {/* Header - Glassmorphism Mac Style */}
            <div className="flex items-center gap-2 bg-gradient-to-r from-white/5 to-white/10 border-b border-white/20 px-6 py-4">
              {/* Mac-style window buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-3 h-3 rounded-full bg-red-500/60 hover:bg-red-500 transition-colors"
                />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <div className="flex-1 text-center">
                <h2 className="text-lg font-bold text-white">
                  {sections.find(s => s.id === activeModal)?.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden scrollbar-hide p-6">
              {activeModal === "about" && (
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-white mb-4">{about?.title || "About Me"}</h3>
                  <p className="text-white/80 leading-relaxed whitespace-pre-wrap text-lg">
                    {about?.content}
                  </p>
                </div>
              )}

              {activeModal === "skills" && (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {skills.map((skill) => (
                      <div
                        key={skill._id}
                        className="flex items-center justify-between rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors"
                      >
                        <div className="space-y-1 flex-1">
                          <p className="font-bold text-white">{skill.name}</p>
                          <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full"
                              style={{ width: `${skill.level}%` }}
                            />
                          </div>
                        </div>
                        <span className="ml-4 font-mono text-sm text-cyan-300 whitespace-nowrap">
                          {skill.level}%
                        </span>
                      </div>
                    ))}
                  </div>
                  {skills.length === 0 && (
                    <p className="text-white/60 text-center py-8">No skills added yet</p>
                  )}
                </div>
              )}

              {activeModal === "experience" && (
                <div className="space-y-4">
                  {experience.map((exp) => (
                    <div
                      key={exp._id}
                      className="rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2 gap-3">
                        <div>
                          <h4 className="font-bold text-lg text-white">{exp.role}</h4>
                          <p className="text-white/70 font-semibold">{exp.company}</p>
                        </div>
                        <Badge className="bg-cyan-500/20 text-cyan-300 whitespace-nowrap">
                          {exp.period}
                        </Badge>
                      </div>
                      <p className="text-white/70 text-sm leading-relaxed">{exp.description}</p>
                    </div>
                  ))}
                  {experience.length === 0 && (
                    <p className="text-white/60 text-center py-8">No experience added yet</p>
                  )}
                </div>
              )}

              {activeModal === "education" && (
                <div className="space-y-4">
                  {education.map((edu) => (
                    <div
                      key={edu._id}
                      className="rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2 gap-3">
                        <div>
                          <h4 className="font-bold text-lg text-white">{edu.school}</h4>
                          <p className="text-white/70 font-semibold">{edu.degree}</p>
                        </div>
                        <Badge className="bg-green-500/20 text-green-300 whitespace-nowrap">
                          {edu.startDate} - {edu.endDate}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {education.length === 0 && (
                    <p className="text-white/60 text-center py-8">No education added yet</p>
                  )}
                </div>
              )}

              {activeModal === "projects" && (
                <div className="space-y-4">
                  {projects.map((project) => (
                    <div
                      key={project._id}
                      className="rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2 gap-3">
                        <div>
                          <h4 className="font-bold text-lg text-white">{project.title}</h4>
                          <p className="text-white/70 text-sm">{project.description}</p>
                        </div>
                      </div>
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-2 text-cyan-400 hover:text-cyan-300 text-sm font-semibold"
                        >
                          → View Project
                        </a>
                      )}
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <p className="text-white/60 text-center py-8">No projects added yet</p>
                  )}
                </div>
              )}

              {activeModal === "contact" && (
                <div className="space-y-6">
                  <div className="space-y-4">
                    {contact?.email && (
                      <div className="rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors">
                        <p className="text-xs text-white/60 uppercase tracking-widest mb-2">Email</p>
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-lg font-bold text-cyan-300 hover:text-cyan-200 break-all"
                        >
                          {contact.email}
                        </a>
                      </div>
                    )}

                    {contact?.phone && (
                      <div className="rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors">
                        <p className="text-xs text-white/60 uppercase tracking-widest mb-2">Phone</p>
                        <a
                          href={`tel:${contact.phone}`}
                          className="text-lg font-bold text-white hover:text-cyan-300"
                        >
                          {contact.phone}
                        </a>
                      </div>
                    )}

                    {(contact?.linkedin || contact?.github) && (
                      <div className="flex gap-3">
                        {contact.linkedin && (
                          <a
                            href={contact.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors text-center"
                          >
                            <Linkedin className="w-6 h-6 mx-auto mb-2 text-blue-400" />
                            <span className="text-sm font-bold text-white">LinkedIn</span>
                          </a>
                        )}
                        {contact.github && (
                          <a
                            href={contact.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 rounded-lg border border-white/20 bg-white/5 p-4 hover:bg-white/10 transition-colors text-center"
                          >
                            <Code2 className="w-6 h-6 mx-auto mb-2 text-white" />
                            <span className="text-sm font-bold text-white">GitHub</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
