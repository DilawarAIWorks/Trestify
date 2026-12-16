import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import type { CategoryDefinition } from "@/lib/themes/registry";
import type { ThemeDefinition } from "@/types/theme";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface ThemePreviewCardProps {
  category: Pick<CategoryDefinition, "slug" | "image" | "name" | "tagline">;
  theme: ThemeDefinition;
  count: number;
  className?: string;
  tall?: boolean;
}

export function ThemePreviewCard({
  category,
  theme,
  count,
  className,
  tall = false,
}: ThemePreviewCardProps) {
  return (
    <Link
      href={`/category/${category.slug}`}
      data-theme={theme.id}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-line bg-bg text-ink transition-transform duration-300 hover:-translate-y-1",
        className,
      )}
      style={{
        background: theme.palette.bg,
        color: theme.palette.textPrimary,
        borderColor: theme.palette.border,
      }}
      aria-label={`Explore ${category.name}`}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-accent-soft",
          tall ? "aspect-[4/5]" : "aspect-[16/11]",
        )}
      >
        <ProductImage
          sizes="(min-width: 1280px) 410px, (min-width: 1024px) 32vw, (min-width: 640px) 47vw, 92vw"
          src={category.image}
          alt={`${category.name} selection`}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, transparent 35%, ${theme.palette.bg} 100%)`,
            opacity: 0.55,
          }}
        />
        <span
          className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em]"
          style={{
            background: theme.palette.surface,
            color: theme.palette.textPrimary,
            border: `1px solid ${theme.palette.border}`,
          }}
        >
          {category.name}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col gap-2 px-5 pb-5 pt-4">
        <p
          className="text-[0.62rem] font-semibold uppercase tracking-[0.16em]"
          style={{ color: theme.palette.accent }}
        >
          {theme.kicker}
        </p>
        <div className="flex items-baseline justify-between gap-3">
          <h3
            className="text-2xl font-semibold tracking-[-0.02em]"
            style={{ fontFamily: theme.fonts.display }}
          >
            {category.name}
          </h3>
          <span className="text-xs text-muted">
            {count} {count === 1 ? "piece" : "pieces"}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-muted">{category.tagline}</p>
        <span
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold"
          style={{ color: theme.palette.accent }}
        >
          Enter the edit
          <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
