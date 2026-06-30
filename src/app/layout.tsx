import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scribely — AI Writing Assistant",
  description: "Fix grammar and improve your writing using your own Groq, OpenAI, Anthropic, or OpenRouter API key.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
