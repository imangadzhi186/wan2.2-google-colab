import { NextRequest } from "next/server";
import {
  generateWithReplicate,
  generateWithFal,
  type VideoProvider,
} from "@/lib/providers";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      prompt,
      provider,
      model,
      aspectRatio,
      duration,
      negativePrompt,
      apiKey,
    } = body as {
      prompt: string;
      provider: VideoProvider;
      model?: string;
      aspectRatio?: string;
      duration?: number;
      negativePrompt?: string;
      apiKey: string;
    };

    if (!prompt || !provider || !apiKey) {
      return Response.json(
        { error: "Missing required fields: prompt, provider, apiKey" },
        { status: 400 }
      );
    }

    const params = {
      prompt,
      provider,
      model,
      aspectRatio,
      duration,
      negativePrompt,
      apiKey,
    };

    let result;
    if (provider === "replicate") {
      result = await generateWithReplicate(params);
    } else if (provider === "fal") {
      result = await generateWithFal(params);
    } else {
      return Response.json(
        { error: `Unsupported provider: ${provider}` },
        { status: 400 }
      );
    }

    return Response.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unknown error occurred";
    return Response.json({ error: message }, { status: 500 });
  }
}
