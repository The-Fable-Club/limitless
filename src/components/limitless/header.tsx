"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SocialIcon } from "@/components/social-icon";
import { cn } from "@/lib/utils";

// Fixed top bar, after omarchy.org: transparent over the hero, solid once scrolled.
export function LxHeader({
  links,
  socials,
  register,
}: {
  links: { href: string; label: string }[];
  socials: { label: string; href: string }[];
  register: string;
}) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ease-out",
        solid ? "border-rs-surface-2! bg-rs-bg/95 backdrop-blur" : "border-transparent! bg-transparent",
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-6">
        <a href="#top" aria-label="Limitless, back to top" className="mr-3 grid size-[22px] shrink-0 grid-cols-3 grid-rows-3 gap-px">
          {/* a tiny pixel L */}
          {[1, 0, 0, 1, 0, 0, 1, 1, 1].map((on, i) => (
            <span key={i} className={on ? "bg-rs-brand" : ""} />
          ))}
        </a>
        <nav aria-label="Sections" className="hidden items-center md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="px-3 py-1.5 font-lx-mono text-sm text-rs-hdr transition-colors duration-150 hover:text-rs-brand"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`The Fable Club on ${s.label}`}
              className="hidden size-8 place-items-center text-rs-hdr transition-colors duration-150 hover:text-rs-brand sm:grid"
            >
              <SocialIcon label={s.label} className="size-[18px]" />
            </a>
          ))}
          <a
            href={register}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-2 inline-flex h-[31px] items-center gap-1.5 bg-rs-brand px-4 font-lx-mono text-sm font-medium text-rs-brand-ink transition-colors duration-150 hover:bg-rs-hover"
          >
            Register <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        </div>
      </div>
    </header>
  );
}
