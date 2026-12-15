import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/portfolio-data";
import { absoluteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { homeLastModified, projects } = await getSitemapData();

  return [
    {
      url: absoluteUrl("/"),
      lastModified: homeLastModified,
      changeFrequency: "weekly",
      priority: 1,
      images: [absoluteUrl("/images/developer.webp")],
    },
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      lastModified: project.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      ...(project.images.length > 0
        ? { images: project.images.map((img) => absoluteUrl(img)) }
        : {}),
    })),
  ];
}
