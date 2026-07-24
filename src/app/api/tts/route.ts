import { NextRequest, NextResponse } from "next/server";

// ─────────────────────────────────────────────────────────────────────────────
//  TTS endpoint — converts a text input into a WAV audio stream using
//  z-ai-web-dev-sdk. Used by the "Écouter l'analyse" feature on each constat
//  card in audit-analysis.tsx.
//
//  POST /api/tts
//  body: { text: string; voice?: string; speed?: number }
//  returns: audio/wav binary stream
// ─────────────────────────────────────────────────────────────────────────────

// Minimal type for the ZAI SDK instance — we only call `audio.tts.create()`
interface ZAIInstance {
  audio: {
    tts: {
      create: (opts: {
        input: string;
        voice: string;
        speed: number;
        response_format: string;
        stream: boolean;
      }) => Promise<Response>;
    };
  };
}

const MAX_INPUT_LENGTH = 1024; // SDK hard limit
const ALLOWED_VOICES = new Set([
  "tongtong",
  "chuichui",
  "xiaochen",
  "jam",
  "kazi",
  "douji",
  "luodo",
]);

function prepareText(raw: string): string {
  // Collapse whitespace and trim — improves TTS quality
  let text = raw.replace(/\s+/g, " ").trim();
  // Hard cap at MAX_INPUT_LENGTH to avoid API errors
  if (text.length > MAX_INPUT_LENGTH) {
    text = text.slice(0, MAX_INPUT_LENGTH - 1).trimEnd() + "…";
  }
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body.text !== "string" || !body.text.trim()) {
      return NextResponse.json(
        { error: "Missing 'text' field in request body" },
        { status: 400 }
      );
    }

    const rawText: string = body.text;
    const voice: string =
      typeof body.voice === "string" && ALLOWED_VOICES.has(body.voice)
        ? body.voice
        : "tongtong";
    let speed: number =
      typeof body.speed === "number" && !Number.isNaN(body.speed)
        ? body.speed
        : 1.0;
    // Clamp speed into [0.5, 2.0]
    speed = Math.min(2.0, Math.max(0.5, speed));

    const text = prepareText(rawText);
    if (!text) {
      return NextResponse.json(
        { error: "Text is empty after preparation" },
        { status: 400 }
      );
    }

    // Dynamic import — z-ai-web-dev-sdk MUST run on the server only
    const ZAIModule = (await import("z-ai-web-dev-sdk")) as {
      default: { create: () => Promise<ZAIInstance> };
    };
    const ZAI = ZAIModule.default;
    const zai = await ZAI.create();

    const response = await zai.audio.tts.create({
      input: text,
      voice,
      speed,
      response_format: "wav",
      stream: false,
    });

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(new Uint8Array(arrayBuffer));

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": buffer.length.toString(),
        "Cache-Control": "public, max-age=86400, immutable",
      },
    });
  } catch (error) {
    console.error("[/api/tts] Error:", error);
    const message =
      error instanceof Error ? error.message : "TTS generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
