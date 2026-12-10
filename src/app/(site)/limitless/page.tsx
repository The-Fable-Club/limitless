import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail } from "lucide-react";
import { getContent } from "@/lib/content";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

// Limitless, the club's hackathon. The page wears Omarchy's "Ristretto" theme
// (the rs-* colours in globals.css). Every fact here comes from the organisers and
// the official poster (December 2026); the schedule times are a general plan. Change it here.

export const metadata: Metadata = pageMeta(
  "Limitless",
  "Limitless: bound by concept, unbound by imagination. A free 24-hour open innovation AI hackathon by The Fable Club at Kamaraj Auditorium, VIT Chennai, 7–8 January 2027. Teams of 2–4.",
  "/limitless",
);

const EVENTHUB = "https://eventhubcc.vit.ac.in/EventHub/";
const VENUE = "Kamaraj Auditorium";

// Rewards: value per member, as on the poster.
const rewards = [
  { t: "Winning team", d: "ElevenLabs Pro (3 months), CodeCrafters VIP (2 years), ₹10,000 cash prize for the full team", v: "₹94,600", c: "bg-rs-brand" },
  { t: "Runner-up team", d: "CodeCrafters VIP (1 year), ₹5,000 cash prize for the full team", v: "₹33,480", c: "bg-rs-cyan" },
  { t: "Third team", d: "CodeCrafters VIP (6 months)", v: "₹16,740", c: "bg-rs-yellow" },
  { t: "Special: best team using ElevenLabs", d: "ElevenLabs Scale (3 months)", v: "₹83,490", c: "bg-rs-violet" },
];

// Given just for registering (value per member).
const perks = [
  { t: "First 50 registrations", d: "ElevenLabs Creator (1 month), n8n Pro (1 month), Interview Cake (1 course)", v: "₹13,940" },
  { t: "First 250 registrations", d: "ElevenLabs Creator (1 month), n8n Pro (1 month)", v: "₹9,290" },
  { t: "Every registration", d: "ElevenLabs Creator (1 month)", v: "₹2,050" },
];

const internships = ["Shiv NxtGen Technologies", "8Queens"];

const coordinators = {
  students: [
    { name: "Shree Devi S", phone: "9043057348" },
    { name: "S Tharun Parykshyt", phone: "7550172072" },
  ],
  faculty: ["Dr. J. Omana", "Dr. Jeipratha PN"],
};

const tracks = [
  { n: "01", t: "AI and agents", d: "Models that reason, use tools and act.", c: "bg-rs-brand" },
  { n: "02", t: "Dev tools", d: "Things that make building software faster.", c: "bg-rs-cyan" },
  { n: "03", t: "B2B", d: "Products for teams and businesses.", c: "bg-rs-yellow" },
  { n: "04", t: "Security", d: "Finding, fixing and preventing weak spots.", c: "bg-rs-red" },
];

const criteria = [
  { t: "Innovation", d: "How new the idea or the approach is.", c: "bg-rs-brand" },
  { t: "Technical depth", d: "How much real engineering is behind it.", c: "bg-rs-cyan" },
  { t: "Impact", d: "Who it helps and how much.", c: "bg-rs-yellow" },
  { t: "Demo", d: "Whether it works, shown live.", c: "bg-rs-violet" },
];

// Times are a general plan; teams get the final schedule at check-in.
const schedule = [
  {
    day: "Day 1 · Thu 7 Jan",
    items: [
      ["08:30", "Check-in"],
      ["09:30", "Opening and briefing"],
      ["10:00", "Hacking starts"],
      ["18:00", "Checkpoint: progress review"],
    ],
  },
  {
    day: "Day 2 · Fri 8 Jan",
    items: [
      ["00:00", "Midnight checkpoint"],
      ["10:00", "Hacking ends, submissions close"],
      ["10:30", "Demos to the judges"],
      ["13:00", "Results and closing"],
    ],
  },
];

const rules = [
  "Teams of 2 to 4. Every member registers and is present at the venue.",
  "Build everything during the 24 hours. Open-source libraries, APIs and AI tools are fine; projects made before the event are not.",
  "Submit before hacking ends: a code repository link and a short description.",
  "Every team demos live to the judges, who score innovation, technical depth, impact and the demo, 25 points each.",
  "Be respectful to everyone and follow VIT Chennai’s code of conduct.",
  "The organisers’ and judges’ decisions are final.",
];

