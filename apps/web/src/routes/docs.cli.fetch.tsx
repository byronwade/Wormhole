import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { Link } from "@tanstack/react-router";
import {
  DocsArticle,
  DocsCode,
  DocsHeader,
  DocsLinkGrid,
  DocsNote,
} from "@/components/docs-ui";

const metadata = {
  title: "wormhole fetch",
  description: "Resolve a content magnet locally or from the peer mesh.",
};

function FetchCliPage() {
  return (
    <DocsArticle>
      <DocsHeader
        crumb={{ label: "CLI", href: "/docs/cli" }}
        title="wormhole fetch"
        description="Look up a blake3 / wormhole:magnet chunk in the local store, or pull it from a peer."
      />
      <DocsCode>{`wormhole fetch blake3:<64-hex>
wormhole fetch wormhole:magnet:blake3:<64-hex>
wormhole fetch --check blake3:<64-hex>

# Remote / mesh
wormhole fetch --from 192.168.1.10:4433 blake3:<64-hex>
wormhole fetch --from studio-render   # default port 4433
wormhole peers add 192.168.1.10:4433 --name studio
wormhole fetch blake3:<64-hex>        # tries registered peers`}</DocsCode>
      <DocsNote>
        Missing chunks exit non-zero. With <code>--from</code>, Wormhole opens a
        QUIC stream and requests <code>BulkChunk</code> by hash. Without{" "}
        <code>--from</code>, registered mesh peers (see{" "}
        <Link to="/docs/cli/peers">peers</Link>) are tried after the local
        store. Successful remote fetches are verified and stored locally.
      </DocsNote>
      <DocsLinkGrid
        items={[
          {
            href: "/docs/features",
            title: "Byte magnets",
            description: "How CAS serving works",
          },
          {
            href: "/docs/cli/peers",
            title: "peers",
            description: "Mesh peer registry",
          },
          {
            href: "/docs/architecture/caching",
            title: "Caching",
            description: "Content store layer",
          },
        ]}
      />
      <p className="docs-footer-nav">
        <Link to="/docs/cli">← All CLI commands</Link>
      </p>
    </DocsArticle>
  );
}

export const Route = createFileRoute("/docs/cli/fetch")({
  head: () => pageHead(metadata, "/docs/cli/fetch"),
  component: FetchCliPage,
});
