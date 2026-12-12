import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { WIDE, WordmarkSvg } from "@/components/limitless/wordmark";
import { REGISTER_URL } from "@/lib/content";

// Any wrong link lands here: the page's own dark field and wordmark, and two ways back.
export const metadata: Metadata = { title: { absolute: "Page not found — Limitless" } };

export default function NotFound() {
  return (
    <main
      data-limitless
      className="flex min-h-dvh flex-col items-center justify-center bg-rs-field px-6 py-20 text-center font-lx-mono text-rs-text antialiased"
    >
      <WordmarkSvg lines={WIDE} className="h-auto w-full max-w-sm opacity-90" />
      <p className="mt-12 text-sm tracking-[0.12em] text-rs-brand uppercase">404</p>
      <h1 className="mt-3 font-lx-sans text-3xl font-semibold tracking-tight md:text-4xl">This page is out of bounds.</h1>
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-rs-muted">
        The link may be old or mistyped. Everything about Limitless is on the main page.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-2 bg-rs-brand px-4 text-[15px] font-medium text-rs-brand-ink transition-colors duration-150 hover:bg-rs-hover"
        >
          <ArrowLeft className="size-[18px]" aria-hidden /> Back to Limitless
        </Link>
        <a
          href={REGISTER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 bg-rs-surface-2/70 px-4 text-[15px] font-medium text-rs-text shadow-[0_0_0_1px_rgb(255_255_255/0.12)] transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgb(255_255_255/0.25)]"
        >
          <ArrowUpRight className="size-[18px]" aria-hidden /> Register on EventHub
        </a>
      </div>
    </main>
  );
}
