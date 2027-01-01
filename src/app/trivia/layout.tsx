import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Monogram } from "@/components/Monogram";
import { couple, event } from "@/content";
import "./trivia.css";
import "./choices.css";

export const metadata: Metadata = {
  title: couple.names + " · Wedding trivia",
  robots: { index: false, follow: false },
};

export default function TriviaLayout({ children }: { children: React.ReactNode }) {
  if (process.env.VERCEL_ENV !== "preview" && process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="quiz wine-depth">
      <header className="quiz-header">
        <Link href="/" aria-label="Wedding home"><Monogram size={40} />{couple.names}</Link>
        <span className="mono-caps">{event.dateNumerals}</span>
      </header>
      {children}
    </main>
  );
}
