"use client";

import { useState, useEffect, useRef } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code, Eye, RefreshCw } from "lucide-react";

export const TikZPreview = ({
  initialCode = "",
  onCodeChange
}: {
  initialCode?: string,
  onCodeChange: (code: string) => void
}) => {
  const [code, setCode] = useState(initialCode);
  const previewRef = useRef<HTMLDivElement>(null);
  const [isRendering, setIsRendering] = useState(false);

  useEffect(() => {
    const renderTikZ = () => {
      if (previewRef.current && (window as any).tikzjax) {
        setIsRendering(true);
        // Clean previous content
        previewRef.current.innerHTML = "";

        // Create new script tag
        const script = document.createElement("script");
        script.type = "text/tikz";
        script.textContent = code;
        previewRef.current.appendChild(script);

        // Trigger tikzjax to process the newly added script
        (window as any).tikzjax.process().then(() => {
          setIsRendering(false);
        }).catch(() => {
          setIsRendering(false);
        });
      }
    };

    // Debounce the rendering
    const timer = setTimeout(renderTikZ, 500);
    return () => clearTimeout(timer);
  }, [code]);

  const handleChange = (val: string) => {
    setCode(val);
    onCodeChange(val);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <Code className="h-4 w-4 text-primary" /> TikZ LaTeX Code
          </Label>
          <Badge variant="outline" className="text-[10px] font-black uppercase tracking-tight bg-slate-50">Experimental</Badge>
        </div>
        <Textarea
          placeholder="\begin{tikzpicture}\n\draw (0,0) circle (1in);\n\end{tikzpicture}"
          className="min-h-[250px] font-mono text-sm rounded-2xl border-slate-200 p-4 focus:ring-primary"
          value={code}
          onChange={(e) => handleChange(e.target.value)}
          name="tikzCode"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <Eye className="h-4 w-4 text-emerald-500" /> Live SVG Output
          </Label>
          {isRendering && <RefreshCw className="h-4 w-4 text-primary animate-spin" />}
        </div>
        <Card className="min-h-[250px] flex items-center justify-center p-8 rounded-2xl border-slate-100 bg-slate-50 relative overflow-hidden">
          <div
            ref={previewRef}
            className="w-full h-full flex items-center justify-center tikz-svg-container"
          />
          {!code.trim() && (
            <div className="text-center space-y-2 opacity-30">
              <Code className="h-12 w-12 mx-auto" />
              <p className="text-[10px] font-black uppercase tracking-widest">Awaiting code...</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
