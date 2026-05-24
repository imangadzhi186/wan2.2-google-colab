"use client";

import { useState } from "react";
import { Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import type { VideoProvider, ProviderConfig } from "@/lib/types";
import { PROVIDERS } from "@/lib/types";

interface GenerateFormProps {
  onGenerate: (params: {
    prompt: string;
    provider: VideoProvider;
    model: string;
    aspectRatio: string;
    duration: number;
    negativePrompt: string;
  }) => void;
  isGenerating: boolean;
  hasApiKey: boolean;
}

const ASPECT_RATIOS = [
  { value: "16:9", label: "16:9 (Landscape)" },
  { value: "9:16", label: "9:16 (Portrait)" },
  { value: "1:1", label: "1:1 (Square)" },
];

export function GenerateForm({
  onGenerate,
  isGenerating,
  hasApiKey,
}: GenerateFormProps) {
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<VideoProvider>("replicate");
  const [model, setModel] = useState("ltx-2");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [duration, setDuration] = useState(5);
  const [negativePrompt, setNegativePrompt] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const currentProvider = PROVIDERS.find(
    (p: ProviderConfig) => p.key === provider
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || isGenerating || !hasApiKey) return;
    onGenerate({
      prompt: prompt.trim(),
      provider,
      model,
      aspectRatio,
      duration,
      negativePrompt,
    });
  }

  function handleProviderChange(newProvider: VideoProvider) {
    setProvider(newProvider);
    const providerConfig = PROVIDERS.find(
      (p: ProviderConfig) => p.key === newProvider
    );
    if (providerConfig && providerConfig.models.length > 0) {
      setModel(providerConfig.models[0].id);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Describe your video
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A majestic dragon flying over a mystical mountain landscape at sunset, cinematic lighting, epic scale..."
          rows={3}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-colors resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            Provider
          </label>
          <select
            value={provider}
            onChange={(e) =>
              handleProviderChange(e.target.value as VideoProvider)
            }
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-colors"
          >
            {PROVIDERS.map((p: ProviderConfig) => (
              <option key={p.key} value={p.key}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
            Model
          </label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-colors"
          >
            {currentProvider?.models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(() => {
        const selectedModel = currentProvider?.models.find((m) => m.id === model);
        if (!selectedModel) return null;
        return (
          <div className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900/30 p-2.5">
            {selectedModel.badge && (
              <span className="shrink-0 rounded-full bg-violet-600/20 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                {selectedModel.badge}
              </span>
            )}
            <p className="text-xs text-zinc-400">{selectedModel.description}</p>
          </div>
        );
      })()}

      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-300 transition-colors"
      >
        Advanced options
        {showAdvanced ? (
          <ChevronUp className="w-3 h-3" />
        ) : (
          <ChevronDown className="w-3 h-3" />
        )}
      </button>

      {showAdvanced && (
        <div className="space-y-3 rounded-lg border border-zinc-800 bg-zinc-900/30 p-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Aspect Ratio
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-1.5 text-sm text-zinc-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-colors"
              >
                {ASPECT_RATIOS.map((ar) => (
                  <option key={ar.value} value={ar.value}>
                    {ar.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">
                Duration (seconds)
              </label>
              <input
                type="number"
                min={2}
                max={10}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-1.5 text-sm text-zinc-100 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Negative Prompt
            </label>
            <input
              type="text"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="low quality, blurry, distorted..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-3 py-1.5 text-sm text-zinc-100 placeholder-zinc-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-colors"
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={!prompt.trim() || isGenerating || !hasApiKey}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-violet-600"
      >
        <Sparkles className="w-4 h-4" />
        {isGenerating ? "Generating..." : "Generate Video"}
      </button>

      {!hasApiKey && (
        <p className="text-xs text-amber-400 text-center">
          Enter an API key in the settings panel to start generating
        </p>
      )}
    </form>
  );
}
