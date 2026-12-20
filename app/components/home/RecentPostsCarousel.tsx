"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import PostImage from "@/app/components/blog/PostImage";
import type { ArticleListItem } from "@/app/data/articles";
import styles from "./RecentPostsCarousel.module.css";

const AUTOPLAY_MS = 2000;
const SWIPE_THRESHOLD_PX = 50;
const controlClass = "grid size-9 place-items-center rounded-full bg-slate-950/80 text-white hover:bg-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300";

function ControlIcon({ kind }: { kind: "previous" | "next" | "play" | "pause" }) {
  const paths = {
    previous: "m15 18-6-6 6-6",
    next: "m9 18 6-6-6-6",
    play: "m9 5 11 7-11 7z",
    pause: "M9 5v14m6-14v14",
  };

  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[kind]} />
    </svg>
  );
}

export default function RecentPostsCarousel({ articles }: { articles: ArticleListItem[] }) {
  const count = articles.length;
  const [position, setPosition] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [cardFocused, setCardFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const pointerStartX = useRef<number | null>(null);
  const suppressClick = useRef(false);
  const index = count ? ((position % count) + count) % count : 0;

  useEffect(() => {
    if (count < 2 || paused || hovered || cardFocused) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion.matches) setPosition((current) => current + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [count, paused, hovered, cardFocused, position]);

  if (!count) return null;

  function move(step: number) {
    setPosition((current) => current + step);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = pointerStartX.current;
    pointerStartX.current = null;
    if (start === null || Math.abs(event.clientX - start) < SWIPE_THRESHOLD_PX) return;

    suppressClick.current = true;
    move(event.clientX < start ? 1 : -1);
  }

  return (
    <section aria-roledescription="carousel" aria-label="Featured guest posts" className={styles.section}>
        <div
          className={styles.stage}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setCardFocused(true)}
          onBlur={() => setCardFocused(false)}
          onPointerDown={(event) => {
            pointerStartX.current = count > 1 && event.pointerType !== "mouse" ? event.clientX : null;
            suppressClick.current = false;
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartX.current = null;
          }}
          onClickCapture={(event) => {
            if (event.detail !== 0 && suppressClick.current) {
              event.preventDefault();
              suppressClick.current = false;
            }
          }}
        >
          {articles.map((article, slide) => {
            const active = slide === index;

            return (
              <div
                key={article.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slide + 1} of ${count}`}
                aria-hidden={!active}
                inert={!active}
                data-active={active}
                className={styles.slide}
              >
                <div className={styles.cover}>
                  {article.image && (
                    <PostImage
                      src={article.image}
                      alt=""
                      sizes="(min-width: 1280px) 600px, (min-width: 1024px) 46vw, 100vw"
                      preload={slide === 0}
                    />
                  )}
                  <div className="absolute top-4 left-4 z-10 flex max-w-[calc(100%-7rem)] gap-1.5 text-[11px] font-semibold">
                    <span className="shrink-0 rounded-full bg-indigo-600 px-2.5 py-1 text-white">Featured</span>
                    <span className="truncate rounded-full bg-white px-2.5 py-1 text-slate-900">{article.category}</span>
                  </div>
                  <div className="relative z-10 mt-auto min-w-0 p-4 sm:p-5">
                    <p className="mb-1 line-clamp-1 text-xs text-slate-200">{article.date} · {article.author}</p>
                    <h2 className="line-clamp-2 break-words text-xl font-bold leading-snug text-white sm:text-2xl">{article.title}</h2>
                  </div>
                </div>
                <div className="flex min-h-32 flex-col items-start justify-between gap-3 px-4 py-4 sm:px-5">
                  {article.excerpt && <p className="line-clamp-2 text-sm leading-relaxed text-slate-300">{article.excerpt}</p>}
                  <Link href={`/blog/${article.slug}`} className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600" aria-label={`Read full post: ${article.title}`}>
                    Read Full Post <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
            );
          })}
          {count > 1 && (
            <>
              <div className="absolute top-3 right-3 z-20 flex gap-2">
                <button type="button" onClick={() => move(-1)} aria-label="Previous post" className={controlClass}>
                  <ControlIcon kind="previous" />
                </button>
                <button type="button" onClick={() => move(1)} aria-label="Next post" className={controlClass}>
                  <ControlIcon kind="next" />
                </button>
              </div>
              <div className="absolute right-3 bottom-4 z-20 flex items-center sm:right-5">
                {articles.map((article, slide) => (
                  <button key={article.id} type="button" aria-label={`Featured slide ${slide + 1}`} aria-current={slide === index ? "true" : undefined} onClick={() => setPosition(slide)} className="grid h-8 min-w-4 place-items-center px-1">
                    <span className={`h-2 rounded-full ${slide === index ? "w-5 bg-indigo-400" : "w-2 bg-slate-500"}`} />
                  </button>
                ))}
                <button type="button" onClick={() => setPaused((current) => !current)} aria-label={paused ? "Play automatic rotation" : "Pause automatic rotation"} className={`${controlClass} ml-1 size-8 motion-reduce:hidden`}>
                  <ControlIcon kind={paused ? "play" : "pause"} />
                </button>
              </div>
            </>
          )}
        </div>
    </section>
  );
}
