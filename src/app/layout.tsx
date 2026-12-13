import type { Metadata, Viewport } from "next";
import { Fraunces, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-ui",
  display: "swap",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Lumen — plateforme personnelle",
    template: "%s · Lumen",
  },
  description:
    "Applications, outils, prompts, notes, carnets et inspirations, réunis dans un seul espace.",
  applicationName: "Lumen",
  icons: {
    icon: [
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/logo.svg`,
        type: "image/svg+xml",
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/icon-192.png`,
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/icon-512.png`,
        sizes: "512x512",
        type: "image/png",
      },
    ],
    // Icône de l'écran d'accueil sur iPad / iPhone (PNG opaque 180×180).
    apple: [
      {
        url: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/apple-touch-icon.png`,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Lumen",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
  themeColor: "#101114",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${display.variable} ${mono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
