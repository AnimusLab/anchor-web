import Link from "next/link";
import type { ReactNode } from "react";
import { LEGAL } from "@/lib/legal/config";

export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-white dark:bg-[#09090C] text-slate-900 dark:text-slate-100 px-6 py-24">
      <article className="max-w-3xl mx-auto space-y-4 text-sm leading-relaxed">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Last updated: {LEGAL.updated}. Operated by {LEGAL.operator}.
        </p>
        {intro && <p>{intro}</p>}
        {children}
        <nav
          aria-label="Legal pages"
          className="pt-8 flex flex-wrap gap-x-5 gap-y-2 text-slate-600 dark:text-slate-400"
        >
          <Link href="/" className="underline">Home</Link>
          <Link href="/terms" className="underline">Terms of Service</Link>
          <Link href="/privacy" className="underline">Privacy Policy</Link>
          <Link href="/refund" className="underline">Refund &amp; Cancellation</Link>
          <Link href="/contact" className="underline">Contact</Link>
        </nav>
      </article>
    </main>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-bold pt-4">{title}</h2>
      {children}
    </section>
  );
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc pl-6 space-y-1">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
