"use client";

import dynamic from "next/dynamic";
import type { IVisitor } from "@/models/Visitor";

const VisitorMap = dynamic(() => import("./VisitorMap"), {
  ssr: false,
  loading: () => <div className="h-[400px] w-full bg-muted animate-pulse rounded-md flex items-center justify-center">Loading Map...</div>
});

interface VisitorMapWrapperProps {
  visitors: any[]; 
}

export default function VisitorMapWrapper({ visitors }: VisitorMapWrapperProps) {
  return <VisitorMap visitors={visitors} />;
}
