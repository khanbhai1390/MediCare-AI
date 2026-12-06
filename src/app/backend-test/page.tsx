
"use client";

import { useState } from "react";

export default function BackendTest() {
  const [message, setMessage] = useState("Not connected yet");
  const [loading, setLoading] = useState(false);

  async function checkBackend() {
    setLoading(true);

    try {
      const response = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/health`
);

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();
      setMessage(data.status);
    } catch (error) {
      setMessage("Connection failed. Check whether the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#071426] p-8 text-white">
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-700 bg-[#102139] p-8">
        <h1 className="mb-4 text-3xl font-bold">MediCare AI</h1>

        <p className="mb-6 text-slate-300">
          Frontend and backend connection test
        </p>

        <button
          onClick={checkBackend}
          disabled={loading}
          className="rounded-lg bg-teal-500 px-6 py-3 font-semibold text-slate-950 disabled:opacity-50"
        >
          {loading ? "Checking..." : "Test Backend Connection"}
        </button>

        <div className="mt-6 rounded-lg bg-slate-800 p-4">
          <p className="mb-2 text-sm text-slate-400">Backend response:</p>
          <p>{message}</p>
        </div>
      </div>
    </main>
  );
}
