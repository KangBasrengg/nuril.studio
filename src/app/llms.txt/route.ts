import { dictionaries, siteConfig } from "@/content";
import { langPath } from "@/lib/seo";

/** Plain-text site summary for AI tools, built from the same copy as the page. */
export function GET() {
  const { seo, about, services, projects, process } = dictionaries.en;
  const url = (path: string) => new URL(path, siteConfig.url).href;

  const body = [
    `# ${siteConfig.brand}`,
    `> ${seo.description}`,
    about.description,
    "## Pages",
    [
      `- [English](${url(langPath.en)})`,
      `- [Bahasa Indonesia](${url(langPath.id)})`,
    ].join("\n"),
    "## Services",
    services
      .map((s) =>
        [`- ${s.title}: ${s.desc}`, s.items.join("; ") + ".", s.note]
          .filter(Boolean)
          .join(" ")
      )
      .join("\n"),
    "## Projects",
    projects
      .map((p) =>
        p.link === "#"
          ? `- ${p.title} (${p.year}): ${p.desc}`
          : `- [${p.title}](${p.link}) (${p.year}): ${p.desc}`
      )
      .join("\n"),
    "## How a project runs",
    process.steps
      .map(
        (s, i) =>
          `${i + 1}. ${s.title}: ${s.desc}${s.badge ? ` (${s.badge})` : ""}`
      )
      .join("\n"),
    "## Contact",
    [
      `- Email: ${siteConfig.email}`,
      `- [GitHub](${siteConfig.github})`,
      `- [LinkedIn](${siteConfig.linkedin})`,
    ].join("\n"),
  ].join("\n\n");

  return new Response(`${body}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
