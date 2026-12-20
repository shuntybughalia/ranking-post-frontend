import Link from "next/link";
import PostImage from "@/app/components/blog/PostImage";
import type { ArticleListItem } from "@/app/data/articles";

const TOPIC_LIMIT = 12;

interface Topic {
  name: string;
  count: number;
  /** Newest post in the topic, used for the card image. */
  latest: ArticleListItem;
}

/** Topics with published posts, largest first. Expects newest-first posts. */
function topicsFrom(articles: ArticleListItem[]): Topic[] {
  const topics = new Map<string, Topic>();

  for (const article of articles) {
    const topic = topics.get(article.category);
    if (topic) topic.count += 1;
    else topics.set(article.category, { name: article.category, count: 1, latest: article });
  }

  return [...topics.values()].sort((a, b) => b.count - a.count).slice(0, TOPIC_LIMIT);
}

/** Homepage grid of blog categories with live article counts. */
export default function TopicsSection({ articles }: { articles: ArticleListItem[] }) {
  const topics = topicsFrom(articles);
  if (topics.length === 0) return null;

  return (
    <section aria-labelledby="topics-heading" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 md:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="topics-heading" className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Explore Articles by Topic
          </h2>
          <p className="mt-2 text-sm text-slate-600">Find guest posts in the subjects you care about.</p>
        </div>
        <Link href="/blog" className="rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
          View All Articles
        </Link>
      </div>

      <ul className="grid gap-3 min-[360px]:grid-cols-2 lg:grid-cols-4">
        {topics.map((topic) => (
          <li key={topic.name}>
            <Link
              href={`/blog?category=${encodeURIComponent(topic.name)}`}
              className="group flex h-full items-center gap-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-2.5 transition-colors hover:border-indigo-300 sm:gap-3 sm:p-3"
            >
              <span className="relative block size-9 shrink-0 overflow-hidden rounded-lg bg-indigo-100 sm:size-11">
                {topic.latest.image && (
                  <PostImage
                    src={topic.latest.image}
                    alt=""
                    sizes="44px"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
                  />
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="break-words text-xs font-bold leading-snug text-slate-900 group-hover:text-indigo-700 sm:text-sm">
                  {topic.name}
                </span>
                <span className="text-xs text-slate-600">
                  {topic.count} {topic.count === 1 ? "Article" : "Articles"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
