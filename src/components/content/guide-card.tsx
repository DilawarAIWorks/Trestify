import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import type { Guide, Post } from "@/types/content";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { formatDate, truncate } from "@/lib/utils";

interface GuideCardProps {
  guide: Guide;
  image?: string;
  compact?: boolean;
  featured?: boolean;
}

export function GuideCard({ guide, image, compact = false, featured = false }: GuideCardProps) {
  return (
    <article
      className={`group surface overflow-hidden transition-shadow hover:shadow-[var(--shadow-card)] ${
        featured ? "md:grid md:grid-cols-[1.05fr_1fr]" : "flex flex-col"
      }`}
    >
      {image ? (
        <Link
          href={`/best/${guide.slug}`}
          className={`relative block overflow-hidden bg-accent-soft ${
            featured ? "aspect-[16/10] md:aspect-auto md:h-full" : "aspect-[16/9]"
          }`}
          aria-label={guide.title}
        >
          <ProductImage
            sizes="(min-width: 1280px) 490px, (min-width: 768px) 46vw, 92vw"
            src={image}
            alt={guide.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <span className="absolute left-3 top-3 pill">{guide.category}</span>
        </Link>
      ) : null}
      <div className={`flex flex-1 flex-col gap-2.5 ${compact ? "p-4" : "p-5 md:p-6"}`}>
        {!image ? (
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-accent">
            {guide.category} · Buying guide
          </p>
        ) : (
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-muted">
            Buying guide
          </p>
        )}
        <h3
          className={`font-display font-semibold leading-[1.12] tracking-[-0.015em] ${
            featured ? "text-2xl md:text-3xl" : compact ? "text-lg" : "text-xl"
          }`}
        >
          <Link href={`/best/${guide.slug}`} className="hover:text-accent">
            {guide.title}
          </Link>
        </h3>
        <p className="text-sm leading-relaxed text-muted">
          {truncate(guide.dek, compact ? 110 : featureTrim(featured))}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="text-[0.7rem] text-muted">
            {guide.readTime} · Updated {formatDate(guide.updatedAt, { month: "short", day: "numeric", year: "numeric" })}
          </span>
          <Link
            href={`/best/${guide.slug}`}
            aria-label={`Read ${guide.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-muted transition-colors group-hover:border-accent group-hover:text-accent"
          >
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function featureTrim(featured: boolean): number {
  return featured ? 240 : 150;
}

export function PostCard({ post, compact = false }: { post: Post; compact?: boolean }) {
  return (
    <article className="group flex flex-col gap-2 border-t border-line pt-5">
      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-accent">
        {post.category} · Journal
      </p>
      <h3
        className={`font-display font-semibold leading-[1.15] tracking-[-0.015em] ${
          compact ? "text-lg" : "text-xl"
        }`}
      >
        <Link href={`/blog/${post.slug}`} className="hover:text-accent">
          {post.title}
        </Link>
      </h3>
      <p className="text-sm leading-relaxed text-muted">{truncate(post.dek, compact ? 110 : 150)}</p>
      <div className="mt-1 flex items-center gap-2 text-[0.7rem] text-muted">
        <span>{post.readTime}</span>
        <span aria-hidden="true">·</span>
        <span>{formatDate(post.updatedAt, { month: "short", day: "numeric" })}</span>
        <Link href={`/blog/${post.slug}`} className="ml-auto link-accent text-xs">
          Read
        </Link>
      </div>
    </article>
  );
}
