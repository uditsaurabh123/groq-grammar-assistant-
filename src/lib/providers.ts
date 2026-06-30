export type ProviderId = "groq" | "openai" | "anthropic" | "openrouter";

export interface ProviderConfig {
  id: ProviderId;
  label: string;
  defaultModel: string;
  models: string[];
  keyPlaceholder: string;
  keyHelpUrl: string;
}

export const PROVIDERS: Record<ProviderId, ProviderConfig> = {
  groq: {
    id: "groq",
    label: "Groq",
    defaultModel: "llama-3.3-70b-versatile",
    models: [
      "llama-3.3-70b-versatile",
      "llama-3.1-8b-instant",
      "mixtral-8x7b-32768",
      "gemma2-9b-it",
    ],
    keyPlaceholder: "gsk_...",
    keyHelpUrl: "https://console.groq.com/keys",
  },
  openai: {
    id: "openai",
    label: "OpenAI",
    defaultModel: "gpt-4o-mini",
    models: ["gpt-4o-mini", "gpt-4o", "gpt-4.1-mini"],
    keyPlaceholder: "sk-...",
    keyHelpUrl: "https://platform.openai.com/api-keys",
  },
  anthropic: {
    id: "anthropic",
    label: "Anthropic",
    defaultModel: "claude-sonnet-4-6",
    models: ["claude-sonnet-4-6", "claude-haiku-4-5-20251001"],
    keyPlaceholder: "sk-ant-...",
    keyHelpUrl: "https://console.anthropic.com/settings/keys",
  },
  openrouter: {
    id: "openrouter",
    label: "OpenRouter",
    defaultModel: "meta-llama/llama-3.3-70b-instruct",
    models: [
      "meta-llama/llama-3.3-70b-instruct",
      "openai/gpt-4o-mini",
      "anthropic/claude-3.5-haiku",
    ],
    keyPlaceholder: "sk-or-...",
    keyHelpUrl: "https://openrouter.ai/keys",
  },
};

export type Mode = "grammar" | "improve" | "concise" | "formal" | "friendly";

export const MODES: { id: Mode; label: string; description: string }[] = [
  { id: "grammar", label: "Fix Grammar", description: "Correct spelling, grammar, and punctuation only." },
  { id: "improve", label: "Improve Writing", description: "Enhance clarity, flow, and word choice." },
  { id: "concise", label: "Make Concise", description: "Shorten while preserving meaning." },
  { id: "formal", label: "Formal Tone", description: "Rewrite in a more formal, professional tone." },
  { id: "friendly", label: "Friendly Tone", description: "Rewrite in a warmer, more casual tone." },
];

export function buildPrompt(mode: Mode, text: string): { system: string; user: string } {
  const base =
    "You are a professional writing assistant. You will be given a piece of text. " +
    "Return ONLY the revised text with no preamble, no explanation, no quotation marks, and no markdown formatting.";

  const instructions: Record<Mode, string> = {
    grammar:
      base +
      " Fix only spelling mistakes, grammar errors, and punctuation. Do not change the meaning, tone, or style. Keep the wording as close to the original as possible.",
    improve:
      base +
      " Improve clarity, flow, word choice, and sentence structure while preserving the original meaning, tone, and intent.",
    concise:
      base +
      " Rewrite the text to be more concise and to the point, removing redundancy, while preserving the original meaning.",
    formal:
      base +
      " Rewrite the text in a more formal, professional tone suitable for business or academic contexts, preserving the original meaning.",
    friendly:
      base +
      " Rewrite the text in a warmer, friendlier, more conversational tone, preserving the original meaning.",
  };

  return { system: instructions[mode], user: text };
}
