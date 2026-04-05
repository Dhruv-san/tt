import { Suspense } from "react";
import ResultsClient from "./results-client";

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading Results...</div>}>
      <ResultsClient />
    </Suspense>
  );
}
