'use client';

import { useRef } from 'react';

interface HeroName3DProps {
  name: string;
}

export default function HeroName3D({ name }: HeroName3DProps) {
  const nameRef = useRef<HTMLHeadingElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLHeadingElement>) => {
    if (!nameRef.current) return;
    
    const rect = nameRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    
    nameRef.current.style.transform = `perspective(1200px) rotateX(${y}deg) rotateY(${x}deg)`;
  };

  const handleMouseLeave = () => {
    if (!nameRef.current) return;
    nameRef.current.style.transform = 'perspective(1200px) rotateX(2deg) rotateY(5deg)';
  };

  return (
    <h1
      ref={nameRef}
      className="font-heading text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tight text-white leading-none drop-shadow-2xl transition-transform duration-200"
      style={{
        textShadow: '0 8px 32px rgba(255,255,255,0.4), 0 4px 16px rgba(255,255,255,0.3), 0 2px 8px rgba(255,255,255,0.2), -4px 4px 16px rgba(255,255,255,0.15)',
        transform: 'perspective(1200px) rotateX(2deg) rotateY(5deg)',
        transformStyle: 'preserve-3d',
        WebkitTextStroke: '0.5px rgba(255,255,255,0.2)'
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {name}
    </h1>
  );
}
