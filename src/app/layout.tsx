import type { Metadata, Viewport } from "next";
import {
  Playfair_Display,
  Inter,
  JetBrains_Mono,
  Amiri,
} from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/layout/SmoothScroll";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import PWAProvider from "@/components/providers/PWAProvider";
import { WaEngineProvider } from "@/components/providers/WaEngineProvider";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F4EBDC",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.chamdan.site"),
  title: "Ahmad Chamdan Yuwafin : Khadimul Ilmi & AI-Driven Web Developer",
  description:
    "Portofolio resmi Ahmad Chamdan Yuwafin (Chamdan). Seorang Santri, Khadimul Ilmi, dan AI-Driven Full-Stack Web Developer. Jembatan antara tradisi turats kitab salaf dan rekayasa teknologi modern.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.png",
    apple: "/icon.png",
  },
  openGraph: {
    title: "Ahmad Chamdan Yuwafin : Khadimul Ilmi & AI-Driven Web Developer",
    description:
      "Seorang Santri dan Mahasantri Ma'had Aly Lirboyo yang merajut ketelitian khazanah turats Islam dengan rekayasa web modern Next.js 16, Supabase, dan otomasi cerdas.",
    url: "https://www.chamdan.site",
    siteName: "Ahmad Chamdan Yuwafin",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmad Chamdan Yuwafin : Khadimul Ilmi & AI-Driven Web Developer",
    description:
      "Seorang Santri dan Mahasantri Ma'had Aly Lirboyo yang merajut khazanah turats Islam dengan rekayasa web modern dan otomasi AI.",
  },
};

const jsonLdPerson = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ahmad Chamdan Yuwafin",
  alternateName: "Chamdan",
  jobTitle: "Khadimul Ilmi & AI-Driven Full-Stack Web Developer",
  description:
    "Santri Pondok Pesantren Lirboyo Kediri dan Mahasantri Ma'had Aly Lirboyo takhassus Fiqh wa Ushuluh, spesialis arsitektur sistem web full-stack dan otomasi AI.",
  url: "https://www.chamdan.site",
  email: "mailto:ahmadchamdan03@gmail.com",
  telephone: "+6285899151685",
  sameAs: [
    "https://github.com/ahmadchamdan03-svg",
    "https://instagram.com",
    "https://linkedin.com",
  ],
  alumniOf: [
    {
      "@type": "EducationalOrganization",
      name: "Ma'had Aly Lirboyo",
    },
    {
      "@type": "EducationalOrganization",
      name: "Madrasah Hidayatul Mubtadi-in (MHM) Lirboyo",
    },
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kediri",
    addressRegion: "Jawa Timur",
    addressCountry: "ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable} ${amiri.variable} scroll-smooth`}
    >
      <head>
        {/* Preload Hero LCP Images for ultra-fast first contentful paint */}
        <link
          rel="preload"
          as="image"
          href="/images/hero/anime-front.png"
          type="image/png"
        />
        <link
          rel="preload"
          as="image"
          href="/images/hero/real-back.png"
          type="image/png"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdPerson) }}
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-paper)] text-[var(--ink)] font-sans antialiased selection:bg-[#F2D68F] selection:text-[#241A15] transition-colors">
        {/* Subtle vintage paper grain overlay */}
        <svg
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 w-full h-full z-[60] opacity-[0.035]"
        >
          <filter id="retroPaperGrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#retroPaperGrain)" />
        </svg>

        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <WaEngineProvider>
            <PWAProvider>
              <SmoothScroll>{children}</SmoothScroll>
            </PWAProvider>
          </WaEngineProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
