import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogListing, { blogContainer } from "@/app/components/blog/BlogListing";
import { parseCategoryFilter } from "@/app/data/articles";
import { getArticleListItems } from "@/lib/articles";
import { ARCHIVE_PAGE_SIZE, archiveHref } from "@/lib/blog-archive";
import { firstParam, type SearchParams } from "@/lib/search-params";

// Rendered per request from the in-memory article cache, so the listing always
// matches the database (build-time data comes from a stale JSON fallback).
export const dynamic = "force-dynamic";

function getArchivePage(params: SearchParams) {
  if (firstParam(params.view) !== "all" || firstParam(params.q)?.trim() ||
      parseCategoryFilter(firstParam(params.category)) !== "All Posts") {
    return null;
  }

  const page = Number(firstParam(params.page) ?? "1");
  if (!Number.isSafeInteger(page) || page < 1) notFound();
  return page;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const archivePage = getArchivePage(await searchParams);
  return {
    title: archivePage === null ? "Blog" : `Blog Archive – Page ${archivePage}`,
    description: "Expert SEO insights, link building strategies, and content marketing guides.",
    alternates: { canonical: archivePage === null ? "/blog" : archiveHref(archivePage) },
  };
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [articles, params] = await Promise.all([getArticleListItems(), searchParams]);
  const archivePage = getArchivePage(params);
  const pageCount = Math.max(1, Math.ceil(articles.length / ARCHIVE_PAGE_SIZE));
  if (archivePage !== null && archivePage > pageCount) notFound();
  const pageStart = archivePage === null ? 0 : (archivePage - 1) * ARCHIVE_PAGE_SIZE;


  return (
    <div className="flex-1 bg-white text-[14px] leading-[21px] text-[#333]">
      <h1 className="sr-only">Blog</h1>
      <div className="border-b-[0.8px] border-[#e9e9e9] bg-white py-4">
        <nav aria-label="Breadcrumb" className={blogContainer}>
          <ol className="flex flex-wrap items-center text-[14px] leading-[21px]">
            <li>
              <Link href="/" className="text-[#333] hover:text-gold-dark">
                Home
              </Link>
            </li>
            <li className="flex items-center">
              <span className="px-2 text-[#6c757d]">/</span>
              <Link href="/blog" className="text-gold-dark" aria-current="page">
                Blog
              </Link>
            </li>
          </ol>
        </nav>
      </div>
      <BlogListing
        articles={archivePage === null ? articles : articles.slice(pageStart, pageStart + ARCHIVE_PAGE_SIZE)}
        activeCategory={parseCategoryFilter(firstParam(params.category))}
        searchQuery={firstParam(params.q)?.trim() ?? ""}
        showAllRecent={firstParam(params.view) === "all"}
      />
      {archivePage !== null && pageCount > 1 && (
        <nav aria-label="Blog archive pages" className={`${blogContainer} flex flex-wrap items-center justify-center gap-5 py-8`}>
          {archivePage > 1 && (
            <Link href={archiveHref(archivePage - 1)} className="font-semibold text-gold-dark hover:underline">
              Previous page
            </Link>
          )}
          <span>Page {archivePage} of {pageCount}</span>
          {archivePage < pageCount && (
            <Link href={archiveHref(archivePage + 1)} className="font-semibold text-gold-dark hover:underline">
              Next page
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
