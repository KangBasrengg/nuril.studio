import type { Metadata } from "next";
import { dictionaries, siteConfig } from "@/content";

type Lang = keyof typeof dictionaries;

/** Each language has its own URL, so search engines can index both. */
export const langPath: Record<Lang, string> = { en: "/", id: "/id" };

const ogLocale: Record<Lang, string> = { en: "en_US", id: "id_ID" };

export function buildMetadata(lang: Lang): Metadata {
  const { title, description } = dictionaries[lang].seo;
  const image = "/og-image.jpg?v=2";
  return {
    title,
    description,
    alternates: {
      canonical: langPath[lang],
      languages: { en: langPath.en, id: langPath.id, "x-default": langPath.en },
    },
    openGraph: {
      title,
      description,
      url: langPath[lang],
      siteName: siteConfig.brand,
      locale: ogLocale[lang],
      alternateLocale: lang === "en" ? ogLocale.id : ogLocale.en,
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
