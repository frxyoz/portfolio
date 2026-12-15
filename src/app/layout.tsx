import type { Metadata } from "next";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const archivo = localFont({
  src: [
    { path: "./fonts/Archivo-Regular.ttf", weight: "400" },
    { path: "./fonts/Archivo-Bold.ttf", weight: "700" },
    { path: "./fonts/Archivo-ExtraBold.ttf", weight: "800" },
  ],
  variable: "--font-sign",
  display: "swap",
});
const typewriter = localFont({
  src: "./fonts/SpecialElite-Regular.ttf",
  variable: "--font-typewriter",
  display: "swap",
});

const receipt = localFont({
  src: "./fonts/ShareTechMono-Regular.ttf",
  variable: "--font-receipt",
  display: "swap",
});

const handwriting = localFont({
  src: "./fonts/Caveat-Medium.ttf",
  variable: "--font-handwriting",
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
      className={`${archivo.variable} ${typewriter.variable} ${handwriting.variable} ${receipt.variable}`}
    >
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
