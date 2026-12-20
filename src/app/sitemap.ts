import type { MetadataRoute } from "next";
import { siteConfig } from "@/content";
import { langPath } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, siteConfig.url).href;
  const languages = { en: url(langPath.en), id: url(langPath.id) };
  return Object.values(languages).map((href) => ({
    url: href,
    changeFrequency: "monthly",
    priority: 1,
    alternates: { languages },
  }));
}
