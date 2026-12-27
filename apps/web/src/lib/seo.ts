import { DEFAULT_DESCRIPTION, SEO_KEYWORDS, SITE_NAME, SITE_URL, TAGLINE } from "./site";

type SocialMetadata = { title?: string; description?: string; url?: string; type?: string; siteName?: string; locale?: string };
type PageMetadata = {
  title?: string | { absolute: string };
  description?: string;
  keywords?: readonly string[];
  alternates?: { canonical: string };
  openGraph?: SocialMetadata;
  twitter?: { card?: string; title?: string; description?: string };
  robots?: string;
};

/** One complete head per page; child routes replace inherited tags by name. */
export function pageHead(metadata: PageMetadata, pathname: string) {
  const title = typeof metadata.title === "object"
    ? metadata.title.absolute
    : metadata.title ? `${metadata.title} · ${SITE_NAME}` : `${SITE_NAME} — ${TAGLINE}`;
  const description = metadata.description ?? DEFAULT_DESCRIPTION;
  const canonical = new URL(metadata.alternates?.canonical ?? pathname, SITE_URL).href;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "keywords", content: (metadata.keywords ?? SEO_KEYWORDS).join(", ") },
      { name: "robots", content: metadata.robots ?? "index, follow, max-image-preview:large, max-snippet:-1" },
      { property: "og:title", content: metadata.openGraph?.title ?? title },
      { property: "og:description", content: metadata.openGraph?.description ?? description },
      { property: "og:url", content: metadata.openGraph?.url ?? canonical },
      { property: "og:type", content: metadata.openGraph?.type ?? "website" },
      { property: "og:site_name", content: metadata.openGraph?.siteName ?? SITE_NAME },
      { property: "og:locale", content: metadata.openGraph?.locale ?? "en_US" },
      { name: "twitter:card", content: metadata.twitter?.card ?? "summary_large_image" },
      { name: "twitter:title", content: metadata.twitter?.title ?? title },
      { name: "twitter:description", content: metadata.twitter?.description ?? description },
    ],
    links: metadata.robots?.includes("noindex") ? [] : [{ rel: "canonical", href: canonical }],
  };
}
