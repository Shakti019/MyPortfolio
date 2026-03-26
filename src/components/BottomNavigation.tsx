"use client"

import { useState } from "react"
import Link from "next/link"
import {
  FileText,
  Zap,
  Briefcase,
  GraduationCap,
  Code2,
  Linkedin,
  Mail,
  Lightbulb,
} from "lucide-react"

const navItems = [
  { id: "about", label: "About", icon: FileText },
  { id: "skills", label: "Skills", icon: Zap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "projects", label: "Projects", icon: Code2 },
  { id: "research", label: "Research", icon: Lightbulb },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin },
  { id: "contact", label: "Contact", icon: Mail },
]

export default function BottomNavigation() {
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  return (
    <>
      {/* Moon-shaped icon animation */}
      <style>{`
        @keyframes moveUp {
          from { transform: translateY(0px) scale(1); }
          to { transform: translateY(-12px) scale(1.3); }
        }
        .icon-move-up { animation: moveUp 0.3s ease-out forwards; }
      `}</style>

      {/* Half-Moon Navigation - Right Center Below (Vertical with Better Visibility) */}
      <div className="fixed right-0 top-2/3 -translate-y-1/2 pointer-events-none flex items-center z-[999]">
        <div className="pointer-events-auto pr-4">
          {/* Gradient half-moon background */}
          <div 
            className="relative w-36 h-72 bg-gradient-to-l from-black/90 via-black/70 to-transparent rounded-l-full backdrop-blur-lg border-l border-t border-b border-white/40 flex flex-col items-center justify-center shadow-2xl" 
            style={{ boxShadow: '-15px 0 50px rgba(6, 182, 212, 0.3)' }}
          >
            {/* Navigation items - Vertical Layout */}
            <div className="flex flex-col items-center justify-center gap-5 py-6">
              {navItems.map((item) => {
                const Icon = item.icon
                const isHovered = hoveredId === item.id

                return (
                  <Link
                    key={item.id}
                    href={`#${item.id}`}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="group relative flex flex-col items-center"
                  >
                    {/* Moon-shaped Icon Button with White Hover */}
                    <div
                      className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isHovered ? "icon-move-up" : ""
                      }`}
                      style={{
                        background: isHovered 
                          ? 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), rgba(255,255,255,0.2))'
                          : 'rgba(255, 255, 255, 0.12)',
                        boxShadow: isHovered
                          ? '0 0 30px rgba(255, 255, 255, 0.5), inset -10px -10px 20px rgba(0, 0, 0, 0.4)'
                          : 'inset -8px -8px 16px rgba(0, 0, 0, 0.3)',
                      }}
                    >
                      <Icon
                        className={`w-5 h-5 transition-colors duration-300 ${
                          isHovered ? "text-white" : "text-white/50"
                        }`}
                      />
                    </div>

                    {/* Tooltip label */}
                    {isHovered && (
                      <div className="absolute left-full ml-4 animate-in fade-in zoom-in duration-200">
                        <div className="bg-black/90 border border-white/20 rounded-lg px-3 py-1.5 whitespace-nowrap backdrop-blur-md">
                          <p className="text-xs font-bold text-white">{item.label}</p>
                        </div>
                        {/* Arrow pointing right */}
                        <div className="absolute right-full top-1/2 -translate-y-1/2 w-2 h-2 bg-black/90 border-l border-t border-white/20 rotate-45"></div>
                      </div>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
