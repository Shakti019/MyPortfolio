'use client';

import Image from "next/image";
import Link from "next/link";
import HeroImage from "@/components/HeroImage";
import HeroName3D from "@/components/HeroName3D";
import ProjectsShowcase from "@/components/ProjectsShowcase";
import ParallaxShowcase from "@/components/ParallaxShowcase";
import BottomNavigation from "@/components/BottomNavigation";import ContactTerminal from "@/components/ContactTerminal";import CVViewer from "@/components/CVViewer";import { getPageContent, getSkills, getExperience, getEducation, getCVs, getResearch, getAchievements } from '@/app/actions/portfolio';
import { getLinkedInProfile } from '@/app/actions/linkedin';
import { getProjects } from '@/app/actions/projects';
import { LinkedInSection } from "@/components/LinkedInSection";
import LinkedInTerminal from "@/components/LinkedInTerminal";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";
import { useEffect, useState } from 'react';

export default function Home() {
  const [data, setData] = useState<any>({
    content: { hero: null, about: null, contact: null },
    projects: [],
    skills: [],
    experience: [],
    education: [],
    cvs: [],
    research: [],
    achievements: [],
    linkedInProfile: null
  });
  const [loading, setLoading] = useState(true);
  const [contactTerminalOpen, setContactTerminalOpen] = useState(false);
  const [linkedInTerminalOpen, setLinkedInTerminalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch core content first (Critical for initial render)
        const [content, projects, skills, experience, education, linkedInProfile, cvs] = await Promise.all([
          getPageContent(),
          getProjects(),
          getSkills(),
          getExperience(),
          getEducation(),
          getLinkedInProfile(),
          getCVs()
        ]);

        // 2. Set core data and stop loading immediately
        setData((prev: any) => ({ 
          ...prev, 
          content, 
          projects, 
          skills, 
          experience, 
          education, 
          linkedInProfile, 
          cvs 
        }));
        setLoading(false);

        // 3. Fetch Research data separately (Non-blocking)
        try {
          const research = await getResearch();
          setData((prev: any) => ({ ...prev, research }));
        } catch (err) {
          console.error('Error fetching research silently:', err);
        }

        // 4. Fetch Achievements data separately (Non-blocking)
        try {
          const achievementsData = await getAchievements();
          console.log("Achievements fetched:", achievementsData);
          setData((prev: any) => ({ ...prev, achievements: achievementsData || [] }));
        } catch (err) {
          console.error('Error fetching achievements silently:', err);
        }

      } catch (error) {
        console.error('Error fetching core data:', error);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const { content, projects, skills, experience, education, linkedInProfile, cvs, research, achievements } = data;
  const { hero, about, contact } = content;

  // Merge main portfolio data into LinkedIn profile if LinkedIn-specific data is missing
  const mergedLinkedInData = linkedInProfile ? {
    ...linkedInProfile,
    experience: linkedInProfile.experience?.length ? linkedInProfile.experience : experience?.map((e: any) => ({
      title: e.position,
      company: e.company,
      location: e.location,
      startDate: e.startDate,
      endDate: e.endDate,
      isCurrent: e.endDate === 'Present' || !e.endDate,
      description: e.description
    })) || [],
    education: linkedInProfile.education?.length ? linkedInProfile.education : education?.map((e: any) => ({
      school: e.school,
      degree: e.degree,
      fieldOfStudy: e.fieldOfStudy || e.description, // Fallback if fieldOfStudy missing
      startDate: e.startDate,
      endDate: e.endDate
    })) || [],
    skills: linkedInProfile.skills?.length ? linkedInProfile.skills : skills?.map((s: any) => s.name) || []
  } : null;

  const skillIcons: { [key: string]: { icon: string; color: string; bgColor: string } } = {
    'React': { icon: '⚛️', color: '#61dafb', bgColor: 'bg-cyan-900/30' },
    'Vue.js': { icon: '💚', color: '#4fc08d', bgColor: 'bg-green-900/30' },
    'Next.js': { icon: '⬛', color: '#ffffff', bgColor: 'bg-gray-900/50' },
    'TypeScript': { icon: 'TS', color: '#3178c6', bgColor: 'bg-blue-900/30' },
    'JavaScript (ES6+)': { icon: 'JS', color: '#f7df1e', bgColor: 'bg-yellow-900/30' },
    'HTML5': { icon: '🔺', color: '#e34c26', bgColor: 'bg-red-900/30' },
    'CSS3': { icon: '🔶', color: '#563d7c', bgColor: 'bg-blue-900/30' },
    'Tailwind CSS': { icon: '🌊', color: '#06b6d4', bgColor: 'bg-cyan-900/30' },
    'Bootstrap': { icon: '📦', color: '#7952b3', bgColor: 'bg-purple-900/30' },
    'Material-UI': { icon: 'MUI', color: '#007fff', bgColor: 'bg-blue-900/30' },
    'Remix': { icon: 'R', color: '#121212', bgColor: 'bg-gray-900/50' },
    'GSAP': { icon: '✨', color: '#88ce02', bgColor: 'bg-green-900/30' },
    'Three.js': { icon: '3D', color: '#000000', bgColor: 'bg-gray-900/50' },
    'Redux': { icon: '◈', color: '#764abc', bgColor: 'bg-purple-900/30' },
    'Axios': { icon: 'A', color: '#5c2d91', bgColor: 'bg-purple-900/30' },
    'Fetch API': { icon: '🔗', color: '#f1de4f', bgColor: 'bg-yellow-900/30' },
    'GraphQL Client': { icon: '◆', color: '#e10098', bgColor: 'bg-pink-900/30' },
    'Apollo Client': { icon: '◆', color: '#311c87', bgColor: 'bg-indigo-900/30' },
    'Vite': { icon: '⚡', color: '#646cff', bgColor: 'bg-blue-900/30' },
    'Webpack': { icon: 'W', color: '#8dd6f7', bgColor: 'bg-cyan-900/30' },
    'PWA': { icon: '📲', color: '#5a67d8', bgColor: 'bg-indigo-900/30' },
    'Service Workers': { icon: '⚙️', color: '#ffb900', bgColor: 'bg-yellow-900/30' },
    'Web Storage API': { icon: '💾', color: '#f59e0b', bgColor: 'bg-amber-900/30' },
    'Node.js': { icon: '⬢', color: '#68a063', bgColor: 'bg-green-900/30' },
    'Express.js': { icon: 'Ex', color: '#000000', bgColor: 'bg-gray-900/50' },
    'Nest.js': { icon: 'N', color: '#ea2845', bgColor: 'bg-red-900/30' },
    'Fastify': { icon: 'F', color: '#000000', bgColor: 'bg-gray-900/50' },
    'Flask': { icon: 'F', color: '#000000', bgColor: 'bg-gray-900/50' },
    'Django': { icon: '🟢', color: '#092e20', bgColor: 'bg-green-900/30' },
    'FastAPI': { icon: '⚡', color: '#009688', bgColor: 'bg-teal-900/30' },
    'Java': { icon: '☕', color: '#007396', bgColor: 'bg-blue-900/30' },
    'Spring Boot': { icon: 'S', color: '#77dd00', bgColor: 'bg-green-900/30' },
    'Python': { icon: '🐍', color: '#3776ab', bgColor: 'bg-blue-900/30' },
    'GraphQL': { icon: '◆', color: '#e10098', bgColor: 'bg-pink-900/30' },
    'REST API': { icon: 'API', color: '#009900', bgColor: 'bg-green-900/30' },
    'gRPC': { icon: 'g', color: '#244c5a', bgColor: 'bg-teal-900/30' },
    'WebSocket': { icon: '🔌', color: '#00a82d', bgColor: 'bg-green-900/30' },
    'Socket.io': { icon: '◯', color: '#010101', bgColor: 'bg-gray-900/50' },
    'API Development': { icon: '🔌', color: '#ff6b6b', bgColor: 'bg-red-900/30' },
    'Microservices': { icon: '🔗', color: '#ff9999', bgColor: 'bg-red-900/30' },
    'Message Queues': { icon: '📬', color: '#f59e0b', bgColor: 'bg-amber-900/30' },
    'Caching': { icon: '⚡', color: '#ef4444', bgColor: 'bg-red-900/30' },
    'Machine Learning': { icon: '🧠', color: '#fbbf24', bgColor: 'bg-amber-900/30' },
    'Deep Learning': { icon: '🧠', color: '#f97316', bgColor: 'bg-orange-900/30' },
    'TensorFlow': { icon: 'TF', color: '#ff6f00', bgColor: 'bg-orange-900/30' },
    'PyTorch': { icon: 'PT', color: '#ee4c2c', bgColor: 'bg-red-900/30' },
    'Scikit-learn': { icon: 'SK', color: '#f7931e', bgColor: 'bg-orange-900/30' },
    'Natural Language Processing': { icon: '📝', color: '#3b82f6', bgColor: 'bg-blue-900/30' },
    'Computer Vision': { icon: '👁️', color: '#8b5cf6', bgColor: 'bg-purple-900/30' },
    'Data Analysis': { icon: '📊', color: '#06b6d4', bgColor: 'bg-cyan-900/30' },
    'Hugging Face': { icon: '🤗', color: '#fbbf24', bgColor: 'bg-amber-900/30' },
    'LangChain': { icon: '🔗', color: '#0ea5e9', bgColor: 'bg-sky-900/30' },
    'OpenAI': { icon: '🤖', color: '#00d084', bgColor: 'bg-green-900/30' },
    'Model Training': { icon: '🧠', color: '#ec4899', bgColor: 'bg-pink-900/30' },
    'Docker': { icon: '🐳', color: '#2496ed', bgColor: 'bg-blue-900/30' },
    'Kubernetes': { icon: 'K8s', color: '#326ce5', bgColor: 'bg-blue-900/30' },
    'CI/CD': { icon: '🔄', color: '#00a884', bgColor: 'bg-green-900/30' },
    'Git': { icon: '🐙', color: '#f1502f', bgColor: 'bg-red-900/30' },
    'GitHub Actions': { icon: '⚡', color: '#2088ff', bgColor: 'bg-blue-900/30' },
    'AWS': { icon: '☁️', color: '#ff9900', bgColor: 'bg-orange-900/30' },
    'Google Cloud': { icon: '☁️', color: '#4285f4', bgColor: 'bg-blue-900/30' },
    'Firebase': { icon: '🔥', color: '#ffa726', bgColor: 'bg-orange-900/30' },
    'Vercel': { icon: '▲', color: '#000000', bgColor: 'bg-gray-900/50' },
    'Linux': { icon: '🐧', color: '#fcc624', bgColor: 'bg-yellow-900/30' },
    'VS Code': { icon: '💙', color: '#007acc', bgColor: 'bg-blue-900/30' },
    'Figma': { icon: '◟', color: '#a259ff', bgColor: 'bg-purple-900/30' }
  };

  const getSkillIcon = (skillName: string): { icon: string; color: string; bgColor: string } => {
    return skillIcons[skillName] || { icon: '🔧', color: '#ffffff', bgColor: 'bg-gray-900/30' };
  };

  const defaultAIMLSkills = [
    { _id: 'aiml-1', name: 'Machine Learning', category: 'AI & ML' },
    { _id: 'aiml-2', name: 'Deep Learning', category: 'AI & ML' },
    { _id: 'aiml-3', name: 'TensorFlow', category: 'AI & ML' },
    { _id: 'aiml-4', name: 'PyTorch', category: 'AI & ML' },
    { _id: 'aiml-5', name: 'Scikit-learn', category: 'AI & ML' },
    { _id: 'aiml-6', name: 'Natural Language Processing', category: 'AI & ML' },
    { _id: 'aiml-7', name: 'Computer Vision', category: 'AI & ML' },
    { _id: 'aiml-8', name: 'Data Analysis', category: 'AI & ML' },
    { _id: 'aiml-9', name: 'Hugging Face', category: 'AI & ML' },
    { _id: 'aiml-10', name: 'LangChain', category: 'AI & ML' },
    { _id: 'aiml-11', name: 'OpenAI', category: 'AI & ML' },
    { _id: 'aiml-12', name: 'Model Training', category: 'AI & ML' }
  ];

  const defaultToolsSkills = [
    { _id: 'tools-1', name: 'Docker', category: 'DevOps' },
    { _id: 'tools-2', name: 'Kubernetes', category: 'DevOps' },
    { _id: 'tools-3', name: 'CI/CD', category: 'DevOps' },
    { _id: 'tools-4', name: 'Git', category: 'DevOps' },
    { _id: 'tools-5', name: 'GitHub Actions', category: 'DevOps' },
    { _id: 'tools-6', name: 'AWS', category: 'DevOps' },
    { _id: 'tools-7', name: 'Google Cloud', category: 'DevOps' },
    { _id: 'tools-8', name: 'Firebase', category: 'DevOps' },
    { _id: 'tools-9', name: 'Vercel', category: 'DevOps' },
    { _id: 'tools-10', name: 'Linux', category: 'DevOps' },
    { _id: 'tools-11', name: 'VS Code', category: 'DevOps' },
    { _id: 'tools-12', name: 'Figma', category: 'DevOps' }
  ];

  /* ─────────────────────────────────────────
     EFFECT: Cursor & Scroll Reveal
  ───────────────────────────────────────── */
  useEffect(() => {
    // 1. Cursor Logic (Runs once)
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;

    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dot) {
        dot.style.left = `${mx}px`;
        dot.style.top = `${my}px`;
      }
    };

    let rAFId: number;
    const loop = () => {
      rx += (mx - rx) * 0.11;
      ry += (my - ry) * 0.11;
      if (ring) {
        ring.style.left = `${rx}px`;
        ring.style.top = `${ry}px`;
      }
      rAFId = requestAnimationFrame(loop);
    };
    loop();
    window.addEventListener("mousemove", onMouseMove);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rAFId);
    };
  }, []);

  useEffect(() => {
    // 2. Observer Logic (Runs when content changes)
    const ring = document.getElementById('cursor-ring');

    // Intersection Observer
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !entry.target.hasAttribute("data-hydrated")) {
          entry.target.classList.add("sr-visible");
          entry.target.setAttribute("data-hydrated", "true");
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    const initDOMInteractions = () => {
      // Observer
      document.querySelectorAll(".sr").forEach((el) => io.observe(el));
      document.querySelectorAll(".section-stripe").forEach((el) => io.observe(el));

      // Hover
      document.querySelectorAll("a, button, .skill-card, .edu-card, .btn-chalk, .timeline-item").forEach((el) => {
        // Remove old listeners ideally, but they are anonymous functions.
        // In a SPA, elements are re-created on navigate, so old listeners are garbage collected with the elements.
        el.addEventListener("mouseenter", () => ring?.classList.add("hovered"));
        el.addEventListener("mouseleave", () => ring?.classList.remove("hovered"));
      });
    };

    // Delay slightly to ensure DOM is ready after React render
    const timer = setTimeout(initDOMInteractions, 300);

    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [loading, data]);

  return (
    <>
      {/* ─────────────────────────────────────────
          GLOBAL STYLES
      ───────────────────────────────────────── */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=Unbounded:wght@300;400;700;900&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

        :root {
          --ink: #080808;
          --chalk: #f0ede8;
          --chalk-mid: rgba(240,237,232,0.5);
          --chalk-ghost: rgba(240,237,232,0.055);
          --rule: rgba(240,237,232,0.07);
        }

        html { scroll-behavior: smooth; }
        body {
          background: var(--ink);
          color: var(--chalk);
          font-family: 'DM Sans', sans-serif;
          overflow-x: hidden;
          cursor: none;
        }

        /* ── CUSTOM CURSOR ── */
        #cursor-dot {
          position: fixed; top: 0; left: 0;
          width: 5px; height: 5px;
          background: var(--chalk); border-radius: 50%;
          pointer-events: none; z-index: 99999;
          transform: translate(-50%,-50%);
        }
        #cursor-ring {
          position: fixed; top: 0; left: 0;
          width: 34px; height: 34px;
          border: 1px solid rgba(240,237,232,0.35); border-radius: 50%;
          pointer-events: none; z-index: 99998;
          transform: translate(-50%,-50%);
          transition: width 0.3s ease, height 0.3s ease, border-color 0.3s ease, opacity 0.3s ease;
        }
        #cursor-ring.hovered {
          width: 56px; height: 56px;
          border-color: rgba(240,237,232,0.55);
        }

        /* ── GRAIN ── */
        body::before {
          content: '';
          position: fixed; inset: 0; z-index: 9997;
          pointer-events: none;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          opacity: 0.038; mix-blend-mode: overlay;
        }

        /* ── SCROLLBAR ── */
        ::-webkit-scrollbar { width: 1px; }
        ::-webkit-scrollbar-track { background: var(--ink); }
        ::-webkit-scrollbar-thumb { background: rgba(240,237,232,0.18); }

        /* ── FONT UTILS ── */
        .font-display  { font-family: 'Unbounded', sans-serif; }
        .font-mono-alt { font-family: 'Space Mono', monospace; }
        .font-body     { font-family: 'DM Sans', sans-serif; }

        /* ══════════════════════════════════════
           SCROLL-REVEAL  system
           Elements start hidden; JS adds .sr-visible
        ══════════════════════════════════════ */
        .sr {
          opacity: 0;
          will-change: opacity, transform, clip-path;
          transition:
            opacity   0.9s cubic-bezier(.22,1,.36,1),
            transform 0.9s cubic-bezier(.22,1,.36,1),
            clip-path 0.9s cubic-bezier(.22,1,.36,1);
        }
        /* movement variants */
        .sr-up    { transform: translateY(72px) skewY(1.2deg); }
        .sr-left  { transform: translateX(-60px); }
        .sr-right { transform: translateX(60px); }
        .sr-scale { transform: scale(0.88); }
        .sr-clip  { clip-path: inset(0 100% 0 0); opacity: 1 !important; }

        /* revealed */
        .sr.sr-visible {
          opacity: 1;
          transform: none;
          clip-path: inset(0 0% 0 0);
        }
        /* stagger delays */
        .sr-d1 { transition-delay: 0.04s; }
        .sr-d2 { transition-delay: 0.12s; }
        .sr-d3 { transition-delay: 0.22s; }
        .sr-d3b { transition-delay: 0.28s; }
        .sr-d4 { transition-delay: 0.34s; }
        .sr-d5 { transition-delay: 0.46s; }
        .sr-d6 { transition-delay: 0.58s; }

        /* ── HERO PAGE-LOAD ANIMS ── */
        @keyframes hLoad {
          from { opacity:0; transform: translateY(52px) skewY(1deg); }
          to   { opacity:1; transform: none; }
        }
        @keyframes hLeft {
          from { opacity:0; transform: translateX(-36px); }
          to   { opacity:1; transform: none; }
        }
        @keyframes hRight {
          from { opacity:0; transform: translateX(36px); }
          to   { opacity:1; transform: none; }
        }
        @keyframes hScale {
          from { opacity:0; transform: scale(0.9); }
          to   { opacity:1; transform: none; }
        }
        .h-load  { animation: hLoad  1s   cubic-bezier(.22,1,.36,1) both; }
        .h-left  { animation: hLeft  0.8s cubic-bezier(.22,1,.36,1) both; }
        .h-right { animation: hRight 0.8s cubic-bezier(.22,1,.36,1) both; }
        .h-scale { animation: hScale 1.1s cubic-bezier(.22,1,.36,1) both; }

        /* ── MARQUEE ── */
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .marquee-track {
          display: flex; width: max-content;
          animation: marquee 24s linear infinite;
        }
        .marquee-track:hover { animation-play-state: paused; }

        /* ── SCANLINE ── */
        @keyframes scanline {
          0%   { top: -6%; }
          100% { top: 110%; }
        }
        .scanline-wrap { position: relative; overflow: hidden; }
        .scanline-wrap::after {
          content: '';
          position: absolute; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, transparent, rgba(240,237,232,0.06), transparent);
          animation: scanline 5s linear infinite;
          pointer-events: none;
        }

        /* ── FLOAT ── */
        @keyframes float {
          0%,100% { transform: translateY(0) rotate(0deg); }
          38%      { transform: translateY(-12px) rotate(0.3deg); }
          72%      { transform: translateY(6px) rotate(-0.25deg); }
        }
        .animate-float { animation: float 8s ease-in-out infinite; }

        /* ── GLITCH ── */
        @keyframes glitch1 {
          0%,100% { clip-path: inset(0 0 94% 0); transform: translate(-3px,0); }
          25%      { clip-path: inset(38% 0 42% 0); transform: translate(3px,0); }
          55%      { clip-path: inset(72% 0 12% 0); transform: translate(-2px,0); }
          75%      { clip-path: inset(18% 0 68% 0); transform: translate(2px,0); }
        }
        .glitch-text { position: relative; }
        .glitch-text::before,
        .glitch-text::after {
          content: attr(data-text);
          position: absolute; inset: 0;
          opacity: 0; pointer-events: none;
        }
        .glitch-text:hover::before {
          animation: glitch1 0.5s steps(1) forwards;
          color: rgba(240,237,232,0.75); opacity: 1; left: 3px;
        }
        .glitch-text:hover::after {
          animation: glitch1 0.5s steps(1) 0.08s forwards;
          color: rgba(240,237,232,0.35); opacity: 1; left: -3px;
        }

        /* ── SKILL CARD ── */
        .skill-card {
          position: relative;
          background: transparent;
          border: 1px solid var(--rule);
          transition: all 0.38s cubic-bezier(.22,1,.36,1);
          overflow: hidden;
        }
        .skill-card::before {
          content: '';
          position: absolute; inset: 0;
          background: rgba(240,237,232,0.045);
          transform: translateY(102%);
          transition: transform 0.38s cubic-bezier(.22,1,.36,1);
        }
        .skill-card:hover::before { transform: translateY(0); }
        .skill-card:hover {
          border-color: rgba(240,237,232,0.28);
          transform: translateY(-7px);
          box-shadow: 0 24px 52px rgba(0,0,0,0.75), 0 0 0 1px rgba(240,237,232,0.06);
        }

        /* ── TIMELINE ── */
        .timeline-item {
          position: relative;
          padding-left: 2rem;
          border-left: 1px solid var(--rule);
          transition: border-color 0.3s ease;
        }
        .timeline-item::before {
          content: '';
          position: absolute; left: -5px; top: 5px;
          width: 9px; height: 9px; border-radius: 50%;
          background: var(--ink);
          border: 2px solid rgba(240,237,232,0.4);
          transition: all 0.35s ease;
        }
        .timeline-item::after {
          content: '';
          position: absolute; left: -3px; top: 7px;
          width: 5px; height: 5px; border-radius: 50%;
          background: var(--chalk);
          transform: scale(0);
          transition: transform 0.38s cubic-bezier(.34,1.56,.64,1);
        }
        .timeline-item:hover { border-color: rgba(240,237,232,0.28); }
        .timeline-item:hover::before {
          border-color: rgba(240,237,232,0.9);
          box-shadow: 0 0 0 4px rgba(240,237,232,0.07), 0 0 18px rgba(240,237,232,0.18);
        }
        .timeline-item:hover::after { transform: scale(1); }
        .timeline-item:hover h3 { transform: translateX(4px); }
        .timeline-item h3 { transition: transform 0.3s ease; }

        /* ── SECTION HELPERS ── */
        .section-rule       { height:1px; background: linear-gradient(90deg,transparent,rgba(240,237,232,0.1),transparent); }
        .section-rule-solid { height:1px; background: var(--rule); }
        .section-label {
          font-family: 'Space Mono', monospace;
          font-size: 0.61rem; letter-spacing: 0.28em;
          text-transform: uppercase; color: rgba(240,237,232,0.38);
        }

        /* ── EDU CARD ── */
        .edu-card {
          border: 1px solid var(--rule);
          transition: all 0.4s cubic-bezier(.22,1,.36,1);
          position: relative; overflow: hidden;
        }
        .edu-card::before {
          content: '';
          position: absolute; left:0; top:0; bottom:0;
          width: 0;
          background: rgba(240,237,232,0.035);
          transition: width 0.42s cubic-bezier(.22,1,.36,1);
        }
        .edu-card:hover { border-color: rgba(240,237,232,0.22); transform: translateX(8px); }
        .edu-card:hover::before { width: 100%; }

        /* ── BTN CHALK ── */
        .btn-chalk {
          display: inline-flex; align-items: center; gap: 0.5rem;
          padding: 0.78rem 2rem;
          border: 1px solid rgba(240,237,232,0.32);
          color: var(--chalk);
          font-family: 'Space Mono', monospace;
          font-size: 0.7rem; letter-spacing: 0.18em;
          text-transform: uppercase;
          position: relative; overflow: hidden;
          transition: all 0.35s ease;
        }
        .btn-chalk::before {
          content: '';
          position: absolute; inset: 0;
          background: var(--chalk);
          transform: scaleX(0); transform-origin: left;
          transition: transform 0.35s cubic-bezier(.22,1,.36,1);
        }
        .btn-chalk:hover { color: var(--ink); border-color: var(--chalk); }
        .btn-chalk:hover::before { transform: scaleX(1); }
        .btn-chalk span { position: relative; z-index: 1; }

        /* ── CONTACT EMAIL ── */
        .contact-email { position: relative; display: inline-block; }
        .contact-email::after {
          content: '';
          position: absolute; bottom: -3px; left: 0;
          width: 0; height: 1px;
          background: var(--chalk);
          transition: width 0.5s cubic-bezier(.22,1,.36,1);
        }
        .contact-email:hover::after { width: 100%; }

        /* ── IMAGE FRAME OVERLAY ── */
        .img-frame-overlay::before {
          content: '';
          position: absolute; inset: 0; z-index: 2; pointer-events: none;
          background: linear-gradient(148deg, rgba(240,237,232,0.1) 0%, transparent 35%, rgba(240,237,232,0.03) 100%);
        }

        /* ── DOT GRID BG ── */
        .bg-dot-grid {
          background-image: radial-gradient(circle, rgba(240,237,232,0.045) 1px, transparent 1px);
          background-size: 26px 26px;
        }

        /* ── SECTION STRIPE — left bar reveals on scroll ── */
        .section-stripe { position: relative; }
        .section-stripe::before {
          content: '';
          position: absolute; left: 0; top: 10%; bottom: 10%;
          width: 1px;
          background: linear-gradient(180deg, transparent, rgba(240,237,232,0.12), transparent);
          transform: scaleY(0); transform-origin: top;
          transition: transform 1.4s cubic-bezier(.22,1,.36,1);
        }
        .section-stripe.sr-visible::before { transform: scaleY(1); }

        .overflow-clip { overflow: hidden; }
      `}</style>

      {/* ── CURSOR ELEMENTS ── */}
      <div id="cursor-dot" aria-hidden="true" suppressHydrationWarning />
      <div id="cursor-ring" aria-hidden="true" suppressHydrationWarning />



      <main className="w-full font-body bg-black flex flex-col lg:flex-row min-h-screen" suppressHydrationWarning>

        {/* ═══════════════════════════════════════════
            RIGHT PANEL — STICKY IMAGE  (full bleed)
        ════════════════════════════════════════════ */}
        <section className="w-full lg:w-[40%] lg:sticky lg:top-0 lg:h-screen flex flex-col items-center justify-center bg-[#080808] py-14 lg:py-0 px-0 order-1 lg:order-last overflow-hidden relative">

          {/* Dot grid background */}
          <div className="absolute inset-0 bg-dot-grid pointer-events-none" />

          {/* Corner brackets */}
          <div className="absolute top-5 left-5  w-9 h-9 border-t border-l border-white/15 pointer-events-none hidden lg:block" />
          <div className="absolute top-5 right-5 w-9 h-9 border-t border-r border-white/15 pointer-events-none hidden lg:block" />
          <div className="absolute bottom-5 left-5  w-9 h-9 border-b border-l border-white/15 pointer-events-none hidden lg:block" />
          <div className="absolute bottom-5 right-5 w-9 h-9 border-b border-r border-white/15 pointer-events-none hidden lg:block" />

          {/* Ghost number */}
          <div className="absolute bottom-6 right-3 font-display text-[9rem] font-black text-white/[0.025] leading-none select-none pointer-events-none hidden lg:block">01</div>

          {/* ── IMAGE CONTAINER ──
              Mobile: fixed square, centered
              Desktop: fills full panel height  */}
          <div
            className="relative z-10 w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96 lg:w-full lg:h-full h-scale scanline-wrap img-frame-overlay animate-float"
            style={{ animationDelay: '150ms' }}
          >
            {/* Offset decorative border — desktop only */}
            <div className="absolute bottom-[-16px] right-[-16px] w-full h-full border border-white/[0.055] pointer-events-none z-0 hidden lg:block" />

            <HeroImage
              src={hero?.image || linkedInProfile?.profileImage || "/placeholder-user.svg"}
              alt={hero?.title || linkedInProfile?.fullName || "Profile"}
              className="object-cover w-full h-full grayscale contrast-[1.07] brightness-[0.88] hover:grayscale-0 hover:brightness-100 transition-all duration-1000 relative z-1"
              priority
            />

            {/* Bottom vignette — desktop */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-transparent opacity-55 pointer-events-none z-10 hidden lg:block" />
            {/* Left edge vignette — desktop */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-transparent to-transparent opacity-25 pointer-events-none z-10 hidden lg:block" />

            {(!hero?.image && !linkedInProfile?.profileImage) && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/[0.04] z-20">
                <span className="section-label">Add Image in Admin Panel</span>
              </div>
            )}
          </div>

          {/* Status badge — floats above bottom vignette on desktop */}
          <div className="relative z-20 mt-6 lg:absolute lg:bottom-7 lg:left-1/2 lg:-translate-x-1/2 flex items-center gap-2.5 px-4 py-2 border border-white/[0.08] bg-[#080808]/85 backdrop-blur-sm">
            <span className="relative flex shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-white/80 block" />
              <span className="absolute inset-0 rounded-full bg-white/35 animate-ping" />
            </span>
            <span className="section-label">Available for work</span>
          </div>
        </section>

        {/* ═══════════════════════════════════════════
            LEFT PANEL — SCROLLABLE CONTENT
        ════════════════════════════════════════════ */}
        <div className="w-full lg:w-[60%] overflow-y-auto lg:h-screen [&::-webkit-scrollbar]:hidden scrollbar-hide order-first pb-40 lg:pb-0 flex flex-col">

          {/* ── HERO ───────────────────────────────── */}
          <div className="relative sticky lg:static top-0 z-50 lg:z-0 bg-[#080808]/97 lg:bg-transparent backdrop-blur-2xl lg:backdrop-blur-none pt-10 pb-6 lg:pt-20 lg:pb-2 px-6 lg:px-16 border-b border-white/[0.05] lg:border-b-0">

            <div className="flex items-center justify-between mb-7 lg:mb-11">
              <span className="section-label h-left" style={{ animationDelay: '60ms' }}>
                {linkedInProfile?.title || "PORTFOLIO — 2025"}
              </span>
              <span className="section-label h-right" style={{ animationDelay: '60ms' }}>
                {linkedInProfile?.location || "WORLDWIDE"}
              </span>
            </div>

            <div className="section-rule-solid mb-6 h-left" style={{ animationDelay: '130ms' }} />

            {/* GIANT NAME */}
            <div className="overflow-clip">
              <h1
                className="font-display font-black leading-[0.8] text-white h-load glitch-text"
                data-text={hero?.title || "SHAKTI"}
                style={{
                  fontSize: 'clamp(4rem, 15vw, 11rem)',
                  letterSpacing: '-0.04em',
                  animationDelay: '180ms',
                }}
              >
                {hero?.title || "SHAKTI"}
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mt-5">
              <div className="overflow-clip">
                <p className="font-mono-alt text-white/32 text-[11px] sm:text-xs tracking-[0.3em] uppercase h-load" style={{ animationDelay: '320ms' }}>
                  {about?.title || "FULL-STACK ENGINEER"}
                </p>
              </div>
              <div className="overflow-clip">
                <p className="font-mono-alt text-white/16 text-[10px] tracking-[0.22em] uppercase h-load" style={{ animationDelay: '400ms' }}>
                  {linkedInProfile?.location || "BUILDING THE FUTURE"}
                </p>
              </div>
            </div>
          </div>

          {/* ── MARQUEE ── */}
          <div className="overflow-hidden border-y border-white/[0.05] py-2.5 mt-5">
            <div className="marquee-track whitespace-nowrap">
              {Array(8).fill(null).map((_, i) => (
                <span key={i} className="font-mono-alt text-white/10 text-[10px] tracking-[0.32em] uppercase mx-10">
                  DESIGN&nbsp;·&nbsp;DEVELOP&nbsp;·&nbsp;DEPLOY&nbsp;·&nbsp;ITERATE&nbsp;·&nbsp;INNOVATE&nbsp;·&nbsp;ENGINEER&nbsp;·&nbsp;SCALE
                </span>
              ))}
            </div>
          </div>

          {/* ══════════════════════════════
              ABOUT
          ═══════════════════════════════ */}
          <section id="about" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe sr" suppressHydrationWarning>
            <div className="max-w-xl space-y-8">

              <div className="flex items-center gap-4 sr sr-left sr-d1" suppressHydrationWarning>
                <span className="section-label">[ 01 ]</span>
                <div className="flex-1 section-rule-solid" />
                <span className="section-label">ABOUT</span>
              </div>

              <div className="overflow-clip">
                <h2 className="font-display font-black text-white leading-none sr sr-up sr-d2"
                  suppressHydrationWarning
                  style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em' }}>
                  ABOUT ME
                </h2>
              </div>

              <p className="font-body text-white/52 text-base sm:text-lg leading-[1.85] font-light sr sr-up sr-d3" suppressHydrationWarning>
                {about?.content || "I specialize in building end-to-end web applications — from designing intuitive interfaces to developing secure, scalable backend systems. With a strong foundation in both craft and engineering, I deliver products that are functional and visually compelling."}
              </p>

              {/* CV Viewer - Moved up before stats */}
              {(about?.resumeUrl || (cvs && cvs.length > 0)) && (
                <div className="pt-4 pb-8" suppressHydrationWarning>
                  {cvs && cvs.length > 0 ? (
                    <CVViewer 
                      cvUrl={cvs[0].url} 
                      fileName={cvs[0].title || "CV"}
                      cvTitle={cvs[0].title || "CV"}
                    />
                  ) : about?.resumeUrl ? (
                    <CVViewer 
                      cvUrl={about.resumeUrl}
                      cvTitle="CV"
                    />
                  ) : null}
                </div>
              )}
              <div className="grid grid-cols-3 gap-px bg-white/[0.045] border border-white/[0.045] sr sr-scale sr-d4" suppressHydrationWarning>
                {(() => {
                  // Calculate years of experience
                  let yearsExp = 0;
                  if (experience && experience.length > 0) {
                    const startDates = experience
                      .map((exp: any) => new Date(exp.startDate))
                      .filter((date: Date) => !isNaN(date.getTime()))
                      .sort((a: Date, b: Date) => a.getTime() - b.getTime());
                    
                    if (startDates.length > 0) {
                      const earliestDate = startDates[0];
                      const now = new Date();
                      yearsExp = Math.floor((now.getTime() - earliestDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
                    }
                  }
                  yearsExp = Math.max(yearsExp, 1); // Minimum 1 year

                  // Count projects
                  const projectCount = projects?.length || 0;

                  return [
                    { n: `${yearsExp}+`,  label: 'Years exp.' },
                    { n: `${projectCount}+`, label: 'Projects' },
                    { n: '∞',   label: 'Curiosity' },
                  ].map((s) => (
                    <div key={s.label} className="bg-[#080808] p-5 text-center group hover:bg-white/[0.02] transition-colors cursor-default">
                      <p className="font-display font-black text-white text-2xl sm:text-3xl group-hover:scale-110 transition-transform duration-300 origin-bottom">{s.n}</p>
                      <p className="section-label mt-1.5">{s.label}</p>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </section>

          <div className="section-rule mx-6 lg:mx-16" />

          {/* ══════════════════════════════
              SKILLS
          ═══════════════════════════════ */}
          <section id="skills" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe sr" suppressHydrationWarning>
            <div className="max-w-xl w-full space-y-11">

              <div>
                <div className="flex items-center gap-4 mb-5 sr sr-left sr-d1" suppressHydrationWarning>
                  <span className="section-label">[ 02 ]</span>
                  <div className="flex-1 section-rule-solid" />
                  <span className="section-label">SKILLS</span>
                </div>
                <div className="overflow-clip">
                  <h2 className="font-display font-black text-white leading-none sr sr-up sr-d2"
                    suppressHydrationWarning
                    style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em' }}>
                    SKILLS &amp; EXPERTISE
                  </h2>
                </div>
              </div>

              {[
                { label: 'Frontend',       num: '01', items: skills.filter((s: any) => s.category === 'Frontend') },
                { label: 'Backend',        num: '02', items: skills.filter((s: any) => s.category === 'Backend') },
                {
                  label: 'AI & ML', num: '03',
                  items: skills.filter((s: any) => s.category === 'AI & ML').length > 0
                    ? skills.filter((s: any) => s.category === 'AI & ML')
                    : defaultAIMLSkills,
                },
                {
                  label: 'Tools & DevOps', num: '04',
                  items: (skills.filter((s: any) => s.category === 'Tools' || s.category === 'DevOps').length > 0
                    ? skills.filter((s: any) => s.category === 'Tools' || s.category === 'DevOps')
                    : defaultToolsSkills),
                },
              ].map((branch, bi) => (
                <div key={branch.label} className={`sr sr-up sr-d${Math.min(bi + 2, 6)}`} suppressHydrationWarning>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="font-mono-alt text-white/18 text-[10px]">{branch.num}</span>
                    <h3 className="font-display font-bold text-white text-sm tracking-[0.2em] uppercase">{branch.label}</h3>
                    <div className="flex-1 section-rule-solid" />
                    <span className="section-label">{branch.items.length}</span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:h-[1px] [&::-webkit-scrollbar-thumb]:bg-white/12">
                    {branch.items.map((skill: any) => {
                      const iconData = getSkillIcon(skill.name);
                      return (
                        <div key={skill._id} className="skill-card flex flex-col items-center gap-2 p-3 flex-shrink-0 w-[4.2rem] cursor-default">
                          <div className="w-8 h-8 flex items-center justify-center text-lg select-none">{iconData.icon}</div>
                          <span className="font-mono-alt text-white/38 text-[8px] text-center leading-tight">{skill.name}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="section-rule mx-6 lg:mx-16" />

          {/* ══════════════════════════════
              EXPERIENCE
          ═══════════════════════════════ */}
          {experience && experience.length > 0 && (
            <>
              <section id="experience" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe sr" suppressHydrationWarning>
                <div className="max-w-xl w-full space-y-10">
                  <div>
                    <div className="flex items-center gap-4 mb-5 sr sr-left sr-d1" suppressHydrationWarning>
                      <span className="section-label">[ 03 ]</span>
                      <div className="flex-1 section-rule-solid" />
                      <span className="section-label">EXPERIENCE</span>
                    </div>
                    <div className="overflow-clip">
                      <h2 className="font-display font-black text-white leading-none sr sr-up sr-d2" suppressHydrationWarning
                        style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em' }}>
                        EXPERIENCE
                      </h2>
                    </div>
                  </div>

                  <div className="sr sr-up sr-d3" suppressHydrationWarning>
                    {experience.map((exp: any) => {
                      // Format dates
                      const startDate = new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
                      const endDate = exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Present';
                      return (
                        <div key={exp._id} className="timeline-item pb-10 group">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
                            <h3 className="font-display font-bold text-white text-lg sm:text-xl leading-tight">{exp.position}</h3>
                            <span className="font-mono-alt text-white/26 text-[10px] whitespace-nowrap shrink-0 border border-white/[0.07] px-3 py-1 self-start">
                              {startDate} — {endDate}
                            </span>
                          </div>
                          <p className="font-mono-alt text-white/32 text-[10px] uppercase tracking-[0.24em] mb-3">{exp.company}</p>
                          <p className="font-body text-white/44 text-sm leading-relaxed font-light">{exp.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              <div className="section-rule mx-6 lg:mx-16" />
            </>
          )}

          {/* ══════════════════════════════
              EDUCATION
          ═══════════════════════════════ */}
          <section id="education" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe sr" suppressHydrationWarning>
            <div className="max-w-xl w-full space-y-8">
              <div>
                <div className="flex items-center gap-4 mb-5 sr sr-left sr-d1" suppressHydrationWarning>
                  <span className="section-label">[ 04 ]</span>
                  <div className="flex-1 section-rule-solid" />
                  <span className="section-label">EDUCATION</span>
                </div>
                <div className="overflow-clip">
                  <h2 className="font-display font-black text-white leading-none sr sr-up sr-d2"
                    suppressHydrationWarning
                    style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em' }}>
                    EDUCATION
                  </h2>
                </div>
              </div>

              <div className="space-y-3 sr sr-up sr-d3" suppressHydrationWarning>
                {education.map((edu: any) => (
                  <div key={edu._id} className="edu-card p-5">
                    <div className="flex flex-col sm:flex-row justify-between gap-2 mb-2">
                      <h3 className="font-display font-bold text-white text-base leading-snug">{edu.school}</h3>
                      <span className="font-mono-alt text-white/26 text-[10px] self-start sm:self-center border border-white/[0.07] px-3 py-1 whitespace-nowrap shrink-0">
                        {edu.startDate} — {edu.endDate}
                      </span>
                    </div>
                    <p className="font-body text-white/44 text-sm font-light">{edu.degree}</p>
                  </div>
                ))}
                {education.length === 0 && (
                  <p className="font-mono-alt text-white/18 text-sm">No education added yet.</p>
                )}
              </div>
            </div>
          </section>

          <div className="section-rule mx-6 lg:mx-16" />

          {/* ══════════════════════════════
              PROJECTS
          ═══════════════════════════════ */}
          <section id="projects" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe sr" suppressHydrationWarning>
            <div className="max-w-xl w-full space-y-8">
              <div>
                <div className="flex items-center gap-4 mb-5 sr sr-left sr-d1" suppressHydrationWarning>
                  <span className="section-label">[ 05 ]</span>
                  <div className="flex-1 section-rule-solid" />
                  <span className="section-label">PROJECTS</span>
                </div>
                <div className="overflow-clip">
                  <h2 className="font-display font-black text-white leading-none sr sr-up sr-d2"
                    suppressHydrationWarning
                    style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em' }}>
                    FEATURED PROJECTS
                  </h2>
                </div>
                <p className="font-mono-alt text-white/20 text-[10px] mt-3 tracking-[0.28em] uppercase sr sr-up sr-d3" suppressHydrationWarning>
                  Click any project to view details
                </p>
              </div>
              <ProjectsShowcase projects={projects} />
            </div>
          </section>

          <div className="section-rule mx-6 lg:mx-16" />


          {/* ══════════════════════════════
              RESEARCH & INNOVATION
          ═══════════════════════════════ */}
          {research && research.length > 0 ? (
            <>
              <section id="research" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe" suppressHydrationWarning>
                <div className="max-w-4xl w-full space-y-8">
                  <div>
                    <div className="flex items-center gap-4 mb-5" suppressHydrationWarning>
                      <span className="section-label">[ 06 ]</span>
                      <div className="flex-1 section-rule-solid" />
                      <span className="section-label">RESEARCH</span>
                    </div>
                    <div className="overflow-clip">
                      <h2 className="font-display font-black text-white leading-none"
                        suppressHydrationWarning
                        style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em' }}>
                        RESEARCH & INNOVATION ARTICLES
                      </h2>
                    </div>
                    <p className="font-mono-alt text-white/20 text-[10px] mt-3 tracking-[0.28em] uppercase" suppressHydrationWarning>
                      Click any article to view details
                    </p>
                  </div>

                  {/* Research Grid */}
                  <div className="grid gap-4" suppressHydrationWarning>
                    {research.slice(0, 2).map((paper: any, idx: number) => (
                      <div
                        key={paper._id}
                        className="group relative overflow-hidden border border-white/[0.085] bg-white/[0.02] hover:bg-white/[0.045] rounded p-4 transition-all duration-300 hover:border-white/20"
                      >
                        <div className="flex items-start justify-between gap-4">
                          {/* Left Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-display font-bold text-sm text-white group-hover:text-cyan-400 transition-colors truncate">
                                {paper.title}
                              </h3>
                            </div>
                            <p className="text-xs text-white/45 line-clamp-2 mb-3">
                              {paper.abstract}
                            </p>
                            {/* Type Badge + Date */}
                            <div className="flex flex-wrap gap-2 items-center">
                              <span className="px-2 py-0.5 text-[9px] bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 rounded font-semibold tracking-wider uppercase whitespace-nowrap">
                                {paper.type === 'research_paper' ? '📄 Paper' : '🏆 Patent'}
                              </span>
                              {paper.publicationDate && (
                                <span className="text-[9px] text-white/40 font-mono">
                                  {new Date(paper.publicationDate).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short'
                                  })}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Right Actions */}
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {paper.documentUrl && (
                              <a
                                href={paper.documentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="px-2 py-1.5 text-[9px] bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 rounded font-semibold tracking-wider uppercase whitespace-nowrap hover:bg-cyan-500/40 transition-all"
                                title="Download document"
                              >
                                📥 Download
                              </a>
                            )}
                            {paper.link && (
                              <a
                                href={paper.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="px-2 py-1.5 text-[9px] bg-white/10 border border-white/30 text-white rounded font-semibold tracking-wider uppercase whitespace-nowrap hover:bg-white/20 transition-all"
                                title="View external link"
                              >
                                🔗 View
                              </a>
                            )}
                            <Link
                      href="/research"
                      className="flex items-center justify-center w-8 h-8 rounded border border-white/[0.1] group-hover:border-cyan-400/50 group-hover:bg-cyan-400/5 transition-all"
                    >
                      <span className="text-xs text-white/40 group-hover:text-cyan-400 transition-colors">→</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-8" suppressHydrationWarning>
            <Link
              href="/research"
              className="inline-flex items-center gap-2 px-8 py-4 text-xs font-mono-alt font-bold text-cyan-400 hover:text-cyan-300 border border-cyan-400/30 rounded-lg hover:border-cyan-400/60 bg-cyan-400/5 hover:bg-cyan-400/10 transition-all duration-300 uppercase tracking-[0.2em] shadow-[0_0_20px_-5px_rgba(34,211,238,0.1)] group"
            >
              <span>Explore All Patents & Research</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="section-rule mx-6 lg:mx-16" />
    </>
  ) : (
            <section id="research" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe" suppressHydrationWarning>
              <div className="max-w-4xl w-full space-y-8">
                <div className="text-center py-8">
                  <p className="text-white/40 text-sm font-mono">No research articles available yet. Coming soon!</p>
                </div>
              </div>
            </section>
          )}

          {/* ══════════════════════════════
              ACHIEVEMENTS ══════════════════════════════ */}
          {achievements && achievements.length > 0 ? (
            <>
              <section id="achievements" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe" suppressHydrationWarning>
                <div className="max-w-4xl w-full space-y-8">
                  <div>
                    <div className="flex items-center gap-4 mb-5" suppressHydrationWarning>
                      <span className="section-label">[ 07 ]</span>
                      <div className="flex-1 section-rule-solid" />
                      <span className="section-label">ACHIEVEMENTS</span>
                    </div>
                    <div className="overflow-clip">
                      <h2 className="font-display font-black text-white leading-none"
                        suppressHydrationWarning
                        style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', letterSpacing: '-0.03em' }}>
                        AWARDS & RECOGNITIONS
                      </h2>
                    </div>
                    <p className="font-mono-alt text-white/20 text-[10px] mt-3 tracking-[0.28em] uppercase" suppressHydrationWarning>
                      Click any achievement to view details
                    </p>
                  </div>

                  {/* Achievements Grid */}
                  <div className="grid gap-4" suppressHydrationWarning>
                    {achievements.slice(0, 3).map((achievement: any, idx: number) => (
                      <Link
                        key={achievement._id}
                        href={achievement.credentialUrl || '#'}
                        target={achievement.credentialUrl ? '_blank' : '_self'}
                        rel={achievement.credentialUrl ? 'noopener noreferrer' : ''}
                        className="group relative overflow-hidden border border-white/[0.085] bg-white/[0.02] hover:bg-white/[0.045] rounded p-4 text-left transition-all duration-300 hover:border-white/20"
                      >
                        <div className="flex items-stretch justify-between gap-4">
                          {/* Left - Image */}
                          <div className="flex-shrink-0 w-32 h-32 rounded overflow-hidden border border-white/10">
                            {achievement.image ? (
                              <img
                                src={achievement.image}
                                alt={achievement.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-cyan-500/30 to-blue-500/20 flex items-center justify-center text-4xl">
                                🏆
                              </div>
                            )}
                          </div>

                          {/* Center Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h3 className="font-display font-bold text-sm text-white group-hover:text-cyan-400 transition-colors line-clamp-2">
                                {achievement.title}
                              </h3>
                            </div>
                            <p className="text-xs text-white/45 line-clamp-3 mb-3">
                              {achievement.description}
                            </p>
                            {/* Category Badge + Date */}
                            <div className="flex flex-wrap gap-2 items-center">
                              {achievement.category && (
                                <span className="px-2 py-0.5 text-[9px] bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 rounded font-semibold tracking-wider uppercase whitespace-nowrap">
                                  {achievement.category}
                                </span>
                              )}
                              {achievement.date && (
                                <span className="text-[9px] text-white/40 font-mono">
                                  {new Date(achievement.date).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short'
                                  })}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Right Arrow */}
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {achievement.credentialUrl && (
                              <span className="px-2 py-0.5 text-[9px] bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 rounded font-semibold tracking-wider uppercase whitespace-nowrap">
                                VIEW
                              </span>
                            )}
                            <div className="flex items-center justify-center w-8 h-8 rounded border border-white/[0.1] group-hover:border-cyan-400/50 group-hover:bg-cyan-400/5 transition-all">
                              <span className="text-xs text-white/40 group-hover:text-cyan-400 transition-colors">→</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>

                  {achievements.length > 3 && (
                    <div className="flex justify-center pt-4" suppressHydrationWarning>
                      <Link
                        href="/achievements"
                        className="inline-flex items-center gap-2 px-6 py-3 text-xs font-mono-alt font-bold text-cyan-400 hover:text-cyan-300 border border-cyan-400/30 rounded hover:border-cyan-400/60 transition-all duration-300 uppercase tracking-[0.1em]"
                      >
                        See All ({achievements.length} Total)
                      </Link>
                    </div>
                  )}
                </div>
              </section>

              <div className="section-rule mx-6 lg:mx-16" />
            </>
          ) : null}

          {/* ══════════════════════════════
              CONNECT - MERGED LINKEDIN + CONTACT
          ═══════════════════════════════ */}
          <section id="connect" className="px-6 lg:px-16 py-16 lg:py-24 section-stripe order-2 lg:order-last" suppressHydrationWarning>
            <div className="max-w-6xl mx-auto space-y-8">
              {/* Header */}
              <div>
                <div className="flex items-center gap-4 mb-5" suppressHydrationWarning>
                  <span className="section-label">[ 07 ]</span>
                  <div className="flex-1 section-rule-solid" />
                  <span className="section-label">CONNECT</span>
                </div>
                <div className="overflow-clip">
                  <h2 className="font-display font-black text-white leading-none"
                    suppressHydrationWarning
                    style={{ fontSize: 'clamp(2.5rem, 6vw, 4.2rem)', letterSpacing: '-0.03em' }}>
                    CONNECT WITH ME
                  </h2>
                </div>
                <p className="font-mono-alt text-white/20 text-[10px] mt-3 tracking-[0.28em] uppercase" suppressHydrationWarning>
                  Let's build something amazing together
                </p>
              </div>

              {/* Two Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
                
                {/* LinkedIn Profile Card */}
                <div className="group relative overflow-hidden border border-white/[0.085] bg-white/[0.02] hover:bg-white/[0.045] rounded-lg p-6 transition-all duration-300 hover:border-cyan-400/30">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-transparent to-blue-500/0 group-hover:from-cyan-500/5 group-hover:via-transparent group-hover:to-blue-500/5 transition-all duration-300 pointer-events-none" />
                  
                  <div className="relative space-y-4">
                    <h3 className="font-display font-bold text-sm text-cyan-400 tracking-wider">PROFILE</h3>
                    
                    {/* Profile Image + Info */}
                    <div className="flex gap-4">
                      {/* Profile Image */}
                      {linkedInProfile?.profileImage ? (
                        <div className="flex-shrink-0">
                          <img 
                            src={linkedInProfile.profileImage}
                            alt={linkedInProfile.fullName || "Profile"}
                            className="w-20 h-20 rounded-lg object-cover border border-cyan-400/20"
                          />
                        </div>
                      ) : (
                        <div className="flex-shrink-0 w-20 h-20 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-400/20 flex items-center justify-center text-2xl">
                          👤
                        </div>
                      )}
                      
                      {/* Profile Info */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-display font-bold text-white text-sm truncate">
                          {linkedInProfile?.fullName || "Profile"}
                        </h4>
                        <p className="text-xs text-cyan-300 font-mono-alt truncate">
                          {linkedInProfile?.headline || "Professional"}
                        </p>
                        {linkedInProfile?.location && (
                          <p className="text-xs text-white/50 mt-1 flex items-center gap-1">
                            📍 {linkedInProfile.location}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* About */}
                    {linkedInProfile?.about && (
                      <div className="pt-2 border-t border-white/10">
                        <p className="text-xs text-white/70 line-clamp-3 leading-relaxed">
                          {linkedInProfile.about}
                        </p>
                      </div>
                    )}

                    {/* View Profile Button */}
                    {linkedInProfile?.profileUrl && (
                      <button 
                        onClick={() => setLinkedInTerminalOpen(true)}
                        className="inline-flex items-center gap-2 text-xs font-mono-alt font-bold text-cyan-400 hover:text-cyan-300 transition-colors duration-300 pt-2 cursor-pointer"
                      >
                        <span>→ VIEW PROFILE</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Contact Info & Actions */}
                <div className="space-y-4">
                  {/* Email Card */}
                  {contact?.email && (
                    <div className="group relative overflow-hidden border border-white/[0.085] bg-white/[0.02] hover:bg-white/[0.045] rounded-lg p-5 transition-all duration-300 hover:border-cyan-400/30">
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-transparent to-blue-500/0 group-hover:from-cyan-500/5 group-hover:via-transparent group-hover:to-blue-500/5 transition-all duration-300 pointer-events-none" />
                      <div className="relative">
                        <p className="section-label mb-2 text-[9px]">EMAIL</p>
                        <a href={`mailto:${contact.email}`}
                          className="contact-email font-mono-alt font-bold text-white text-sm hover:text-cyan-300 transition-colors duration-300 break-all">
                          {contact.email}
                        </a>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="inline-block w-2 h-2 rounded-full bg-cyan-400" />
                          <span className="text-[8px] text-cyan-400 font-mono-alt uppercase">contactable</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Phone Card */}
                  {contact?.phone && (
                    <div className="group relative overflow-hidden border border-white/[0.085] bg-white/[0.02] hover:bg-white/[0.045] rounded-lg p-5 transition-all duration-300 hover:border-cyan-400/30">
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-transparent to-blue-500/0 group-hover:from-cyan-500/5 group-hover:via-transparent group-hover:to-blue-500/5 transition-all duration-300 pointer-events-none" />
                      <div className="relative">
                        <p className="section-label mb-2 text-[9px]">PHONE</p>
                        <p className="font-mono-alt text-white font-bold text-sm tracking-wide">{contact.phone}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className="inline-block w-2 h-2 rounded-full bg-cyan-400" />
                          <span className="text-[8px] text-cyan-400 font-mono-alt uppercase">available</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons Card */}
                  <div className="group relative overflow-hidden border border-white/[0.085] bg-white/[0.02] hover:bg-white/[0.045] rounded-lg p-5 transition-all duration-300 hover:border-cyan-400/30">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-transparent to-blue-500/0 group-hover:from-cyan-500/5 group-hover:via-transparent group-hover:to-blue-500/5 transition-all duration-300 pointer-events-none" />
                    <div className="relative space-y-3">
                      <p className="section-label text-[9px]">QUICK ACTION</p>
                      <button
                        onClick={() => setContactTerminalOpen(true)}
                        className="w-full px-4 py-3 text-xs font-mono-alt font-bold text-white/80 border border-cyan-400/40 bg-cyan-400/8 rounded hover:border-cyan-400/70 hover:text-cyan-300 hover:bg-cyan-400/15 transition-all duration-300 uppercase tracking-wide flex items-center justify-center gap-2"
                      >
                        <span>→</span>
                        <span>Send Message</span>
                      </button>
                      <div className="flex gap-2 pt-1">
                        {contact?.linkedin && (
                          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" 
                            className="flex-1 px-3 py-2.5 text-[9px] font-mono-alt font-bold text-white/60 border border-white/[0.15] rounded hover:border-cyan-400/50 hover:text-cyan-400 transition-all duration-300 uppercase tracking-wide flex items-center justify-center gap-1">
                            LinkedIn <span className="text-[8px]">↗</span>
                          </a>
                        )}
                        {contact?.github && (
                          <a href={contact.github} target="_blank" rel="noopener noreferrer" 
                            className="flex-1 px-3 py-2.5 text-[9px] font-mono-alt font-bold text-white/60 border border-white/[0.15] rounded hover:border-cyan-400/50 hover:text-cyan-400 transition-all duration-300 uppercase tracking-wide flex items-center justify-center gap-1">
                            GitHub <span className="text-[8px]">↗</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* EOF */}
              <div className="pt-8 mt-12 border-t border-white/[0.1]">
                <div className="flex items-center gap-4">
                  <div className="section-rule-solid flex-1" />
                  <span className="font-mono-alt text-white/10 text-[10px] tracking-[0.35em]">EOF</span>
                  <div className="section-rule-solid flex-1" />
                </div>
                <p className="font-mono-alt text-white/[0.07] text-[10px] text-center tracking-[0.3em] uppercase mt-4">
                  Crafted with precision · {new Date().getFullYear()}
                </p>
              </div>
            </div>
          </section>

        </div>
      </main>

      <ContactTerminal 
        isOpen={contactTerminalOpen} 
        onClose={() => setContactTerminalOpen(false)} 
      />

      <LinkedInTerminal 
        isOpen={linkedInTerminalOpen} 
        onClose={() => setLinkedInTerminalOpen(false)} 
        linkedInData={mergedLinkedInData || linkedInProfile || {}} 
      />

      <BottomNavigation />
    </>
  );
}