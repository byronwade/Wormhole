import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getLatestRelease } from "@/lib/release-functions";
import { DownloadPlatformPage } from "@/components/download-platform-page";

const metadata = {
  title: "Download for Windows — Mount remote folders",
  description:
    "Install Wormhole on Windows. Mount remote project folders over P2P for editors and game teams. Requires WinFSP.",
  alternates: { canonical: "/download/windows" },
};

function WindowsDownloadPage() {
  const release = Route.useLoaderData();
  return <DownloadPlatformPage platform="windows" release={release} />;
}

export const Route = createFileRoute("/download/windows")({
  loader: () => getLatestRelease(),
  head: () => pageHead(metadata, "/download/windows"),
  component: WindowsDownloadPage,
});
