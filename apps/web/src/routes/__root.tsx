import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { ThemeProvider } from "@/components/theme-provider";
import { pageHead } from "@/lib/seo";
import stylesheet from "@/styles.css?url";
import type { ReactNode } from "react";

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#eef1f4" },
      { name: "author", content: "Wormhole" },
      { name: "creator", content: "Wormhole" },
      { name: "category", content: "technology" },
      ...pageHead(matches.some((match) => match.status === "notFound" || match._notFound)
        ? { title: "Page not found", robots: "noindex, nofollow" }
        : {}, "/").meta,
    ],
    links: [
      { rel: "stylesheet", href: stylesheet },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  shellComponent: RootDocument,
  component: Outlet,
  errorComponent: ({ reset }) => (
    <section className="site-section" role="alert">
      <h1>Couldn’t load this page</h1>
      <p>Please try again or return to the <a href="/">homepage</a>.</p>
      <button type="button" className="site-btn" onClick={reset}>Try again</button>
    </section>
  ),
});

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <a href="#main-content" className="skip-to-content">Skip to content</a>
          <main id="main-content">{children}</main>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
