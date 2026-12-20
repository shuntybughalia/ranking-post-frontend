import type { MetadataRoute } from "next";
import { getArticlesForListing } from "@/lib/articles";
import { ARCHIVE_PAGE_SIZE, archiveHref } from "@/lib/blog-archive";
import { getPostUrl, getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  // Let a storage failure return an error instead of advertising a partial sitemap.
  const articles = await getArticlesForListing();
  const posts = new Map<string, Date | undefined>();
  const now = Date.now();
  let latest: Date | undefined;

  for (const { slug, updatedAt } of articles) {
    // Allow legacy hyphenated slugs, but never paths, queries or XML markup.
    if (!slug || !/^[a-z0-9-]+$/i.test(slug)) continue;
    const url = getPostUrl(slug);
    const date = new Date(updatedAt);
    const previous = posts.get(url);
    if (updatedAt && date.getTime() <= now && (!previous || date > previous)) {
      posts.set(url, date);
      if (!latest || date > latest) latest = date;
    } else if (!posts.has(url)) {
      posts.set(url, undefined);
    }
  }

  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: latest },
    { url: `${base}/blog`, lastModified: latest },
    { url: `${base}/services` },
    { url: `${base}/market` },
    { url: `${base}/stats` },
    { url: `${base}/about-us` },
    { url: `${base}/contact-us` },
  ];

  for (let page = 1; page <= Math.ceil(articles.length / ARCHIVE_PAGE_SIZE); page++) {
    // Next 16.2 inserts the URL verbatim into <loc>.
    pages.push({ url: base + archiveHref(page).replaceAll("&", "&amp;") });
  }
  for (const [url, lastModified] of posts) {
    pages.push({ url, lastModified });
  }
  return pages;
}
