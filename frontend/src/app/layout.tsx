import type { Metadata } from "next";
import "./globals.css";
import { AnalysisProvider } from "./context";

export const metadata: Metadata = {
  title: "ResearchMind AI",
  description: "Agentic Multi-Agent Research Intelligence Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased dark"
    >
      <body className="min-h-full bg-slate-950 text-slate-100 flex flex-col">
        <AnalysisProvider>
          {children}
        </AnalysisProvider>
      </body>
    </html>
  );
}
