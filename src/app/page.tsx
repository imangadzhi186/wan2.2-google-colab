"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Film, Settings, X, Trash2 } from "lucide-react";
import { GenerateForm } from "@/components/generate-form";
import { VideoCard } from "@/components/video-card";
import { ApiKeyInput } from "@/components/api-key-input";
import type { VideoJob, VideoProvider } from "@/lib/types";
import { PROVIDERS } from "@/lib/types";

export default function Home() {
  const [jobs, setJobs] = useState<VideoJob[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const savedJobs = localStorage.getItem("ai-video-jobs");
      if (!savedJobs) return [];
      const parsed = JSON.parse(savedJobs) as VideoJob[];
      return parsed.map((j) =>
        j.status === "starting" || j.status === "processing"
          ? { ...j, status: "failed" as const, error: "Session expired" }
          : j
      );
    } catch {
      return [];
    }
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeys, setApiKeys] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return { replicate: "", fal: "" };
    try {
      const saved = localStorage.getItem("ai-video-api-keys");
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore parse errors
    }
    return { replicate: "", fal: "" };
  });
  const [activeProvider, setActiveProvider] = useState<VideoProvider>("replicate");
  const pollingRef = useRef<Record<string, NodeJS.Timeout>>({});

  useEffect(() => {
    if (apiKeys.replicate || apiKeys.fal) {
      localStorage.setItem("ai-video-api-keys", JSON.stringify(apiKeys));
    }
  }, [apiKeys]);

  useEffect(() => {
    if (jobs.length > 0) {
      localStorage.setItem("ai-video-jobs", JSON.stringify(jobs));
    }
  }, [jobs]);

  const pollStatus = useCallback(
    (jobId: string, provider: VideoProvider, apiKey: string) => {
      const interval = setInterval(async () => {
        try {
          const params = new URLSearchParams({
            id: jobId,
            provider,
            apiKey,
          });
          const response = await fetch(`/api/status?${params.toString()}`);
          const result = await response.json();

          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? {
                    ...j,
                    status: result.status,
                    output: result.output,
                    error: result.error,
                  }
                : j
            )
          );

          if (
            result.status === "succeeded" ||
            result.status === "failed"
          ) {
            clearInterval(interval);
            delete pollingRef.current[jobId];
            setIsGenerating(false);
          }
        } catch {
          // continue polling on transient errors
        }
      }, 3000);

      pollingRef.current[jobId] = interval;
    },
    []
  );

  useEffect(() => {
    return () => {
      Object.values(pollingRef.current).forEach(clearInterval);
    };
  }, []);

  async function handleGenerate(params: {
    prompt: string;
    provider: VideoProvider;
    model: string;
    aspectRatio: string;
    duration: number;
    negativePrompt: string;
  }) {
    const apiKey = apiKeys[params.provider];
    if (!apiKey) return;

    setIsGenerating(true);
    setActiveProvider(params.provider);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: params.prompt,
          provider: params.provider,
          model: params.model,
          aspectRatio: params.aspectRatio,
          duration: params.duration,
          negativePrompt: params.negativePrompt,
          apiKey,
        }),
      });

      const result = await response.json();

      if (result.error) {
        const failedJob: VideoJob = {
          id: crypto.randomUUID(),
          prompt: params.prompt,
          provider: params.provider,
          model: params.model,
          status: "failed",
          error: result.error,
          createdAt: Date.now(),
        };
        setJobs((prev) => [failedJob, ...prev]);
        setIsGenerating(false);
        return;
      }

      const newJob: VideoJob = {
        id: result.id,
        prompt: params.prompt,
        provider: params.provider,
        model: params.model,
        status: result.status || "processing",
        createdAt: Date.now(),
      };

      setJobs((prev) => [newJob, ...prev]);
      pollStatus(result.id, params.provider, apiKey);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to start generation";
      const failedJob: VideoJob = {
        id: crypto.randomUUID(),
        prompt: params.prompt,
        provider: params.provider,
        model: params.model,
        status: "failed",
        error: errorMessage,
        createdAt: Date.now(),
      };
      setJobs((prev) => [failedJob, ...prev]);
      setIsGenerating(false);
    }
  }

  function clearHistory() {
    Object.values(pollingRef.current).forEach(clearInterval);
    pollingRef.current = {};
    setJobs([]);
    localStorage.removeItem("ai-video-jobs");
    setIsGenerating(false);
  }

  const hasApiKey = !!apiKeys[activeProvider];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800/50 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-600/20">
              <Film className="w-4.5 h-4.5 text-violet-400" />
            </div>
            <h1 className="text-lg font-semibold tracking-tight">
              AI Video Generator
            </h1>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-colors"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
          <aside className="space-y-4">
            {showSettings && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-200">
                    API Keys
                  </h2>
                  <button
                    onClick={() => setShowSettings(false)}
                    className="text-zinc-500 hover:text-zinc-300 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-zinc-500">
                  Your keys are stored locally in your browser and never sent to
                  our servers. They are only used to call the AI providers
                  directly.
                </p>
                {PROVIDERS.map((p) => (
                  <ApiKeyInput
                    key={p.key}
                    label={`${p.name} API Key`}
                    value={apiKeys[p.key] || ""}
                    onChange={(val) =>
                      setApiKeys((prev) => ({ ...prev, [p.key]: val }))
                    }
                    apiKeyUrl={p.apiKeyUrl}
                  />
                ))}
              </div>
            )}

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
              <h2 className="text-sm font-semibold text-zinc-200 mb-3">
                Create Video
              </h2>
              <GenerateForm
                onGenerate={handleGenerate}
                isGenerating={isGenerating}
                hasApiKey={hasApiKey}
              />
            </div>

            {!hasApiKey && !showSettings && (
              <button
                onClick={() => setShowSettings(true)}
                className="w-full rounded-lg border border-dashed border-zinc-700 p-3 text-sm text-zinc-400 hover:border-violet-500/50 hover:text-violet-400 transition-colors"
              >
                Configure API keys to get started
              </button>
            )}
          </aside>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-200">
                Generated Videos{" "}
                {jobs.length > 0 && (
                  <span className="text-zinc-500">({jobs.length})</span>
                )}
              </h2>
              {jobs.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="flex items-center gap-1 text-xs text-zinc-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear all
                </button>
              )}
            </div>

            {jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 py-20 text-center">
                <Film className="w-12 h-12 text-zinc-700 mb-3" />
                <p className="text-sm text-zinc-500 mb-1">
                  No videos generated yet
                </p>
                <p className="text-xs text-zinc-600">
                  Describe what you want to see and hit Generate
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <VideoCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
