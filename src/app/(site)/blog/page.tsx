import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { PostCard } from "@/components/content/guide-card";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { DemoCatalogNote } from "@/components/ui/disclosure";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getPosts } from "@/lib/content";
import { THEMES } from "@/lib/themes/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { isDemoMode } from "@/lib/env";

export const metadata: Metadata = buildMetadata({
  title: "The Journal — Notes on Living With Fewer, Better Things",
  description:
    "Essays and field notes from the Trestify editorial desk: how we research products, judge quality, and think about the objects we keep.",
  path: "/blog",
  keywords: ["product journal", "editorial essays", "minimalism", "product research"],
});

export default function BlogIndexPage() {
  const posts = getPosts();
  const theme = THEMES.global;
  const [lead, ...rest] = posts;

  return (
    <div className="bg-bg text-ink">
      <section className="hero-shell border-b border-line">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="container-page hero-content py-10 md:py-14">
          <Breadcrumbs items={[{ name: "Journal", path: "/blog" }]} includeJsonLd={false} />
          <div className="mt-8 max-w-3xl">
            <p className="kicker">The journal</p>
            <h1 className="display-lg mt-4">Notes on living with fewer, better things.</h1>
            <p className="lede mt-4">
              Longer thoughts on materials, maintenance, and the difference
              between a product that is new and a product that is good. Written
              by the same people who maintain the catalogue.
            </p>
            {isDemoMode() ? (
              <div className="mt-5">
                <DemoCatalogNote />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page">
          {posts.length === 0 ? (
            <div className="empty-state">
              <p className="font-display text-2xl text-ink">The journal is being written.</p>
              <p className="max-w-md">
                Posts appear here after editorial review. The product catalogue
                remains available in the meantime.
              </p>
              <Link href="/products" className="btn btn-primary btn-sm">
                Browse the edit
              </Link>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
              <div>
                {lead ? (
                  <article className="group">
                    <p className="kicker mb-3">{lead.category}</p>
                    <h2 className="display-md max-w-[22ch]">
                      <Link href={`/blog/${lead.slug}`} className="hover:text-accent">
                        {lead.title}
                      </Link>
                    </h2>
                    <p className="lede mt-4">{lead.dek}</p>
                    <div className="mt-4 flex items-center gap-3 text-xs text-muted">
                      <span>{lead.readTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>Updated {new Date(lead.updatedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</span>
                    </div>
                    <Link href={`/blog/${lead.slug}`} className="btn btn-primary mt-6">
                      Read the note
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  </article>
                ) : null}
              </div>
              <div className="space-y-6 border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <p className="kicker-plain">More from the desk</p>
                {rest.map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
                {rest.length === 0 ? (
                  <p className="text-sm text-muted">More notes are in progress.</p>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
