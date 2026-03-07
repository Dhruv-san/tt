"use client";

import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Code, Eye, RefreshCw, AlertCircle } from "lucide-react";
import { getTikZPreview } from "@/lib/actions/test-actions";

export const TikZPreview = ({
  initialCode = "",
  onCodeChange
}: {
  initialCode?: string,
  onCodeChange: (code: string) => void
}) => {
  const [code, setCode] = useState(initialCode);
  const [isRendering, setIsRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const renderTikZ = async () => {
      if (!code.trim()) {
        setSvg(null);
        setError(null);
        return;
      }

      setIsRendering(true);
      setError(null);

      try {
        const compiledSvg = await getTikZPreview(code);
        if (compiledSvg) {
          setSvg(compiledSvg);
        } else {
          setError("Compilation failed. Check your LaTeX syntax.");
        }
      } catch (err) {
        console.error("TikZ Preview Error:", err);
        setError("Failed to connect to rendering engine.");
      } finally {
        setIsRendering(false);
      }
    };

    timeoutId = setTimeout(renderTikZ, 1000);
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
          <Badge variant="outline" className="text-[10px] font-black uppercase tracking-tight bg-slate-50">Server Engine</Badge>
        </div>
        <Textarea
          placeholder="\\draw (0,0) circle (1);"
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
          {svg ? (
            <div
              className="w-full h-full flex items-center justify-center tikz-svg-container [&_svg]:max-w-full [&_svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <div className="text-center space-y-2 opacity-30">
              <Code className="h-12 w-12 mx-auto" />
              <p className="text-[10px] font-black uppercase tracking-widest">{isRendering ? "Compiling..." : "Awaiting code..."}</p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-rose-50/90 text-rose-600 p-6 text-center">
              <AlertCircle className="h-8 w-8 mb-2" />
              <p className="text-xs font-black uppercase tracking-widest">{error}</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
