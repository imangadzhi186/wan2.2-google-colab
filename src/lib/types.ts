export type VideoProvider = "replicate" | "fal";

export interface VideoJob {
  id: string;
  prompt: string;
  provider: VideoProvider;
  model?: string;
  status: "starting" | "processing" | "succeeded" | "failed";
  output?: string;
  error?: string;
  createdAt: number;
}

export interface ModelConfig {
  id: string;
  name: string;
  description: string;
  badge?: string;
}

export interface ProviderConfig {
  name: string;
  key: VideoProvider;
  description: string;
  models: ModelConfig[];
  apiKeyUrl: string;
}

export const PROVIDERS: ProviderConfig[] = [
  {
    name: "Replicate",
    key: "replicate",
    description: "Run open-source AI video models via API",
    models: [
      {
        id: "ltx-2",
        name: "LTX-2 Distilled",
        description: "First open-source audio-video model. Generates 1080p video with synchronized sound.",
        badge: "Audio + Video",
      },
      {
        id: "wan-2.2",
        name: "Wan 2.2 Fast",
        description: "Alibaba's fast text-to-video model. ~30s generation, $0.05/video.",
        badge: "Fast & Cheap",
      },
      {
        id: "mochi-1",
        name: "Mochi 1",
        description: "By Genmo. 10B param model with high-fidelity motion and strong prompt adherence.",
        badge: "High Fidelity",
      },
    ],
    apiKeyUrl: "https://replicate.com/account/api-tokens",
  },
  {
    name: "fal.ai",
    key: "fal",
    description: "Fast inference platform with Wan 2.7 and more",
    models: [
      {
        id: "wan-2.7",
        name: "Wan 2.7",
        description: "Latest Wan model with audio generation support, up to 1080p 15s.",
      },
    ],
    apiKeyUrl: "https://fal.ai/dashboard/keys",
  },
];
