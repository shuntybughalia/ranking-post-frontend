import Link from "next/link";
import type { ReactNode } from "react";

interface Step {
  title: string;
  text: string;
  tags: string[];
  icon: ReactNode;
}

const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

// Matches how posting works on the site (see PostForm and lib/internal-links).
const steps: Step[] = [
  {
    title: "Contact the Admin",
    text: "Contact the RankingPost team to discuss your guest post.",
    tags: ["Guest Posting"],
    icon: (
      <svg {...iconProps}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M19 8v6M22 11h-6" />
      </svg>
    ),
  },
  {
    title: "Write Your Article",
    text: "Use the built-in editor to write, format and add images by URL. Your draft saves automatically as you go.",
    tags: ["Rich Editor", "Auto-Save", "Images"],
    icon: (
      <svg {...iconProps}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
      </svg>
    ),
  },
  {
    title: "Add an Internal Link",
    text: "Link to at least one other RANKINGPOST page, such as a related article. It's required before you can publish.",
    tags: ["Required", "Internal Linking"],
    icon: (
      <svg {...iconProps}>
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  {
    title: "Optimise for SEO",
    text: "Choose your URL, meta title, meta description and tags, and add FAQs to help your post show up in search and AI answers.",
    tags: ["Meta Tags", "Custom URL", "FAQs"],
    icon: (
      <svg {...iconProps}>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    ),
  },
  {
    title: "Send Your Draft for Review",
    text: "Share your draft with the admin for review and publishing.",
    tags: ["Sitemap", "Schema"],
    icon: (
      <svg {...iconProps}>
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
      </svg>
    ),
  },
  {
    title: "Track and Update",
    text: "See how many views each post gets in My Posts, and edit your content or SEO details whenever you like.",
    tags: ["Views", "Edit Anytime"],
    icon: (
      <svg {...iconProps}>
        <path d="M3 3v18h18" />
        <path d="m19 9-5 5-4-4-3 3" />
      </svg>
    ),
  },
];

export default function HowToPost() {
  return (
    <section aria-labelledby="how-to-post-heading" className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8 sm:py-14">
      <div className="rounded-3xl bg-[#131b35] px-4 py-8 text-white sm:px-8 sm:py-10">
        <h2 id="how-to-post-heading" className="text-2xl font-bold tracking-tight sm:text-3xl">How to Post on RANKINGPOST</h2>
        <p className="mt-2 text-sm text-slate-300">From a free account to a live, search-friendly article in six steps.</p>

        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-xl border border-white/15 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-2 text-indigo-200">
                <span className="grid size-9 place-items-center rounded-lg bg-indigo-400/15">{step.icon}</span>
                <span className="text-xs font-semibold">Step {index + 1}</span>
              </div>
              <h3 className="mt-3 font-bold">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{step.text}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {step.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-white/10 px-2 py-1 text-[11px] text-indigo-100">{tag}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <Link href="/contact-us" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500">
          Contact Admin to Publish
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
}
