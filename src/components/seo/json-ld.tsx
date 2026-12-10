import { jsonLdScriptProps } from "@/lib/seo/jsonld";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script {...jsonLdScriptProps(data)} />;
}
