'use client';

import { useEffect, useRef, useState } from 'react';

interface ShowcaseItem {
  title: string;
  description: string;
  icon?: string;
}

const defaultItems: ShowcaseItem[] = [
  { title: 'Expert Developer', description: 'Building scalable solutions' },
  { title: 'Creative Designer', description: 'Crafting beautiful experiences' },
  { title: 'Tech Innovator', description: 'Pushing boundaries forward' },
  { title: 'Problem Solver', description: 'Turning ideas into reality' },
];

export default function ParallaxShowcase({ items = defaultItems }: { items?: ShowcaseItem[] }) {
  const [itemOpacities, setItemOpacities] = useState<number[]>(items.map(() => 1));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const containerCenter = window.innerHeight / 2;

      const itemElements = container.querySelectorAll('.timeline-item');
      const newOpacities = items.map((_, index) => {
        const element = itemElements[index] as HTMLElement;
        if (!element) return 1;

        const rect = element.getBoundingClientRect();
        const itemCenter = rect.top + rect.height / 2;
        const distance = Math.abs(itemCenter - containerCenter);
        
        // Fade out as it approaches center (within 200px)
        const opacity = Math.max(0, 1 - (distance < 200 ? (200 - distance) / 200 : 0));
        return opacity;
      });

      setItemOpacities(newOpacities);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call
    return () => window.removeEventListener('scroll', handleScroll);
  }, [items.length]);

  return (
    <section className="min-h-screen py-12 md:py-24 lg:py-32 w-full flex flex-col items-center justify-center bg-transparent">
      <h2 className="font-heading text-4xl leading-[1.1] sm:text-5xl md:text-6xl font-black text-white drop-shadow-lg mb-24 text-center">
        Journey
      </h2>

      <div
        ref={containerRef}
        className="relative w-full max-w-6xl px-4 md:px-8"
      >
        {/* Central Timeline Line */}
        <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500 via-blue-500 to-purple-500 transform -translate-x-1/2 shadow-[0_0_20px_rgba(6,182,212,0.5)]"></div>

        {/* Timeline Items */}
        <div className="space-y-24 md:space-y-32">
          {items.map((item, index) => {
            const isLeft = index % 2 === 0;
            return (
              <div key={index} className="timeline-item relative">
                {/* Desktop: Left-Right Alternating Layout */}
                <div className="hidden md:grid md:grid-cols-2 gap-8 items-center">
                  {/* Left Side */}
                  <div className={isLeft ? 'col-span-1' : 'col-span-1 col-start-2'}>
                    <div
                      className={`group relative rounded-2xl border border-white/20 bg-black/40 backdrop-blur-md p-8 transform transition-all duration-300 hover:border-cyan-500/50 ${
                        isLeft
                          ? 'translate-x-0 hover:translate-x-12 text-right'
                          : 'translate-x-0 hover:-translate-x-12 text-left'
                      }`}
                      style={{
                        opacity: itemOpacities[index] ?? 1,
                        transition: 'opacity 0.1s ease-out',
                      }}
                    >
                      {/* Animated glow */}
                      <div className={`absolute -inset-0 rounded-2xl bg-gradient-to-r ${
                        isLeft
                          ? 'from-cyan-500/20 to-transparent'
                          : 'from-transparent to-purple-500/20'
                      } blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`}></div>

                      {/* Content */}
                      <div className={`relative z-10 flex items-start gap-6 ${isLeft ? 'flex-row-reverse' : ''}`}>
                        {/* Number Circle */}
                        <div className="shrink-0">
                          <div className="flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-black text-xl md:text-2xl shadow-lg border-2 border-white/20">
                            {index + 1}
                          </div>
                        </div>

                        {/* Text */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-heading text-3xl md:text-4xl lg:text-5xl font-black text-white mb-2 md:mb-3 leading-tight">
                            {item.title}
                          </h3>
                          <p className="text-white/80 text-lg md:text-xl font-medium leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Connection dot to timeline */}
                      <div className={`absolute top-1/2 ${isLeft ? 'right-0' : 'left-0'} transform ${isLeft ? 'translate-x-1/2' : '-translate-x-1/2'} -translate-y-1/2`}>
                        <div className="flex items-center justify-center w-5 h-5 rounded-full bg-cyan-500 border-4 border-black shadow-lg"></div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side (Empty for spacing) */}
                  <div></div>
                </div>

                {/* Mobile: Stacked Layout */}
                <div className="md:hidden">
                  <div
                    className="group relative rounded-2xl border border-white/20 bg-black/40 backdrop-blur-md p-6 transform transition-all duration-300 hover:border-cyan-500/50"
                    style={{
                      opacity: itemOpacities[index] ?? 1,
                      transition: 'opacity 0.1s ease-out',
                    }}
                  >
                    {/* Animated glow */}
                    <div className="absolute -inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/20 to-purple-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>

                    {/* Content */}
                    <div className="relative z-10 flex items-start gap-4">
                      {/* Number Circle */}
                      <div className="shrink-0">
                        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-white font-black text-lg shadow-lg border-2 border-white/20">
                          {index + 1}
                        </div>
                      </div>

                      {/* Text */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-heading text-2xl md:text-3xl font-black text-white mb-2 leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-white/80 text-base md:text-lg font-medium leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
