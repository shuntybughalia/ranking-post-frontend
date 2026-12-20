import Link from "next/link";
import type { ArticleListItem } from "@/app/data/articles";
import RecentPostsCarousel from "./RecentPostsCarousel";
import styles from "./HomeHero.module.css";

export default function HomeHero({ articles }: { articles: ArticleListItem[] }) {
  const stats = [
    { label: "Live guest posts", value: articles.length },
    { label: "Active topics", value: new Set(articles.map((article) => article.category)).size },
    { label: "Contributors", value: new Set(articles.map((article) => article.author.trim().toLowerCase()).filter(Boolean)).size },
  ];

  return (
    <section aria-labelledby="home-heading" className={styles.hero}>
      <div className={`mx-auto grid w-full max-w-7xl items-center gap-9 px-4 py-12 sm:px-8 sm:py-16 lg:gap-12 lg:py-20 ${articles.length ? "lg:grid-cols-2" : ""}`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-indigo-100">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-300" />
            Free guest posting · Built-in SEO tools · XML sitemap
          </p>
          <h1 id="home-heading" className="mt-5 max-w-3xl text-[clamp(2.125rem,4.2vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
            Grow Your Traffic with <span className={styles.highlight}>Proven SEO</span> Guest Posts
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Publish search-friendly articles on <strong className="text-white">RANKINGPOST</strong>. Generate guest post drafts, add SEO metadata and FAQs, and track how your published posts perform.
          </p>
          <div className="mt-7 flex flex-wrap gap-2.5 text-sm font-semibold">
            <Link href="/contact-us" className="rounded-xl bg-indigo-600 px-4 py-3 text-white shadow-lg shadow-indigo-950/30 hover:bg-indigo-500">Contact Admin to Publish</Link>
            <Link href="/guest-post-generator" className="rounded-xl border border-emerald-300/25 bg-emerald-400/10 px-4 py-3 text-emerald-100 hover:bg-emerald-400/20">Try Free SEO Tools</Link>
            <Link href="/services" className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white hover:bg-white/15">Explore SEO Services <span aria-hidden="true">→</span></Link>
          </div>
          {articles.length > 0 && (
            <dl className="mt-7 grid max-w-lg grid-cols-3 gap-2 sm:gap-3">
              {stats.map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse gap-1 rounded-xl border border-white/15 bg-slate-950/30 p-2.5 sm:p-3">
                  <dt className="text-[11px] leading-tight text-slate-300 sm:text-xs">{label}</dt>
                  <dd className="text-xl font-bold text-white sm:text-2xl">{value.toLocaleString("en-US")}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <RecentPostsCarousel articles={articles.slice(0, 6)} />
      </div>
    </section>
  );
}
