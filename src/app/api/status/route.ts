import { NextRequest } from "next/server";
import {
  checkReplicateStatus,
  checkFalStatus,
  type VideoProvider,
} from "@/lib/providers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get("id");
    const provider = searchParams.get("provider") as VideoProvider | null;
    const apiKey = searchParams.get("apiKey");

    if (!id || !provider || !apiKey) {
      return Response.json(
        { error: "Missing required params: id, provider, apiKey" },
        { status: 400 }
      );
    }

    let result;
    if (provider === "replicate") {
      result = await checkReplicateStatus(id, apiKey);
    } else if (provider === "fal") {
      result = await checkFalStatus(id, apiKey);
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
