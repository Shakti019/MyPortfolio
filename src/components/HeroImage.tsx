"use client";

import Image from "next/image";
import { useState } from "react";

interface HeroImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export default function HeroImage({ src, alt, className, priority }: HeroImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex items-center justify-center w-full h-full bg-slate-100 text-slate-400">
        <span className="text-sm">Image not found</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={className}
      priority={priority}
      onError={() => setHasError(true)}
    />
  );
}
