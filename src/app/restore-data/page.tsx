"use client";

import { useState } from "react";

export default function RestoreDataPage() {
  const [status, setStatus] = useState("Idle");
  const [logs, setLogs] = useState<string[]>([]);

  const log = (msg: string) => setLogs(prev => [...prev, msg]);

  const runRestoration = async () => {
    setStatus("Running...");
    setLogs([]);
    try {
      const response = await fetch("/api/restore-test-data", { method: "POST" });
      const data = await response.json();
      if (data.logs) setLogs(data.logs);
      setStatus(data.success ? "Success" : "Failed: " + (data.error || "Unknown"));
    } catch (e: any) {
      log("Error: " + e.message);
      setStatus("Error");
    }
  };

  return (
    <div className="p-20">
      <h1 className="text-2xl font-bold mb-4">Database Restoration Utility</h1>
      <button
        onClick={runRestoration}
        className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold"
        disabled={status === "Running..."}
      >
        {status === "Running..." ? "Restoring..." : "Start Restoration"}
      </button>
      <div className="mt-8 p-4 bg-slate-100 rounded-xl font-mono text-sm">
        <div className="font-bold mb-2 text-slate-500">Status: {status}</div>
        {logs.map((l, i) => <div key={i}>{l}</div>)}
      </div>
    </div>
  );
}
