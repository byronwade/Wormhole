import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getLatestRelease } from "@/lib/release-functions";
import { DownloadPlatformPage } from "@/components/download-platform-page";

const metadata = {
  title: "Download for Linux — Mount remote folders",
  description:
    "Install Wormhole on Linux. CLI-friendly P2P folder mounts for developers and pipelines. Requires FUSE 3.",
  alternates: { canonical: "/download/linux" },
};

function LinuxDownloadPage() {
  const release = Route.useLoaderData();
  return <DownloadPlatformPage platform="linux" release={release} />;
}

export const Route = createFileRoute("/download/linux")({
  loader: () => getLatestRelease(),
  head: () => pageHead(metadata, "/download/linux"),
  component: LinuxDownloadPage,
});
