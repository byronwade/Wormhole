import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import {
  DocsArticle,
  DocsCode,
  DocsHeader,
  DocsLinkGrid,
  DocsTable,
} from "@/components/docs-ui";

const metadata = {
  title: "wormhole config",
  description: "Inspect and update Wormhole configuration.",
};

function ConfigCliPage() {
  return (
    <DocsArticle>
      <DocsHeader
        crumbs={[
          { href: "/docs", label: "Docs" },
          { href: "/docs/cli", label: "CLI" },
          { label: "config" },
        ]}
        title="wormhole config"
        lead="Read and write local configuration without hunting through files."
      />

      <DocsCode>{`wormhole config list
wormhole config get <key>
wormhole config set <key> <value>`}</DocsCode>

      <DocsTable
        headers={["Key area", "Examples"]}
        rows={[
          ["Cache", "cache directory, size caps"],
          ["Network", "bind address, signal URL"],
          ["Mount", "default mount root, FUSE flags"],
        ]}
      />

      <DocsLinkGrid
        items={[
          { href: "/docs/configuration", title: "Configuration guide", desc: "Full reference" },
          { href: "/docs/cli/cache", title: "cache", desc: "Cache commands" },
          { href: "/docs/self-hosting", title: "Self-hosting", desc: "Signal server" },
        ]}
      />

      <p className="docs-footer-nav">
        <Link to="/docs/cli">← All CLI commands</Link>
      </p>
    </DocsArticle>
  );
}

export const Route = createFileRoute("/docs/cli/config")({
  head: () => pageHead(metadata, "/docs/cli/config"),
  component: ConfigCliPage,
});
