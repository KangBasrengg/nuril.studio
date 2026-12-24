import type { Metadata } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/content";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: siteConfig.title,
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  other: {
    "theme-color": "#0A0A0A",
  },
};

const personId = `${siteConfig.url}/#person`;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      // Google reads the site name in search results from this
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      name: siteConfig.brand,
      url: `${siteConfig.url}/`,
      inLanguage: ["en", "id"],
      publisher: { "@id": personId },
    },
    {
      "@type": "Person",
      "@id": personId,
      name: siteConfig.ownerName,
      url: `${siteConfig.url}/`,
      image: `${siteConfig.url}/hero-photo.png`,
      email: siteConfig.email,
      jobTitle: "Full-Stack Software Engineer",
      worksFor: { "@type": "Organization", name: "Kolaris.co", url: "https://kolaris.co" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Semarang",
        addressCountry: "ID",
      },
      knowsAbout: [
        "Web development",
        "Mobile app development",
        "Laravel",
        "React",
        "Next.js",
        "React Native",
      ],
      sameAs: [
        siteConfig.github,
        siteConfig.linkedin,
        siteConfig.instagram,
        siteConfig.threads,
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable}`}>
      <head>
        {/* Logo is used as a CSS mask in the preloader and navbar; fetch it early */}
        <link
          rel="preload"
          href="/logo.png"
          as="image"
          type="image/png"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#F1F0EC] text-[#111111] antialiased">{children}</body>
    </html>
  );
}
