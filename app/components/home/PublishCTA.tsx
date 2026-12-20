import Link from "next/link";
import type { ArticleListItem } from "@/app/data/articles";

const contributorColors = [
  "bg-indigo-100 text-indigo-800",
  "bg-emerald-100 text-emerald-800",
  "bg-amber-100 text-amber-900",
  "bg-sky-100 text-sky-800",
  "bg-rose-100 text-rose-800",
];

function recentContributors(articles: ArticleListItem[]) {
  const latestByAuthor = new Map<string, ArticleListItem>();

  for (const article of articles) {
    const name = article.author.trim().toLowerCase();
    if (!name || latestByAuthor.has(name)) continue;
    latestByAuthor.set(name, article);
    if (latestByAuthor.size === 8) break;
  }

  return [...latestByAuthor.values()];
}

export default function PublishCTA({ articles }: { articles: ArticleListItem[] }) {
  const contributors = recentContributors(articles);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
      {contributors.length > 0 && (
        <section aria-labelledby="contributors-heading" className="py-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 id="contributors-heading" className="flex items-center gap-2 text-sm font-bold tracking-wide text-slate-900 uppercase">
              <span className="size-2 rounded-full bg-indigo-600" aria-hidden="true" />
              Meet Our Contributors
            </h2>
            <Link href="/contact-us" className="text-xs font-semibold text-indigo-700 hover:underline">Contact Admin to Publish <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="flex gap-2 overflow-x-auto pb-2">
            {contributors.map((article, index) => (
              <li key={article.id} className="shrink-0">
                <Link href={`/blog/${article.slug}`} title={article.title} className="flex max-w-48 items-center gap-2 rounded-full border border-slate-200 bg-white py-1.5 pr-3 pl-1.5 hover:border-indigo-400">
                  <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-bold ${contributorColors[index % contributorColors.length]}`}>
                    {article.author.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-slate-900">{article.author}</span>
                    <span className="block truncate text-[11px] text-slate-600">{article.category}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-3 flex flex-col items-start justify-between gap-4 rounded-2xl bg-linear-to-r from-indigo-950 via-[#252060] to-[#183b53] p-5 text-white sm:flex-row sm:items-center sm:p-6">
        <div>
          <h2 className="text-lg font-bold">RANKINGPOST Free SEO Tools</h2>
          <p className="mt-1 text-sm leading-relaxed text-indigo-100">Create editable guest post drafts with SEO metadata and FAQs.</p>
        </div>
        <Link href="/guest-post-generator" className="shrink-0 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-600">Launch SEO Tools <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
