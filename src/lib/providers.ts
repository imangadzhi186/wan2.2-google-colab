import Replicate from "replicate";

export type VideoProvider = "replicate" | "fal";

export interface GenerateVideoParams {
  prompt: string;
  provider: VideoProvider;
  model?: string;
  aspectRatio?: string;
  duration?: number;
  negativePrompt?: string;
  apiKey: string;
}

export interface VideoGenerationResult {
  id: string;
  status: "starting" | "processing" | "succeeded" | "failed";
  output?: string;
  error?: string;
}

const REPLICATE_MODELS: Record<string, string> = {
  "ltx-2": "lightricks/ltx-2-distilled",
  "wan-2.2": "wan-video/wan-2.2-t2v-fast",
  "mochi-1": "genmoai/mochi-1",
};

function buildReplicateInput(
  params: GenerateVideoParams,
  modelKey: string
): Record<string, unknown> {
  const input: Record<string, unknown> = {
    prompt: params.prompt,
  };

  if (modelKey === "ltx-2") {
    if (params.duration) input.duration = params.duration;
    input.generate_audio = true;
    if (params.aspectRatio === "9:16") {
      input.resolution = "768x1360";
    }
  } else if (modelKey === "wan-2.2") {
    if (params.aspectRatio) {
      input.aspect_ratio = params.aspectRatio === "1:1" ? "16:9" : params.aspectRatio;
    }
  } else if (modelKey === "mochi-1") {
    // Mochi 1 accepts prompt and optional seed
  }

  return input;
}

export async function generateWithReplicate(
  params: GenerateVideoParams
): Promise<VideoGenerationResult> {
  const replicate = new Replicate({ auth: params.apiKey });

  const modelKey = params.model && REPLICATE_MODELS[params.model]
    ? params.model
    : "ltx-2";

  const modelId = REPLICATE_MODELS[modelKey];
  const input = buildReplicateInput(params, modelKey);

  const prediction = await replicate.predictions.create({
    model: modelId,
    input,
  });

  return {
    id: prediction.id,
    status: prediction.status as VideoGenerationResult["status"],
    output: undefined,
    error: prediction.error as string | undefined,
  };
}

export async function checkReplicateStatus(
  id: string,
  apiKey: string
): Promise<VideoGenerationResult> {
  const replicate = new Replicate({ auth: apiKey });
  const prediction = await replicate.predictions.get(id);

  let output: string | undefined;
  if (prediction.output) {
    if (typeof prediction.output === "string") {
      output = prediction.output;
    } else if (Array.isArray(prediction.output) && prediction.output.length > 0) {
      output = prediction.output[0] as string;
    }
  }

  return {
    id: prediction.id,
    status: prediction.status as VideoGenerationResult["status"],
    output,
    error: prediction.error as string | undefined,
  };
}

export async function generateWithFal(
  params: GenerateVideoParams
): Promise<VideoGenerationResult> {
  const modelId = "fal-ai/wan/v2.7/text-to-video";

  const body: Record<string, unknown> = {
    prompt: params.prompt,
  };

  if (params.aspectRatio) {
    body.aspect_ratio = params.aspectRatio;
  }
  if (params.duration) {
    body.duration = String(params.duration);
  }
  if (params.negativePrompt) {
    body.negative_prompt = params.negativePrompt;
  }

  const response = await fetch(`https://queue.fal.run/${modelId}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`fal.ai API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();

  return {
    id: data.request_id,
    status: "processing",
  };
}

export async function checkFalStatus(
  requestId: string,
  apiKey: string
): Promise<VideoGenerationResult> {
  const statusUrl = `https://queue.fal.run/fal-ai/wan/v2.7/text-to-video/requests/${requestId}/status`;

  const statusResponse = await fetch(statusUrl, {
    headers: { Authorization: `Key ${apiKey}` },
  });

  if (!statusResponse.ok) {
    throw new Error(`fal.ai status check failed: ${statusResponse.status}`);
  }

  const statusData = await statusResponse.json();

  if (statusData.status === "COMPLETED") {
    const resultUrl = `https://queue.fal.run/fal-ai/wan/v2.7/text-to-video/requests/${requestId}`;
    const resultResponse = await fetch(resultUrl, {
      headers: { Authorization: `Key ${apiKey}` },
    });

    if (!resultResponse.ok) {
      throw new Error(`fal.ai result fetch failed: ${resultResponse.status}`);
    }

    const resultData = await resultResponse.json();
    const videoUrl = resultData?.video?.url;

    return {
      id: requestId,
      status: "succeeded",
      output: videoUrl,
    };
  }

  if (statusData.status === "FAILED") {
    return {
      id: requestId,
      status: "failed",
      error: statusData.error || "Video generation failed",
    };
  }

  return {
    id: requestId,
    status: "processing",
  };
}
