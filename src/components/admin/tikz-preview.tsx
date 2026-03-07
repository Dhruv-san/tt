"use client";

import { useState, useEffect, useRef } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code, Eye, RefreshCw, AlertCircle } from "lucide-react";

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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const renderTikZ = async () => {
      if (!previewRef.current) return;

      // Clear previous
      previewRef.current.innerHTML = "";
      setError(null);

      if (!code.trim()) {
        setIsRendering(false);
        return;
      }

      const tryRender = async (retryCount = 0) => {
        if ((window as any).tikzjax) {
          setIsRendering(true);
          try {
            const script = document.createElement("script");
            script.type = "text/tikz";
            script.textContent = code;
            previewRef.current!.appendChild(script);
            await (window as any).tikzjax.process();
            setIsRendering(false);
          } catch (err) {
            console.error("TikZJax process error:", err);
            setError("Failed to render LaTeX. Check your syntax.");
            setIsRendering(false);
          }
        } else if (retryCount < 10) {
          // If tikzjax is not ready, wait and try again
          setTimeout(() => tryRender(retryCount + 1), 500);
        } else {
          setError("TikZJax library failed to load.");
        }
      };

      tryRender();
    };

    timeoutId = setTimeout(renderTikZ, 500);
    return () => clearTimeout(timeoutId);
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
          <Badge variant="outline" className="text-[10px] font-black uppercase tracking-tight bg-slate-50">TikZ Engine</Badge>
        </div>
        <Textarea
          placeholder="\begin{tikzpicture}\n\draw (0,0) circle (1in);\n\end{tikzpicture}"
          className="min-h-[300px] font-mono text-sm rounded-2xl border-slate-200 p-4 focus:ring-primary"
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
        <Card className={`min-h-[300px] flex items-center justify-center p-8 rounded-2xl border-slate-100 bg-white shadow-inner relative overflow-hidden ${error ? 'border-rose-200 bg-rose-50' : ''}`}>
          <div
            ref={previewRef}
            className="w-full h-full flex items-center justify-center tikz-svg-container"
          />

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-50/90 text-rose-600 p-6 text-center">
              <AlertCircle className="h-8 w-8 mb-2" />
              <p className="text-xs font-black uppercase tracking-widest">{error}</p>
            </div>
          )}

          {!code.trim() && !error && (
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
