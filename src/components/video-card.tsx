"use client";

import { Download, AlertCircle, Loader2, Clock } from "lucide-react";
import type { VideoJob } from "@/lib/types";

interface VideoCardProps {
  job: VideoJob;
}

function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function VideoCard({ job }: VideoCardProps) {
  const isLoading = job.status === "starting" || job.status === "processing";
  const isFailed = job.status === "failed";
  const isComplete = job.status === "succeeded";

  return (
    <div className="group rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden transition-all hover:border-zinc-700">
      <div className="aspect-video relative bg-zinc-950 flex items-center justify-center">
        {isLoading && (
          <div className="flex flex-col items-center gap-3 text-zinc-400">
            <Loader2 className="w-8 h-8 animate-spin text-violet-400" />
            <span className="text-sm">
              {job.status === "starting"
                ? "Starting generation..."
                : "Generating video..."}
            </span>
          </div>
        )}
        {isFailed && (
          <div className="flex flex-col items-center gap-3 text-red-400 px-4 text-center">
            <AlertCircle className="w-8 h-8" />
            <span className="text-sm">{job.error || "Generation failed"}</span>
          </div>
        )}
        {isComplete && job.output && (
          <video
            src={job.output}
            controls
            className="w-full h-full object-contain"
            preload="metadata"
          />
        )}
      </div>
      <div className="p-3 space-y-2">
        <p className="text-sm text-zinc-300 line-clamp-2">{job.prompt}</p>
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>{formatTime(job.createdAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="capitalize">{job.provider}</span>
            {isComplete && job.output && (
              <a
                href={job.output}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-400 hover:text-violet-300 transition-colors"
                title="Download video"
              >
                <Download className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