const sponsors = [
  { name: "n8n", href: "https://n8n.io" },
  { name: "ElevenLabs", href: "https://elevenlabs.io" },
  { name: "CodeCrafters", href: "https://codecrafters.io" },
  { name: "Interview Cake", href: "https://www.interviewcake.com" },
];

const faq: { q: string; a: ReactNode }[] = [
  { q: "Who can take part?", a: "Students, in teams of 2 to 4." },
  { q: "Who do I contact?", a: "The student coordinators, Shree Devi S (9043057348) and S Tharun Parykshyt (7550172072)." },
  { q: "Does it cost anything?", a: "No. Entry is free." },
  { q: "Is it online?", a: `No. It is offline: 24 hours in person at ${VENUE}, VIT Chennai, 7–8 January 2027.` },
  { q: "Do I get anything just for registering?", a: "Yes. Every registration gets ElevenLabs Creator for a month. The first 250 also get n8n Pro for a month, and the first 50 also get an Interview Cake course." },
  { q: "What can I build?", a: "Anything: it is an open innovation AI hackathon. The tracks are there to help you pick a direction." },
  { q: "How do I register?", a: <>On VIT Chennai’s EventHub. An Unstop listing is not confirmed yet.</> },
  { q: "How is judging done?", a: "Four criteria, 25 points each: innovation, technical depth, impact and the demo." },
  {
    q: "What are the rules?",
    a: (
      <ul className="list-disc space-y-1.5 pl-5">
        {rules.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    ),
  },
  { q: "What should I bring?", a: "Your laptop and charger, an extension board, your college ID card, a water bottle, any hardware your project needs, and your own food and snacks." },
  { q: "Will there be food?", a: "No, food will not be provided. Plan your meals and bring your own snacks and water." },
];

/* ---------- small pieces ---------- */

const btn =
  "inline-flex h-12 items-center gap-2 px-5 font-mono text-sm transition-colors duration-500 ease-flow";

function Section({ id, n, label, title, children }: { id: string; n: string; label: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-6 border-b border-rs-surface-2">
      <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-24">
        <p className="hud text-rs-muted">
          <span className="text-rs-brand">{n}</span> / {label}
        </p>
        <h2 id={`${id}-h`} className="mt-3 max-w-[24ch] font-mono text-3xl leading-tight tracking-tight text-rs-text md:text-4xl">
          {title}
        </h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

// Pixel letters (5 rows), drawn as squares like Omarchy's pixel field.
const glyphs: Record<string, string[]> = {
  L: ["1000", "1000", "1000", "1000", "1111"],
  I: ["111", "010", "010", "010", "111"],
  M: ["10001", "11011", "10101", "10001", "10001"],
  T: ["11111", "00100", "00100", "00100", "00100"],
  E: ["1111", "1000", "1110", "1000", "1111"],
  S: ["1111", "1000", "1111", "0001", "1111"],
};

// Row colours top to bottom, light to dark like the poster's lettering.
const bands = ["#f2cbc0", "#e9a690", "#df8366", "#9a5440", "#5a3328"];

function PixelWord({ lines }: { lines: string[] }) {
  const cells: { x: number; y: number }[] = [];
  let w = 0;
  lines.forEach((word, line) => {
    let x = 0;
    for (const ch of word) {
      const g = glyphs[ch];
      g.forEach((row, y) => [...row].forEach((on, i) => on === "1" && cells.push({ x: x + i, y: line * 6 + y })));
      x += g[0].length + 1;
    }
    w = Math.max(w, x - 1);
  });
  const h = lines.length * 6 - 1;
  return (
    <svg viewBox={`0 0 ${w * 10 + 4} ${h * 10 + 4}`} className="h-auto w-full max-w-2xl" aria-hidden>
      {cells.map((c, i) => (
        <rect key={`s${i}`} x={c.x * 10 + 4} y={c.y * 10 + 4} width={10} height={10} fill="#2a1612" />
      ))}
      {cells.map((c, i) => (
        <rect key={i} x={c.x * 10} y={c.y * 10} width={10} height={10} fill={bands[c.y % 6]} />
      ))}
    </svg>
  );
}

// A sparse, fixed scatter of dim squares behind the hero (same on every build).
const FIELD = { cols: 64, rows: 28 };
const fieldCells = (() => {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const cells: { x: number; y: number; tone: string }[] = [];
  for (let y = 0; y < FIELD.rows; y++) {
    for (let x = 0; x < FIELD.cols; x++) {
      const r = rand();
      // denser towards the bottom, like light pooling on the floor
      const p = 0.02 + (y / FIELD.rows) * 0.16;
      if (r < p) cells.push({ x, y, tone: r < p * 0.08 ? "fill-rs-brand" : r < p * 0.35 ? "fill-rs-mid" : "fill-rs-dim" });
    }
  }
  return cells;
})();

function PixelField() {
  const { cols, rows } = FIELD;
  const cells = fieldCells;
  return (
    <svg
      viewBox={`0 0 ${cols * 10} ${rows * 10}`}
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 size-full opacity-45 [mask-image:linear-gradient(to_right,transparent_5%,black_75%)]"
      aria-hidden
    >
      {cells.map((c, i) => (
        <rect key={i} x={c.x * 10 + 1} y={c.y * 10 + 1} width={8} height={8} className={c.tone} />
      ))}
    </svg>
  );
}

/* ---------- page ---------- */

export default async function LimitlessPage() {
  const { club } = await getContent();
  const linkedin = club.socials.find((s) => s.label === "LinkedIn");

  const info: [string, ReactNode][] = [
    ["name", "Limitless"],
    ["format", "Hackathon · 24 hours · offline"],
    ["dates", "7–8 January 2027"],
    ["venue", `${VENUE}, VIT Chennai`],
    ["teams", "2 to 4 people"],
    ["open to", "Students"],
    ["entry", "Free"],
    ["organiser", club.name],
    ["with", `${club.office}, ${club.institution}`],
  ];

  // The site-wide `* { border-color: var(--border) }` rule beats colour utilities, so the wrapper sets the variable.
  return (
    <div className="bg-rs-bg text-rs-text [--border:var(--color-rs-surface-2)] selection:bg-[#403e41] selection:text-rs-text">
      {/* ---------- hero ---------- */}
      <header className="relative overflow-hidden border-b border-rs-surface-2 bg-rs-field">
        <PixelField />
        <div className="relative mx-auto flex min-h-[88svh] max-w-6xl flex-col px-6 py-8 md:px-12 md:py-10">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 border border-rs-line! px-3 font-mono transition-colors duration-500 ease-flow hover:border-rs-brand! hover:bg-rs-brand hover:text-rs-brand-ink"
            >
              <ArrowLeft className="size-4" aria-hidden /> Home
            </Link>
            <span aria-hidden className="text-rs-line">/</span>
            <span aria-current="page" className="hud text-rs-muted">Limitless</span>
          </nav>

          <div className="mt-auto pt-16">
            <p className="hud flex items-center gap-2 text-rs-brand">
              <span className="size-2 animate-pulse bg-rs-brand" aria-hidden />
              {club.name} presents · 7–8 Jan 2027
            </p>
            <h1 className="mt-6">
              <span className="sr-only">Limitless</span>
              <PixelWord lines={["LIMIT", "LESS"]} />
            </h1>
            <p className="mt-8 font-mono text-2xl leading-snug md:text-3xl">
              Bound by concept. <span className="text-rs-brand">Unbound by imagination.</span>
            </p>
            <p className="mt-3 max-w-[48ch] font-mono text-rs-muted md:text-lg">
              A free 24-hour offline, open innovation AI hackathon.
            </p>

            <dl className="mt-8 grid max-w-3xl grid-cols-2 border-l border-t border-rs-surface-2 font-mono text-sm md:grid-cols-4">
              {[
                ["When", "7–8 Jan 2027"],
                ["Where", VENUE],
                ["Teams", "2–4 people"],
                ["Entry", "Free"],
              ].map(([k, v]) => (
                <div key={k} className="border-b border-r border-rs-surface-2 bg-rs-bg/70 px-4 py-3">
                  <dt className="hud text-rs-muted">{k}</dt>
                  <dd className="mt-1">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={EVENTHUB} target="_blank" rel="noopener noreferrer" className={cn(btn, "bg-rs-brand text-rs-brand-ink hover:bg-rs-text")}>
                Register on EventHub <ArrowUpRight className="size-4" aria-hidden />
              </a>
              <a href="#about" className={cn(btn, "border border-rs-line! hover:border-rs-text!")}>
                Read the details
              </a>
              <span className="hud text-rs-muted">Unstop: not confirmed yet</span>
            </div>
          </div>
        </div>
      </header>

      {/* ---------- about ---------- */}
      <Section id="about" n="01" label="About" title="Twenty-four hours to build something that works.">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <p className="max-w-[46ch] text-lg leading-relaxed text-rs-muted">
            Limitless is a free, in-person hackathon run by {club.name} at VIT Chennai. Form a team of two to four, pick a
            track, and build for 24 hours straight. At the end, every team shows what they made.
          </p>
          <div className="border border-rs-surface-2 bg-rs-deep font-mono text-sm">
            <div className="flex items-center gap-1.5 border-b border-rs-surface-2 px-4 py-2.5">
              <span className="size-2.5 bg-rs-red" aria-hidden />
              <span className="size-2.5 bg-rs-yellow" aria-hidden />
              <span className="size-2.5 bg-rs-green" aria-hidden />
              <span className="hud ml-3 text-rs-muted">limitless --info</span>
            </div>
            <dl className="space-y-2 p-5">
              {info.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-3">
                  <dt className="text-rs-cyan">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      {/* ---------- tracks ---------- */}
      <Section id="tracks" n="02" label="Tracks" title="Pick a track.">
        <ul className="grid gap-px bg-rs-surface-2 sm:grid-cols-2 lg:grid-cols-4">
          {tracks.map((t) => (
            <li key={t.n} className="group relative bg-rs-bg p-6 transition-colors duration-500 ease-flow hover:bg-rs-surface">
              <span className={cn("absolute left-0 top-0 h-1 w-10 transition-[width] duration-500 ease-flow group-hover:w-full", t.c)} aria-hidden />
              <span className="hud text-rs-muted">{t.n}</span>
              <h3 className="mt-6 font-mono text-xl">{t.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-rs-muted">{t.d}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* ---------- schedule ---------- */}
      <Section id="schedule" n="03" label="Schedule" title="From check-in to results.">
        <div className="grid gap-10 md:grid-cols-2">
          {schedule.map((d) => (
            <div key={d.day}>
              <h3 className="hud text-rs-brand">{d.day}</h3>
              <ol className="mt-4 border-l border-rs-line!">
                {d.items.map(([time, it]) => (
                  <li key={it} className="relative grid grid-cols-[4rem_1fr] gap-3 py-3 pl-6">
                    <span className="absolute -left-[5px] top-[1.15rem] size-[9px] bg-rs-brand" aria-hidden />
                    <span className="font-mono tabular-nums text-rs-brand">{time}</span>
                    <span className="font-mono">{it}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="mt-8">
          <span className="hud text-rs-muted">Times may shift slightly. Registered teams get the final schedule at check-in.</span>
        </p>
      </Section>

      {/* ---------- judging ---------- */}
      <Section id="judging" n="04" label="Judging" title="Four criteria. 25 points each.">
        <ul className="divide-y divide-rs-surface-2 border-y border-rs-surface-2">
          {criteria.map((c) => (
            <li key={c.t} className="grid items-center gap-3 py-5 md:grid-cols-[14rem_1fr_9rem]">
              <h3 className="font-mono text-lg">{c.t}</h3>
              <p className="text-sm text-rs-muted">{c.d}</p>
              <div className="flex items-center gap-3">
                <span className="relative h-2 flex-1 bg-rs-surface-2" aria-hidden>
                  <span className={cn("absolute inset-y-0 left-0 w-1/4", c.c)} />
                </span>
                <span className="font-mono text-sm tabular-nums">25 pts</span>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-right font-mono text-sm text-rs-muted">Total: 100 points</p>
      </Section>

      {/* ---------- prizes ---------- */}
      <Section id="prizes" n="05" label="Rewards" title="Rewards. Value per member.">
        <ul className="divide-y divide-rs-surface-2 border-y border-rs-surface-2">
          {rewards.map((r) => (
            <li key={r.t} className="relative grid items-center gap-2 py-6 pl-5 md:grid-cols-[16rem_1fr_9rem] md:gap-6">
              <span className={cn("absolute inset-y-6 left-0 w-1", r.c)} aria-hidden />
              <h3 className="font-mono text-lg">{r.t}</h3>
              <p className="font-mono text-sm leading-relaxed text-rs-muted">{r.d}</p>
              <p className="font-mono text-2xl tabular-nums text-rs-brand md:text-right">{r.v}</p>
            </li>
          ))}
        </ul>

        <div className="mt-14 grid gap-px bg-rs-surface-2 md:grid-cols-[1.6fr_1fr]">
          <div className="bg-rs-bg p-6 md:p-8">
            <h3 className="hud text-rs-brand">## Registration benefits</h3>
            <ul className="mt-6 space-y-6">
              {perks.map((k) => (
                <li key={k.t}>
                  <div className="flex items-baseline justify-between gap-4 font-mono">
                    <span>{k.t}</span>
                    <span className="tabular-nums text-rs-brand">{k.v}</span>
                  </div>
                  <p className="mt-1 font-mono text-sm text-rs-muted">{k.d}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-rs-bg p-6 md:p-8">
            <h3 className="hud text-rs-brand">## Internship opportunities</h3>
            <ul className="mt-6 space-y-3 font-mono text-lg">
              {internships.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* ---------- sponsors ---------- */}
      <Section id="sponsors" n="06" label="Sponsors" title="Backed by.">
        <ul className="grid grid-cols-2 gap-px bg-rs-surface-2 md:grid-cols-4">
          {sponsors.map((s) => (
            <li key={s.name}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-32 items-center justify-center gap-1.5 bg-rs-bg font-mono text-xl transition-colors duration-500 ease-flow hover:bg-rs-surface hover:text-rs-brand md:text-2xl"
              >
                {s.name}
                <ArrowUpRight className="size-4 opacity-0 transition-opacity duration-500 ease-flow group-hover:opacity-100" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      {/* ---------- faq ---------- */}
      <Section id="faq" n="07" label="FAQ" title="Questions.">
        <div className="divide-y divide-rs-surface-2 border-y border-rs-surface-2">
          {faq.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-mono text-lg transition-colors duration-500 ease-flow hover:text-rs-brand [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="text-rs-brand transition-transform duration-500 ease-flow group-open:rotate-45">+</span>
              </summary>
              <div className="pb-6 pr-10 leading-relaxed text-rs-muted">{f.a}</div>
            </details>
          ))}
        </div>
      </Section>

      {/* ---------- contact + register ---------- */}
      <section id="register" aria-labelledby="register-h" className="bg-rs-deep">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.3fr_1fr] md:px-12 md:py-24">
          <div>
            <p className="hud text-rs-muted">
              <span className="text-rs-brand">08</span> / Register
            </p>
            <h2 id="register-h" className="mt-3 max-w-[18ch] font-mono text-3xl leading-tight tracking-tight md:text-5xl">
              Bring a team. Build without limits.
            </h2>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={EVENTHUB} target="_blank" rel="noopener noreferrer" className={cn(btn, "bg-rs-brand text-rs-brand-ink hover:bg-rs-text")}>
                Register on EventHub <ArrowUpRight className="size-4" aria-hidden />
              </a>
              <span className="hud text-rs-muted">Unstop: not confirmed yet</span>
            </div>
          </div>
          <div className="border border-rs-surface-2 p-6 font-mono">
            <h3 className="hud text-rs-brand">## Students</h3>
            <ul className="mt-3 space-y-3">
              {coordinators.students.map((c) => (
                <li key={c.name}>
                  <p>{c.name}</p>
                  <a href={`tel:+91${c.phone}`} className="text-sm text-rs-muted hover:text-rs-brand">
                    {c.phone}
                  </a>
                </li>
              ))}
            </ul>
            <h3 className="hud mt-6 text-rs-brand">## Faculty</h3>
            <ul className="mt-3 space-y-1">
              {coordinators.faculty.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <ul className="mt-6 space-y-2 border-t border-rs-surface-2 pt-5 text-sm">
              <li>
                <a href={`mailto:${club.contactEmail}`} className="inline-flex items-center gap-2 hover:text-rs-brand">
                  <Mail className="size-4" aria-hidden /> {club.contactEmail}
                </a>
              </li>
              {linkedin && (
                <li>
                  <a href={linkedin.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-rs-brand">
                    <ArrowUpRight className="size-4" aria-hidden /> {club.name} on LinkedIn
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
