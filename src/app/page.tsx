import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Briefcase,
  Building2,
  Clock,
  Gift,
  Mail,
  Phone,
  ShieldCheck,
  Trophy,
  Users,
  Wrench,
} from "lucide-react";
import { LxHeader } from "@/components/limitless/header";
import { PixelField } from "@/components/limitless/pixel-field";
import { STACKED, WIDE, WordmarkSvg } from "@/components/limitless/wordmark";
import { getContent } from "@/lib/content";
import { CLUB_URL, pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

// Limitless, the club's hackathon, as a standalone site (limitless.thefableclub.com; the same
// page also lives at thefableclub.com/limitless) in the style of omarchy.org
// (Ristretto theme). Facts come from the organisers and the official poster
// (December 2026); the schedule times and rules are a general plan. Change it here.

export const metadata: Metadata = {
  ...pageMeta(
    "Limitless",
    "Limitless: bound by concept, unbound by imagination. A free 24-hour open innovation AI hackathon by The Fable Club at Kamaraj Auditorium, VIT Chennai, 7–8 January 2027. Teams of 2–4.",
    "/",
  ),
  // the title template only reaches child pages, and this page sits at the root
  title: "Limitless — The Fable Club",
};
export const viewport: Viewport = { themeColor: "#2c2525" };

const REGISTER = "https://eventhubcc.vit.ac.in/EventHub/";
const VENUE = "Kamaraj Auditorium";

const nav = [
  { href: "#about", label: "About" },
  { href: "#tracks", label: "Tracks" },
  { href: "#rewards", label: "Rewards" },
  { href: "#schedule", label: "Schedule" },
  { href: "#faq", label: "FAQ" },
];

const figures = [
  { icon: Clock, v: "24 hours", d: "of building, offline and in person" },
  { icon: Users, v: "2–4", d: "people per team" },
  { icon: Gift, v: "Free", d: "entry, with perks for registering" },
];

const tracks = [
  { icon: Bot, t: "AI and agents", d: "Models that reason, use tools and act on their own." },
  { icon: Wrench, t: "Dev tools", d: "Things that make building software faster and nicer." },
  { icon: Building2, t: "B2B", d: "Products that teams and businesses would pay for." },
  { icon: ShieldCheck, t: "Security", d: "Finding, fixing and preventing weak spots." },
];

// Value per member, as on the poster.
const rewards = [
  { t: "Winning team", v: "₹94,600", d: ["ElevenLabs Pro · 3 months", "CodeCrafters VIP · 2 years", "₹10,000 cash prize for the full team"] },
  { t: "Runner-up team", v: "₹33,480", d: ["CodeCrafters VIP · 1 year", "₹5,000 cash prize for the full team"] },
  { t: "Third team", v: "₹16,740", d: ["CodeCrafters VIP · 6 months"] },
  { t: "Special: best team using ElevenLabs", v: "₹83,490", d: ["ElevenLabs Scale · 3 months"] },
];

const perks = [
  { t: "First 50 registrations", v: "₹13,940", d: "ElevenLabs Creator · 1 month, n8n Pro · 1 month, Interview Cake · 1 course" },
  { t: "First 250 registrations", v: "₹9,290", d: "ElevenLabs Creator · 1 month, n8n Pro · 1 month" },
  { t: "Every registration", v: "₹2,050", d: "ElevenLabs Creator · 1 month" },
];

const internships = [
  { name: "Shiv NxtGen Technologies", href: "https://shivnextgentech.in" },
  { name: "8Queens", href: "https://www.8queens.com" },
];

const criteria = [
  { t: "Innovation", d: "How new the idea or the approach is." },
  { t: "Technical depth", d: "How much real engineering is behind it." },
  { t: "Impact", d: "Who it helps and how much." },
  { t: "Demo", d: "Whether it works, shown live." },
];

const schedule = [
  {
    day: "Thursday 7 January",
    items: [
      ["08:30", "Check-in"],
      ["09:30", "Opening and briefing"],
      ["10:00", "Hacking starts"],
      ["18:00", "Checkpoint: progress review"],
    ],
  },
  {
    day: "Friday 8 January",
    items: [
      ["00:00", "Midnight checkpoint"],
      ["10:00", "Hacking ends, submissions close"],
      ["10:30", "Demos to the judges"],
      ["13:00", "Results and closing"],
    ],
  },
];

// Marks: n8n, ElevenLabs and CodeCrafters from Simple Icons (CC0); Interview Cake's cake from its
// site icon. Shown as masks so they take the page's colours (public/sponsors).
const sponsors = [
  { name: "n8n", href: "https://n8n.io", mark: "/sponsors/n8n.svg" },
  { name: "ElevenLabs", href: "https://elevenlabs.io", mark: "/sponsors/elevenlabs.svg" },
  { name: "CodeCrafters", href: "https://codecrafters.io", mark: "/sponsors/codecrafters.svg" },
  { name: "Interview Cake", href: "https://www.interviewcake.com", mark: "/sponsors/interviewcake.png" },
];

const rules = [
  "Teams of 2 to 4. Every member registers and is present at the venue.",
  "Build everything during the 24 hours. Open-source libraries, APIs and AI tools are fine; projects made before the event are not.",
  "Submit before hacking ends: a code repository link and a short description.",
  "Every team demos live to the judges, who score innovation, technical depth, impact and the demo, 25 points each.",
  "Be respectful to everyone and follow VIT Chennai’s code of conduct.",
  "The organisers’ and judges’ decisions are final.",
];

const students = [
  { name: "Shree Devi S", phone: "9043057348" },
  { name: "S Tharun Parykshyt", phone: "7550172072" },
];
const faculty = ["Dr. J. Omana", "Dr. Jeipratha PN"];

const faq: { q: string; a: ReactNode }[] = [
  { q: "Who can take part?", a: "Students, in teams of 2 to 4." },
  { q: "Does it cost anything?", a: "No. Entry is free." },
  { q: "Is it online?", a: `No. It is offline: 24 hours in person at ${VENUE}, VIT Chennai, 7–8 January 2027.` },
  { q: "How do I register?", a: "On VIT Chennai’s EventHub. An Unstop listing is not confirmed yet." },
  { q: "What can I build?", a: "Anything: it is an open innovation AI hackathon. The tracks are there to help you pick a direction." },
  {
    q: "Do I get anything just for registering?",
    a: "Yes. Every registration gets ElevenLabs Creator for a month. The first 250 also get n8n Pro for a month, and the first 50 also get an Interview Cake course.",
  },
  {
    q: "What are the rules?",
    a: (
      <ul className="list-disc space-y-1.5 pl-5 marker:text-rs-brand">
        {rules.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    ),
  },
  {
    q: "What should I bring?",
    a: "Your laptop and charger, an extension board, your college ID card, a water bottle, any hardware your project needs, and your own food and snacks.",
  },
  { q: "Will there be food?", a: "No, food will not be provided. Plan your meals and bring your own snacks and water." },
  { q: "Who do I contact?", a: "The student coordinators, Shree Devi S (9043057348) and S Tharun Parykshyt (7550172072)." },
];

/* ---------- pieces, after omarchy.org ---------- */

const card = "bg-rs-surface shadow-[0_0_0_1px_rgb(255_255_255/0.07)] transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgb(255_255_255/0.13)]";
const btnPrimary =
  "inline-flex h-10 items-center gap-2 bg-rs-brand px-4 font-lx-mono text-[15px] font-medium text-rs-brand-ink transition-colors duration-150 hover:bg-rs-hover";
const btnOutline =
  "inline-flex h-10 items-center gap-2 bg-rs-surface-2/70 px-4 font-lx-mono text-[15px] font-medium text-rs-text shadow-[0_0_0_1px_rgb(255_255_255/0.12)] transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgb(255_255_255/0.25)]";
const textLink =
  "inline-flex items-center gap-2 font-lx-mono text-sm text-rs-text underline decoration-rs-line underline-offset-[6px] transition-colors duration-150 hover:text-rs-brand hover:decoration-rs-brand";

function Section({
  id,
  title,
  lede,
  action,
  deep,
  children,
}: {
  id: string;
  title: string;
  lede?: string;
  action?: ReactNode;
  deep?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={cn("scroll-mt-14 border-t", deep ? "bg-rs-deep" : "bg-rs-bg")}>
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-2xl">
            <h2 id={`${id}-h`} className="font-lx-sans text-3xl font-semibold tracking-tight text-rs-text md:text-[2rem]">
              {title}
            </h2>
            {lede && <p className="mt-4 font-lx-mono text-[15px] leading-relaxed text-rs-text/90">{lede}</p>}
          </div>
          {action}
        </div>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

/* ---------- page ---------- */

export default async function LimitlessPage() {
  const { club } = await getContent();
  const socials = club.socials.filter((s) => ["Instagram", "LinkedIn", "GitHub"].includes(s.label));

  return (
    <div
      data-limitless
      className="min-h-dvh bg-rs-bg font-lx-mono text-rs-text antialiased [--border:var(--color-rs-surface-2)] selection:bg-[#403e41] selection:text-rs-text"
    >
      <LxHeader links={nav} socials={socials} register={REGISTER} />

      <main id="top">
        {/* ---------- hero: the pixel field ---------- */}
        <section data-hero className="relative flex min-h-svh flex-col overflow-hidden bg-[#181414] pt-14 select-none">
          <PixelField />
          <div className="pointer-events-none relative flex flex-1 flex-col items-center px-6 pb-16">
            <div className="flex-1" />
            <a
              href={REGISTER}
              target="_blank"
              rel="noopener noreferrer"
              style={{ "--stagger": 0 } as CSSProperties}
              className="lx-rise pointer-events-auto mb-12 inline-flex max-w-full items-center gap-2 border border-rs-brand/45! bg-[#181414]/80 px-4 py-1.5 text-center font-lx-mono text-[13px] text-rs-brand transition-colors duration-150 hover:bg-rs-brand/10 sm:text-sm"
            >
              Registrations are open · the first 50 get ₹13,940 in perks
              <ArrowRight className="size-4 shrink-0" aria-hidden />
            </a>

            <div className="w-[88%] max-w-4xl">
              <WordmarkSvg measure lines={WIDE} className="hidden h-auto w-full sm:block [[data-painted]_&]:invisible" />
              <WordmarkSvg measure lines={STACKED} className="h-auto w-full sm:hidden [[data-painted]_&]:invisible" />
            </div>

            <div className="pointer-events-auto mt-12 flex w-full max-w-2xl flex-col items-center text-center">
              <h1 style={{ "--stagger": 1 } as CSSProperties} className="lx-rise font-lx-mono text-2xl font-medium tracking-tight text-balance text-rs-text sm:text-3xl">
                <span className="sr-only">Limitless: </span>
                Bound by concept. <span className="text-rs-brand">Unbound by imagination.</span>
              </h1>
              <p style={{ "--stagger": 2 } as CSSProperties} className="lx-rise mt-6 font-lx-mono text-[15px] leading-relaxed text-rs-text/90">
                A free 24-hour offline, open innovation AI hackathon.
                <br />
                7–8 January 2027 · {VENUE}, VIT Chennai · Teams of 2–4
              </p>
              <div style={{ "--stagger": 3 } as CSSProperties} className="lx-rise mt-9 flex flex-wrap justify-center gap-4">
                <a href={REGISTER} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                  <ArrowUpRight className="size-[18px]" aria-hidden /> Register now
                </a>
                <a href="#rewards" className={btnOutline}>
                  <Trophy className="size-[18px]" aria-hidden /> See the rewards
                </a>
              </div>
            </div>
            <div className="flex-1" />
          </div>
        </section>

        {/* ---------- about ---------- */}
        <Section
          id="about"
          title="Twenty-four hours. No limits on the idea."
          lede={`Limitless is a free, in-person hackathon by ${club.name} with the ${club.office}, ${club.institution}. Form a team, pick a direction, and build something that works by the time the clock runs out.`}
          action={
            <a href={REGISTER} target="_blank" rel="noopener noreferrer" className={textLink}>
              Register on EventHub <ArrowRight className="size-4" aria-hidden />
            </a>
          }
        >
          <ul className="grid gap-4 md:grid-cols-3">
            {figures.map((f) => (
              <li key={f.v} className={cn(card, "p-6")}>
                <f.icon className="size-5 text-rs-brand" aria-hidden />
                <p className="mt-5 font-lx-sans text-[2rem] leading-none font-semibold tracking-tight">{f.v}</p>
                <p className="mt-3 text-[15px] text-rs-text/90">{f.d}</p>
              </li>
            ))}
          </ul>
        </Section>

        {/* ---------- tracks ---------- */}
        <Section id="tracks" deep title="Pick a track" lede="Open innovation: build anything. These four are good places to start.">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tracks.map((t) => (
              <li key={t.t} className={cn(card, "group p-6")}>
                <span className="grid size-10 place-items-center bg-rs-brand/12 text-rs-brand transition-colors duration-150 group-hover:bg-rs-brand group-hover:text-rs-brand-ink">
                  <t.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-6 font-lx-sans text-xl font-semibold tracking-tight">{t.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-rs-muted">{t.d}</p>
              </li>
            ))}
          </ul>
        </Section>

        {/* ---------- rewards ---------- */}
        <Section id="rewards" title="Rewards" lede="Value per member. Cash prizes are for the full team.">
          <ul className="grid gap-4 md:grid-cols-2">
            {rewards.map((r, i) => (
              <li key={r.t} className={cn(card, "p-6 md:p-8", i === 0 && "md:row-span-1")}>
                <p className="text-sm text-rs-muted">{r.t}</p>
                <p className="mt-3 font-lx-sans text-[2.5rem] leading-none font-semibold tracking-tight text-rs-brand">{r.v}</p>
                <ul className="mt-5 space-y-1.5 text-[15px]">
                  {r.d.map((x) => (
                    <li key={x} className="flex gap-2">
                      <span className="text-rs-brand" aria-hidden>›</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>

          <div className="mt-16 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <h3 className="font-lx-sans text-xl font-semibold tracking-tight">Just for registering</h3>
              <ul className="mt-5 divide-y divide-rs-surface-2 border-y">
                {perks.map((k) => (
                  <li key={k.t} className="grid gap-1 py-4 sm:grid-cols-[1fr_auto] sm:gap-6">
                    <div>
                      <p className="text-[15px]">{k.t}</p>
                      <p className="mt-1 text-sm text-rs-muted">{k.d}</p>
                    </div>
                    <p className="font-lx-sans text-xl font-semibold text-rs-brand tabular-nums">{k.v}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-lx-sans text-xl font-semibold tracking-tight">Internship opportunities</h3>
              <ul className="mt-5 space-y-3">
                {internships.map((n) => (
                  <li key={n.name}>
                    <a
                      href={n.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(card, "group flex items-center gap-3 px-5 py-4 hover:text-rs-text")}
                    >
                      <Briefcase className="size-4 text-rs-brand" aria-hidden />
                      {n.name}
                      <ArrowUpRight className="ml-auto size-4 text-rs-brand opacity-0 transition-opacity duration-150 group-hover:opacity-100" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {/* ---------- judging ---------- */}
        <Section id="judging" deep title="How projects are judged" lede="Four criteria, 25 points each, 100 in all.">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {criteria.map((c) => (
              <li key={c.t} className={cn(card, "p-6")}>
                <div className="flex items-baseline justify-between">
                  <h3 className="font-lx-sans text-xl font-semibold tracking-tight">{c.t}</h3>
                  <span className="text-sm text-rs-brand tabular-nums">25</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-rs-muted">{c.d}</p>
                <div className="mt-6 h-2 bg-rs-surface-2" aria-hidden>
                  <div className="h-full w-1/4 bg-rs-brand" />
                </div>
              </li>
            ))}
          </ul>
        </Section>

        {/* ---------- schedule ---------- */}
        <Section id="schedule" title="Schedule" lede="Times may shift slightly. Registered teams get the final schedule at check-in.">
          <div className="grid gap-4 md:grid-cols-2">
            {schedule.map((d) => (
              <div key={d.day} className={cn(card, "p-6 md:p-8")}>
                <h3 className="font-lx-sans text-xl font-semibold tracking-tight">{d.day}</h3>
                <ol className="mt-6 space-y-4">
                  {d.items.map(([time, what]) => (
                    <li key={what} className="grid grid-cols-[4.5rem_1fr] items-baseline gap-3 text-[15px]">
                      <span className="text-rs-brand tabular-nums">{time}</span>
                      <span>{what}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </Section>

        {/* ---------- sponsors ---------- */}
        <Section id="sponsors" deep title="Backed by" lede="The sponsors behind the rewards and registration perks.">
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {sponsors.map((s) => (
              <li key={s.name}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(card, "group flex h-28 flex-col items-center justify-center gap-2 px-3 text-center font-lx-sans text-lg font-semibold tracking-tight text-rs-text/85 hover:text-rs-text sm:flex-row sm:gap-3 sm:text-xl md:text-2xl")}
                >
                  <span
                    aria-hidden
                    style={{ maskImage: `url(${s.mark})`, WebkitMaskImage: `url(${s.mark})` } as CSSProperties}
                    className="size-7 shrink-0 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] transition-colors duration-150 group-hover:bg-rs-brand md:size-8"
                  />
                  {s.name}
                  <ArrowUpRight className="hidden size-4 text-rs-brand opacity-0 transition-opacity duration-150 group-hover:opacity-100 sm:block" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </Section>

        {/* ---------- faq ---------- */}
        <Section id="faq" title="Questions" lede="Anything else? Call a student coordinator.">
          <div className="divide-y divide-rs-surface-2 border-y">
            {faq.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[15px] transition-colors duration-150 hover:text-rs-brand md:text-base [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden className="text-rs-brand transition-transform duration-300 ease-flow group-open:rotate-45">+</span>
                </summary>
                <div className="max-w-3xl pb-6 text-[15px] leading-relaxed text-rs-muted">{f.a}</div>
              </details>
            ))}
          </div>
        </Section>

        {/* ---------- register ---------- */}
        <section id="register" aria-labelledby="register-h" className="border-t bg-rs-deep">
          <div className="mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center">
            <WordmarkSvg lines={WIDE} className="h-auto w-full max-w-md" />
            <h2 id="register-h" className="mt-10 font-lx-sans text-3xl font-semibold tracking-tight md:text-4xl">
              Bring a team. Build without limits.
            </h2>
            <p className="mt-4 text-[15px] text-rs-text/90">7–8 January 2027 · {VENUE}, VIT Chennai · Free entry</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a href={REGISTER} target="_blank" rel="noopener noreferrer" className={btnPrimary}>
                <ArrowUpRight className="size-[18px]" aria-hidden /> Register on EventHub
              </a>
            </div>
            <p className="mt-4 text-sm text-rs-muted">Unstop: not confirmed yet</p>
          </div>
        </section>
      </main>

      {/* ---------- footer, after omarchy.org ---------- */}
      <footer className="border-t bg-[#211b1b]">
        <div className="mx-auto max-w-6xl px-6 pt-16 pb-10">
          <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <WordmarkSvg lines={WIDE} className="h-auto w-36" />
              <p className="mt-6 text-sm leading-relaxed text-rs-muted">
                Bound by concept. Unbound by imagination.
                <br />A 24-hour open innovation AI hackathon.
              </p>
              <p className="mt-5 text-sm leading-relaxed text-rs-muted">
                Organised by{" "}
                <a href={CLUB_URL} className="text-rs-text hover:text-rs-brand">
                  {club.name}
                </a>
                <br />
                with the {club.office}, {club.institution}
              </p>
            </div>
            <div>
              <h3 className="text-xs tracking-[0.12em] text-rs-muted uppercase">Explore</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {[...nav, { href: "#judging", label: "Judging" }, { href: "#sponsors", label: "Sponsors" }].map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="hover:text-rs-brand">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs tracking-[0.12em] text-rs-muted uppercase">Students</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {students.map((s) => (
                  <li key={s.name}>
                    {s.name}
                    <a href={`tel:+91${s.phone}`} className="mt-1 flex items-center gap-1.5 text-rs-muted hover:text-rs-brand">
                      <Phone className="size-3.5" aria-hidden /> {s.phone}
                    </a>
                  </li>
                ))}
              </ul>
              <h3 className="mt-8 text-xs tracking-[0.12em] text-rs-muted uppercase">Faculty</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {faculty.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs tracking-[0.12em] text-rs-muted uppercase">The club</h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <a href={CLUB_URL} className="hover:text-rs-brand">
                    thefableclub.com
                  </a>
                </li>
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="hover:text-rs-brand">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-16 flex flex-wrap justify-between gap-4 border-t pt-6 text-sm text-rs-muted">
            <p>Limitless · {club.name}</p>
            <p>
              Questions:{" "}
              <a href={`mailto:${club.contactEmail}`} className="inline-flex items-center gap-1.5 text-rs-text hover:text-rs-brand">
                <Mail className="size-3.5" aria-hidden />
                {club.contactEmail}
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
