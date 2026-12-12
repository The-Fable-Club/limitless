import type { Metadata } from "next";
import { SITE_URL } from "@/lib/meta";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Limitless — The Fable Club", template: "%s — The Fable Club" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
