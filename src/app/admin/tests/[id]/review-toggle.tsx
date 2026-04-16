"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Flag, Loader2 } from "lucide-react";
import { toggleAdminReview } from "@/lib/actions/test-actions";
import { toast } from "sonner";

export function ReviewToggle({ questionId, testId, initialStatus }: { questionId: string, testId: string, initialStatus: boolean }) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      await toggleAdminReview(questionId, !initialStatus);
      toast.success(initialStatus ? "Removed from review" : "Marked for review");
    } catch (error) {
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      disabled={loading}
      className={`h-9 w-9 rounded-xl transition-all ${initialStatus ? "bg-orange-50 text-orange-600 hover:bg-orange-100" : "text-slate-300 hover:text-slate-400 hover:bg-slate-50"}`}
      title={initialStatus ? "Click to unmark" : "Mark for personal review"}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className={`h-4 w-4 ${initialStatus ? "fill-current" : ""}`} />}
    </Button>
  );
}
