import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { SiteShell } from "@/components/site-shell";
import { ChangelogList } from "@/components/changelog-list";

const metadata = {
  title: "Changelog — Product updates",
  description:
    "Wormhole release notes: P2P mounts, playhead prefetch, and CLI updates for editors and developers. Newest first.",
  alternates: { canonical: "/changelog" },
};

function ChangelogPage() {
  return (
    <SiteShell active="changelog">
      <section className="site-section">
        <div className="site-section__intro">
          <h2>Changelog</h2>
          <p>Release notes from GitHub. Newest first.</p>
        </div>
        <ChangelogList />
      </section>
    </SiteShell>
  );
}

export const Route = createFileRoute("/changelog")({
  head: () => pageHead(metadata, "/changelog"),
  component: ChangelogPage,
});
