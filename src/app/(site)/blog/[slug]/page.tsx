import { getCatalogProducts } from "@/lib/catalog";
import { getEditor } from "@/lib/env";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { PostCard } from "@/components/content/guide-card";
import { AffiliateDisclosure } from "@/components/ui/disclosure";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getPostBySlug, getPosts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo/metadata";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { formatDate } from "@/lib/utils";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

// Generate each public path on first request, then use the layout's ISR interval.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return buildMetadata({
      title: "Post not found",
      description: "This journal entry is no longer available.",
      path: `/blog/${slug}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.dek,
    path: `/blog/${post.slug}`,
    type: "article",
    modifiedTime: post.updatedAt,
    section: post.category,
  });
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const mentioned = (await getCatalogProducts()).filter(p => post.productSlugs?.includes(p.slug));
  const more = getPosts()
    .filter((item) => item.slug !== post.slug)
    .slice(0, 2);

  return (
    <div className="bg-bg text-ink">
      <JsonLd
        data={articleJsonLd({
          title: post.title,
          description: post.seoDescription || post.dek,
          path: `/blog/${post.slug}`,
          datePublished: post.updatedAt,
          dateModified: post.updatedAt,
          section: post.category,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Journal", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />

      <article>
        <header className="border-b border-line">
          <div className="container-prose py-10 md:py-14">
            <Breadcrumbs
              items={[
                { name: "Journal", path: "/blog" },
                { name: post.title, path: `/blog/${post.slug}` },
              ]}
              includeJsonLd={false}
            />
            <p className="kicker mt-8">{post.category} · Journal</p>
            <h1 className="display-lg mt-4">{post.title}</h1>
            <p className="lede mt-4">{post.dek}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
              <span>Updated {formatDate(post.updatedAt, { month: "long", day: "numeric", year: "numeric" })}</span>
              <span aria-hidden="true">·</span>
              <Link href="/about">{getEditor().name}</Link>
              <span>{post.readTime}</span>
              <span aria-hidden="true">·</span>
              <span>Trestify Editorial</span>
            </div>
          </div>
        </header>

        <div className="container-prose py-10 md:py-14">
          <p className="editorial-prose">{post.intro}</p>
          <div className="editorial-prose mt-6">
            {post.blocks.map((block, index) => {
              const key = `${block.type}-${index}`;
              if (block.type === "heading" && block.text) {
                return <h2 key={key}>{block.text}</h2>;
              }
              if (block.type === "quote" && block.text) {
                return <blockquote key={key}>{block.text}</blockquote>;
              }
              if (block.type === "list" && block.items) {
                return (
                  <ul key={key}>
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                );
              }
              if (block.text) return <p key={key}>{block.text}</p>;
              return null;
            })}
          </div>

          <div className="mt-10 border-t border-line pt-6">
            {mentioned.length > 0 && (
              <section className="mb-5">
                <h2 className="font-display text-xl font-semibold">Compare the two sets</h2>
                {mentioned.map(product => <p key={product.slug} className="mt-2">
                  <Link className="link-accent" href={`/products/${product.slug}`}>{product.name}</Link>
                </p>)}
              </section>
            )}
            <AffiliateDisclosure />
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <Link href="/blog" className="link-underline text-sm">
              ← Back to the journal
            </Link>
            <Link href="/products" className="btn btn-primary btn-sm">
              Browse the edit
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </article>

      {more.length > 0 ? (
        <section className="border-t border-line">
          <div className="container-page section-tight">
            <p className="kicker mb-6">Keep reading</p>
            <div className="grid gap-8 md:grid-cols-2">
              {more.map((item) => (
                <PostCard key={item.slug} post={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
