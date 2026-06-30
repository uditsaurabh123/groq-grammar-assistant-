import { NextRequest, NextResponse } from "next/server";
import { buildPrompt, Mode, ProviderId } from "@/lib/providers";

export const runtime = "nodejs";

interface RequestBody {
  provider: ProviderId;
  apiKey: string;
  model: string;
  text: string;
  mode: Mode;
}

export async function POST(req: NextRequest) {
  let body: RequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { provider, apiKey, model, text, mode } = body;

  if (!apiKey || !apiKey.trim()) {
    return NextResponse.json({ error: "Missing API key." }, { status: 400 });
  }
  if (!text || !text.trim()) {
    return NextResponse.json({ error: "Missing text to process." }, { status: 400 });
  }

  const { system, user } = buildPrompt(mode, text);

  try {
    let result: string;

    if (provider === "groq" || provider === "openai" || provider === "openrouter") {
      const baseUrl =
        provider === "groq"
          ? "https://api.groq.com/openai/v1/chat/completions"
          : provider === "openai"
          ? "https://api.openai.com/v1/chat/completions"
          : "https://openrouter.ai/api/v1/chat/completions";

      const res = await fetch(baseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          temperature: 0.3,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || `Provider error (${res.status})` },
          { status: res.status }
        );
      }
      result = data?.choices?.[0]?.message?.content ?? "";
    } else if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 2000,
          system,
          messages: [{ role: "user", content: user }],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json(
          { error: data?.error?.message || `Provider error (${res.status})` },
          { status: res.status }
        );
      }
      result = data?.content?.map((c: { text?: string }) => c.text || "").join("") ?? "";
    } else {
      return NextResponse.json({ error: "Unknown provider." }, { status: 400 });
    }

    return NextResponse.json({ result: result.trim() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error contacting provider.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
