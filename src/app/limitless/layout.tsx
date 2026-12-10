import { Geist, JetBrains_Mono } from "next/font/google";

// Limitless stands on its own: none of the club site's rail, footer or loading screen.
// Its type is omarchy.org's: Geist for headings, JetBrains Mono for everything else.
// next/font serves both from this site, so the CSP needs no new host.
const sans = Geist({ subsets: ["latin"], variable: "--lx-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--lx-mono", display: "swap" });

export default function LimitlessLayout({ children }: LayoutProps<"/limitless">) {
  return <div className={`${sans.variable} ${mono.variable}`}>{children}</div>;
}
