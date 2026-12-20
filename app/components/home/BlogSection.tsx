import type { ArticleListItem } from "@/app/data/articles";
import LatestArticles from "@/app/components/home/LatestArticles";

interface BlogSectionProps {
  latest: ArticleListItem[];
  page: number;
  totalPages: number;
}

export default function BlogSection({ latest, page, totalPages }: BlogSectionProps) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
      {latest.length === 0 ? (
        <p className="py-16 text-center text-muted">No articles published yet.</p>
      ) : (
        <LatestArticles articles={latest} page={page} totalPages={totalPages} />
      )}
    </div>
  );
}
