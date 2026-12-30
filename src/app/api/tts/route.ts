import { NextResponse } from "next/server";

/**
 * Google Gemini narration for pages that have no recorded audio
 * (partner books without source narration). Narrator voice: Kore
 * (see docs/voices.md). Needs GEMINI_API_KEY in the server env;
 * without it returns 503 and the reader falls back to browser TTS.
 */
export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return NextResponse.json({ error: "tts-not-configured" }, { status: 503 });
  let text = "";
  try {
    const body = (await request.json()) as { text?: unknown };
    if (typeof body.text === "string") text = body.text.trim();
  } catch { /* invalid json */ }
  if (!text || text.length > 1200) {
    return NextResponse.json({ error: "bad-text" }, { status: 400 });
  }
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Say warmly in Hebrew, like a kind storyteller for children: ${text}` }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } },
        },
      }),
    },
  );
  if (!res.ok) return NextResponse.json({ error: "tts-failed" }, { status: 502 });
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { inlineData?: { data?: string } }[] } }[];
  };
  const b64 = data.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!b64) return NextResponse.json({ error: "tts-empty" }, { status: 502 });
  const pcm = Buffer.from(b64, "base64");
  // Wrap raw 24kHz 16-bit mono PCM in a WAV header.
  const header = Buffer.alloc(44);
  header.write("RIFF", 0); header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8); header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(24000, 24); header.writeUInt32LE(48000, 28);
  header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write("data", 36); header.writeUInt32LE(pcm.length, 40);
  return new NextResponse(Buffer.concat([header, pcm]), {
    headers: { "Content-Type": "audio/wav", "Cache-Control": "private, max-age=86400" },
  });
}
