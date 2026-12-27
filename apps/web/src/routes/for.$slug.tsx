import { createFileRoute, notFound } from "@tanstack/react-router";
import { NicheMarketingPage } from "@/components/niche-page";
import { nicheBySlug, SITE_URL } from "@/lib/site";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/for/$slug")({
  loader: ({ params }) => {
    const niche = nicheBySlug(params.slug);
    if (!niche) throw notFound();
    return niche;
  },
  head: ({ loaderData: niche }) => pageHead(niche ? {
    title: niche.metaTitle,
    description: niche.metaDescription,
    keywords: [...niche.keywords],
    openGraph: {
      title: niche.metaTitle,
      description: niche.metaDescription,
      url: `${SITE_URL}/for/${niche.slug}`,
      type: "website",
    },
    twitter: { card: "summary_large_image", title: niche.metaTitle, description: niche.metaDescription },
  } : { title: "Page not found", robots: "noindex, nofollow" }, niche ? `/for/${niche.slug}` : "/for"),
  component: NicheRoute,
});

function NicheRoute() {
  return <NicheMarketingPage niche={Route.useLoaderData()} />;
}
