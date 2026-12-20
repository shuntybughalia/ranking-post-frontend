const rankingPostOrigin = "https://www.rankingpost.com";
export const CONTACT_EMAIL = "info.rankingpost@gmail.com";

export function getSiteUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configuredUrl) return rankingPostOrigin;

  const { hostname, origin } = new URL(configuredUrl);
  if (hostname === "rankingpost.com" || hostname === "www.rankingpost.com") {
    return rankingPostOrigin;
  }

  return origin;
}

export function getPostUrl(slug: string): string {
  return `${getSiteUrl()}/blog/${slug}`;
}
