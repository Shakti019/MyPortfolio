"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { updateThemeConfig, getThemeConfig } from "@/app/actions/portfolio";
import { RefreshCw, Save } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

// Font stacks to map selection to actual CSS value
const FONT_STACKS = {
  sans: "ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif",
  serif: "ui-serif, Georgia, Cambria, \"Times New Roman\", Times, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace",
};

// Helper: Hex to HSL for live preview (mimics DynamicThemeProvider logic)
const hexToHSL = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;
  
  let r = parseInt(result[1], 16);
  let g = parseInt(result[2], 16);
  let b = parseInt(result[3], 16);
  
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;
  
  if (max === min) {
    h = s = 0; // achromatic
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
};

export default function ThemeEditor() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // State matches DB schema keys
  const [primaryColor, setPrimaryColor] = useState("#000000"); 
  const [radius, setRadius] = useState(0.5);
  const [fontSelection, setFontSelection] = useState("sans"); // Internal helper state
  
  // Load initial config
  useEffect(() => {
    async function loadConfig() {
      try {
        const config = await getThemeConfig();
        if (config) {
          if (config.primaryColor) setPrimaryColor(config.primaryColor);
          if (config.radius) setRadius(parseFloat(config.radius.replace("rem", "")));
          
          // Reverse lookup font for selection state
          const fontVal = config.fontFamily || "";
          if (fontVal.includes("serif") && !fontVal.includes("sans-serif")) setFontSelection("serif");
          else if (fontVal.includes("monospace")) setFontSelection("mono");
          else setFontSelection("sans");
        }
      } catch (error) {
        console.error("Failed to load theme config", error);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Update CSS variables live
  useEffect(() => {
    const root = document.documentElement;
    
    // Primary Color
    const primaryHSL = hexToHSL(primaryColor);
    if (primaryHSL) {
      root.style.setProperty("--primary", primaryHSL);
      // Also update Ring/Outline color for consistency in preview
      root.style.setProperty("--ring", primaryHSL); 
    }
    
    // Radius
    root.style.setProperty("--radius", `${radius}rem`);
    
    // Font
    const fontStack = FONT_STACKS[fontSelection as keyof typeof FONT_STACKS];
    if (fontStack) {
      root.style.setProperty("--font-sans", fontStack);
    }
    
  }, [primaryColor, radius, fontSelection]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const fontStack = FONT_STACKS[fontSelection as keyof typeof FONT_STACKS];
      
      await updateThemeConfig({
        primaryColor: primaryColor,
        radius: `${radius}rem`,
        fontFamily: fontStack,
      });
      alert("Theme saved successfully!");
    } catch (error) {
      console.error("Failed to save theme", error);
      alert("Failed to save theme.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading theme editor...</div>;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Global Design</CardTitle>
            <CardDescription>
              Customize the system font, primary color, and border radius.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            {/* Primary Color */}
            <div className="space-y-2">
              <Label>Primary Brand Color</Label>
              <div className="flex items-center gap-4">
                <Input 
                  type="color" 
                  value={primaryColor} 
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="w-12 h-12 p-1 rounded-md cursor-pointer border-2" 
                />
                <Input 
                  type="text" 
                  value={primaryColor} 
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex-1 font-mono uppercase"
                  maxLength={7}
                />
              </div>
            </div>

            {/* Radius */}
            <div className="space-y-2">
              <Label className="flex justify-between">
                <span>Corner Radius</span>
                <span className="text-muted-foreground">{radius}rem</span>
              </Label>
              <div className="pt-2">
                <Slider 
                  value={[radius]} 
                  min={0} 
                  max={1.5} 
                  step={0.1} 
                  onValueChange={([val]) => setRadius(val)} 
                />
              </div>
            </div>

            {/* Font */}
            <div className="space-y-2">
              <Label>Typography System</Label>
              <Select value={fontSelection} onValueChange={setFontSelection}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a font" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sans">System Sans (Apple/Inter)</SelectItem>
                  <SelectItem value="serif">Modern Serif</SelectItem>
                  <SelectItem value="mono">Developer Mono</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleSave} disabled={saving} className="w-full mt-4">
              {saving ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Design System
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Live Preview Section */}
      <div className="space-y-6">
        <Card className="border-primary/20 bg-background text-foreground">
          <CardHeader>
            <CardTitle>Live Component Preview</CardTitle>
            <CardDescription>Real-time preview of your changes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            
            {/* Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
            </div>

            {/* Typography */}
            <div className="space-y-2 p-4 border rounded-md bg-card">
              <h3 className="text-2xl font-bold tracking-tight text-primary">Heading Typography</h3>
              <p className="text-muted-foreground">
                The quick brown fox jumps over the lazy dog. This block demonstrates your font selection and base text colors.
              </p>
            </div>

            {/* Cards / Radius */}
            <div className="grid grid-cols-2 gap-4">
              <div 
                className="h-24 flex flex-col items-center justify-center border-2 border-primary border-dashed bg-primary/5"
                style={{ borderRadius: `${radius}rem` }}
              >
                <span className="text-primary font-medium">Active Radius</span>
                <span className="text-xs text-muted-foreground">{radius}rem</span>
              </div>
              <div 
                className="h-24 flex items-center justify-center bg-muted"
                style={{ borderRadius: `${radius}rem` }}
              >
                <span className="text-muted-foreground">Muted Surface</span>
              </div>
            </div>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
