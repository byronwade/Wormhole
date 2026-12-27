import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";

const sceneLoaded = vi.hoisted(() => vi.fn());
vi.mock("./three/WormholeScene", () => {
  sceneLoaded();
  return { default: () => <div>Scene mounted</div> };
});
import { ScenePreview } from "./scene-preview";

describe("3D loading boundary", () => {
  it("renders on the server without importing or mounting WebGL", () => {
    expect(renderToString(<ScenePreview />)).toContain("Explore the wormhole in 3D");
    expect(sceneLoaded).not.toHaveBeenCalled();
  });
  it("loads the scene only after activation and unmounts on close", async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const container = document.createElement("div");
    const root = createRoot(container);
    try {
      await act(async () => root.render(<ScenePreview />));
      expect(sceneLoaded).not.toHaveBeenCalled();
      await act(async () => {
        container.querySelector("button")!.click();
        await vi.dynamicImportSettled();
      });
      await vi.waitFor(() => expect(container.textContent).toContain("Scene mounted"));
      expect(sceneLoaded).toHaveBeenCalledOnce();
      await act(async () => container.querySelector("button")!.click());
      expect(container.textContent).not.toContain("Scene mounted");
    } finally {
      await act(async () => root.unmount());
      vi.unstubAllGlobals();
    }
  });
});
