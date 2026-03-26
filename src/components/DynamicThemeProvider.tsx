"use client";

import { useEffect } from "react";

interface ThemeConfigProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string; 
  radius: string;
  fontFamily: string;
}

function hexToHsl(hex: string) {
    let result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return "0 0% 100%"; // Default white

    let r = parseInt(result[1], 16);
    let g = parseInt(result[2], 16);
    let b = parseInt(result[3], 16);

    r /= 255;
    g /= 255;
    b /= 255;

    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max == min) {
        h = s = 0; // achromatic
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);

    return `${h} ${s}% ${l}%`;
}

export function DynamicThemeProvider({ theme }: { theme: ThemeConfigProps }) {
  useEffect(() => {
    if (!theme) return;
    
    const root = document.documentElement;
    
    // Set HSL variables for Shadcn
    // Assuming stored values are HEX strings like "#RRGGBB"
    // If user inputs HEX, we convert to HSL space separated string
    
    if (theme.primaryColor?.startsWith("#")) {
        root.style.setProperty("--primary", hexToHsl(theme.primaryColor));
    }
    if (theme.secondaryColor?.startsWith("#")) {
        root.style.setProperty("--secondary", hexToHsl(theme.secondaryColor));
    }
    if (theme.accentColor?.startsWith("#")) {
        root.style.setProperty("--accent", hexToHsl(theme.accentColor));
    }
    
    // Background and Foreground might be stored as HEX too
    if (theme.backgroundColor?.startsWith("#")) {
        root.style.setProperty("--background", hexToHsl(theme.backgroundColor));
    }
    if (theme.textColor?.startsWith("#")) {
        root.style.setProperty("--foreground", hexToHsl(theme.textColor));
    }
    
    // Radius
    if (theme.radius) {
        root.style.setProperty("--radius", theme.radius);
    }

    // Font Family
    if (theme.fontFamily) {
        root.style.setProperty("--font-sans", theme.fontFamily);
    }

  }, [theme]);

  // Using inline style to prevent flash of unstyled content if possible, 
  // but hydration mismatches are tricky with server components.
  // We can inject a style tag.
  
  return null;
}
