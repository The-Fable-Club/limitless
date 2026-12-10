"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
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
  const [open, setOpen] = useState(false);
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
        solid || open ? "border-rs-surface-2! bg-rs-bg/95 backdrop-blur" : "border-transparent! bg-transparent",
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-6">
        {/* phones: the section links fold into a menu */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="lx-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="-ml-2 grid size-9 place-items-center text-rs-hdr transition-colors duration-150 hover:text-rs-brand md:hidden"
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
        <nav aria-label="Sections" className="-ml-3 hidden items-center md:flex">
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
      {open && (
        <nav id="lx-menu" aria-label="Sections menu" className="border-t border-rs-surface-2! px-6 pb-4 md:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-rs-surface-2! py-3.5 font-lx-mono text-[15px] text-rs-hdr transition-colors duration-150 hover:text-rs-brand"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex gap-2">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`The Fable Club on ${s.label}`}
                className="grid size-9 place-items-center text-rs-hdr hover:text-rs-brand"
              >
                <SocialIcon label={s.label} className="size-[18px]" />
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
