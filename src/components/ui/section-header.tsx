import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  link?: { href: string; label: string };
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({
  kicker,
  title,
  description,
  link,
  align = "left",
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "section-head",
        align === "center" && "flex-col items-center text-center",
        className,
      )}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        {kicker ? <p className="kicker mb-3">{kicker}</p> : null}
        <h2>{title}</h2>
        {description ? (
          <p className={cn("body-copy mt-3", align === "center" && "mx-auto")}>
            {description}
          </p>
        ) : null}
      </div>
      {link ? (
        <Link href={link.href} className="link-underline shrink-0 text-sm">
          {link.label}
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}
