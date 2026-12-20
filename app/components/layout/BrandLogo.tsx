import Image from "next/image";
import Link from "next/link";
import brandMark from "@/public/logo.png";

export default function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="RANKINGPOST home"
      className={`inline-flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand min-[420px]:gap-2.5 ${className}`}
    >
      <Image
        src={brandMark}
        alt=""
        width={40}
        height={40}
        preload
        className="size-8 shrink-0 rounded-[26%] shadow-md shadow-indigo-600/25 min-[420px]:size-10"
      />
      <span aria-hidden="true" className="flex flex-col gap-1">
        <span className="text-[15px] font-bold leading-none tracking-tight text-ink min-[420px]:text-xl">RANKINGPOST</span>
        <span className="text-[8px] font-semibold leading-none tracking-[0.14em] text-brand-strong uppercase min-[420px]:text-[10px]">Guest Post &amp; SEO</span>
      </span>
    </Link>
  );
}
