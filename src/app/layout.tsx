import type { Metadata } from "next";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import TactileSound from "@/components/TactileSound";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const archivo = localFont({
  src: [
    { path: "./fonts/Archivo-Regular.woff2", weight: "400" },
    { path: "./fonts/Archivo-Bold.woff2", weight: "700" },
    { path: "./fonts/Archivo-ExtraBold.woff2", weight: "800" },
  ],
  variable: "--font-sign",
  display: "swap",
});
const typewriter = localFont({
  src: "./fonts/SpecialElite-Regular.woff2",
  variable: "--font-typewriter",
  display: "swap",
});

const description =
  "I'm Olric, a Computer Science student at Cornell. I build web apps and the infrastructure behind them.";

export const metadata: Metadata = {
  metadataBase: new URL("https://olriczeng.com"),
  title: "Olric Zeng",
  description,
  openGraph: {
    title: "Olric Zeng",
    description,
    url: "https://olriczeng.com",
    siteName: "Olric Zeng",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Olric Zeng",
    description,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${typewriter.variable}`}
      // The intro bootstrap adds its pending class before hydration.
      suppressHydrationWarning
    >
      {/* Extensions such as Grammarly inject body attributes before hydration. */}
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        <TactileSound />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
