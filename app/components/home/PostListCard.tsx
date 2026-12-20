import Link from "next/link";
import PostImage from "@/app/components/blog/PostImage";
import type { ArticleListItem } from "@/app/data/articles";

export default function PostListCard({ article, lead = false }: { article: ArticleListItem; lead?: boolean }) {
  return (
    <article className={`flex min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm ${lead ? "sm:col-span-2" : ""}`}>
      <Link href={`/blog/${article.slug}`} className="group flex w-full min-w-0 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-500">
        <div className={`relative overflow-hidden bg-linear-to-br from-indigo-700 to-slate-900 ${lead ? "aspect-[2/1] sm:aspect-[2.4/1]" : "aspect-[2/1]"}`}>
          {article.image && (
            <PostImage
              src={article.image}
              alt=""
              sizes={lead ? "(min-width: 1280px) 800px, (min-width: 1024px) 65vw, 100vw" : "(min-width: 1280px) 395px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
            />
          )}
          <span className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-800">{article.category}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <p className="mb-2 text-xs text-slate-600">{article.date}</p>
          <h3 className={`line-clamp-2 break-words font-bold leading-snug text-slate-900 group-hover:text-indigo-700 ${lead ? "text-xl sm:text-2xl" : "text-lg"}`}>{article.title}</h3>
          {article.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{article.excerpt}</p>}
          <div className="mt-auto pt-4">
            <div className="flex min-w-0 items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
              <span className="truncate font-medium text-slate-700">{article.author}</span>
              <span className="shrink-0 font-semibold text-indigo-700">Read {lead ? "article" : "more"} <span aria-hidden="true">→</span></span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
