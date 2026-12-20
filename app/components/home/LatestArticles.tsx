import type { ArticleListItem } from "@/app/data/articles";
import Link from "next/link";
import PostListCard from "@/app/components/home/PostListCard";
import Pagination from "@/app/components/ui/Pagination";

interface LatestArticlesProps {
  articles: ArticleListItem[];
  page: number;
  totalPages: number;
}

/** The hash keeps visitors at the post list instead of the top of the homepage. */
function pageHref(page: number) {
  return page === 1 ? "/#latest-posts" : `/?page=${page}#latest-posts`;
}

export default function LatestArticles({ articles, page, totalPages }: LatestArticlesProps) {
  return (
    <section id="latest-posts" className="scroll-mt-24">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">Latest Guest Posts</h2>
          <p className="mt-2 text-sm text-slate-600">Fresh articles from writers, businesses and agencies on RANKINGPOST.</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <form action="/blog" role="search" aria-label="Search guest posts" className="flex min-w-0 flex-1 rounded-xl border border-slate-200 bg-white sm:flex-initial">
            <input type="search" name="q" aria-label="Search posts or authors" placeholder="Search posts or authors…" required className="min-w-0 flex-1 px-3 py-2.5 text-sm text-slate-900 sm:w-48" />
            <button type="submit" className="px-3 text-sm font-semibold text-indigo-700 hover:text-indigo-900">Search</button>
          </form>
          <Link href="/blog" className="rounded-xl border border-indigo-200 bg-white px-3 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">View All Blog</Link>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article, index) => (
          <PostListCard key={article.id} article={article} lead={page === 1 && index === 0} />
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        hrefForPage={pageHref}
        label="Latest guest posts pages"
      />
    </section>
  );
}
