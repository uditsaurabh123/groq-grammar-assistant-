"use client";

import { useMemo, useState } from "react";
import { MODES, Mode, PROVIDERS, ProviderId } from "@/lib/providers";
import { useSettings } from "@/lib/useSettings";

export default function Home() {
  const { settings, setSettings, loaded } = useSettings();
  const [showSettings, setShowSettings] = useState(false);
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [mode, setMode] = useState<Mode>("grammar");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const providerConfig = PROVIDERS[settings.provider];
  const currentKey = settings.apiKeys[settings.provider] || "";

  const wordCount = useMemo(
    () => (text.trim() ? text.trim().split(/\s+/).length : 0),
    [text]
  );

  function handleProviderChange(id: ProviderId) {
    setSettings((s) => ({
      ...s,
      provider: id,
      model: PROVIDERS[id].defaultModel,
    }));
  }

  function handleKeyChange(value: string) {
    setSettings((s) => ({
      ...s,
      apiKeys: { ...s.apiKeys, [s.provider]: value },
    }));
  }

  async function handleRun() {
    setError(null);
    if (!currentKey.trim()) {
      setError(`Add your ${providerConfig.label} API key in Settings first.`);
      setShowSettings(true);
      return;
    }
    if (!text.trim()) {
      setError("Type or paste some text first.");
      return;
    }
    setLoading(true);
    setResult("");
    try {
      const res = await fetch("/api/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: settings.provider,
          apiKey: currentKey,
          model: settings.model,
          text,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data.result);
      }
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function applyResult() {
    setText(result);
    setResult("");
  }

  if (!loaded) return null;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold">
              S
            </div>
            <span className="text-lg font-semibold">Scribely</span>
            <span className="text-xs text-neutral-400 ml-1 hidden sm:inline">
              AI writing assistant — bring your own key
            </span>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-2 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-100"
          >
            <span>{providerConfig.label}</span>
            <span className="text-neutral-400">·</span>
            <span className={currentKey ? "text-emerald-600" : "text-red-500"}>
              {currentKey ? "Key set" : "No key"}
            </span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex flex-wrap gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              title={m.description}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                mode === m.id
                  ? "bg-emerald-600 text-white"
                  : "bg-white text-neutral-600 border border-neutral-300 hover:bg-neutral-100"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-500">Your text</span>
              <span className="text-xs text-neutral-400">{wordCount} words</span>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste or write your text here..."
              className="h-80 w-full resize-none rounded-md border-0 text-[15px] leading-relaxed text-neutral-800 focus:outline-none focus:ring-0"
            />
            <div className="mt-3 flex items-center justify-between">
              <button
                onClick={() => setText("")}
                className="text-xs text-neutral-400 hover:text-neutral-600"
              >
                Clear
              </button>
              <button
                onClick={handleRun}
                disabled={loading}
                className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? "Working..." : MODES.find((m) => m.id === mode)?.label}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-500">Result</span>
              {result && (
                <button
                  onClick={() => navigator.clipboard.writeText(result)}
                  className="text-xs text-neutral-400 hover:text-neutral-600"
                >
                  Copy
                </button>
              )}
            </div>
            <div className="h-80 overflow-y-auto whitespace-pre-wrap text-[15px] leading-relaxed text-neutral-800">
              {error ? (
                <span className="text-red-500">{error}</span>
              ) : result ? (
                result
              ) : (
                <span className="text-neutral-300">
                  Your revised text will appear here.
                </span>
              )}
            </div>
            {result && (
              <div className="mt-3 flex justify-end">
                <button
                  onClick={applyResult}
                  className="rounded-md border border-emerald-600 px-4 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
                >
                  Use this version
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
          onClick={() => setShowSettings(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h2 className="mb-4 text-lg font-semibold">AI Provider Settings</h2>

            <label className="mb-1 block text-sm font-medium text-neutral-600">
              Provider
            </label>
            <div className="mb-4 grid grid-cols-2 gap-2">
              {Object.values(PROVIDERS).map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleProviderChange(p.id)}
                  className={`rounded-md border px-3 py-2 text-sm ${
                    settings.provider === p.id
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-neutral-300 text-neutral-600 hover:bg-neutral-50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label className="mb-1 block text-sm font-medium text-neutral-600">
              Model
            </label>
            <select
              value={settings.model}
              onChange={(e) => setSettings((s) => ({ ...s, model: e.target.value }))}
              className="mb-4 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            >
              {providerConfig.models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <label className="mb-1 block text-sm font-medium text-neutral-600">
              {providerConfig.label} API Key
            </label>
            <input
              type="password"
              value={currentKey}
              onChange={(e) => handleKeyChange(e.target.value)}
              placeholder={providerConfig.keyPlaceholder}
              className="mb-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            />
            <a
              href={providerConfig.keyHelpUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-emerald-600 hover:underline"
            >
              Get a {providerConfig.label} API key →
            </a>

            <p className="mt-4 text-xs text-neutral-400">
              Your key is stored only in this browser&apos;s local storage and sent
              directly to our server only to relay your request to {providerConfig.label}.
              It is never saved on our servers.
            </p>

            <button
              onClick={() => setShowSettings(false)}
              className="mt-5 w-full rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
