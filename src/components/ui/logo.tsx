import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  className?: string;
  /** Wordmark size token. */
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
}

const sizes: Record<NonNullable<LogoProps["size"]>, string> = {
  sm: "text-lg",
  md: "text-[1.35rem]",
  lg: "text-2xl",
};

export function Logo({ href = "/", className, size = "md" }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="Trestify home"
      className={cn(
        "inline-flex items-baseline gap-[0.15em] font-display font-semibold tracking-[-0.03em]",
        sizes[size],
        className,
      )}
    >
      <span>Trestify</span>
      <span
        aria-hidden="true"
        className="inline-block h-[0.34em] w-[0.34em] rounded-full bg-accent"
      />
    </Link>
  );
}
