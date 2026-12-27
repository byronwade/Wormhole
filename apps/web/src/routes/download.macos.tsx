import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getLatestRelease } from "@/lib/release-functions";
import { DownloadPlatformPage } from "@/components/download-platform-page";

const metadata = {
  title: "Download for macOS — Mount remote folders",
  description:
    "Install Wormhole on macOS. Mount remote renders, builds, and project folders over P2P. Requires macFUSE.",
  alternates: { canonical: "/download/macos" },
};

function MacOSDownloadPage() {
  const release = Route.useLoaderData();
  return <DownloadPlatformPage platform="macos" release={release} />;
}

export const Route = createFileRoute("/download/macos")({
  loader: () => getLatestRelease(),
  head: () => pageHead(metadata, "/download/macos"),
  component: MacOSDownloadPage,
});
