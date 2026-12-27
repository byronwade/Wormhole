import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";

const WormholeScene = import.meta.env.SSR
  ? () => null
  : lazy(() => import("./three/WormholeScene"));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <p role="status">3D is unavailable in this browser. All site features still work.</p>
      : this.props.children;
  }
}

/** No scene import during SSR, hydration, hover prefetch or ordinary navigation. */
export function ScenePreview() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  return (
    <div className="scene-preview">
      <button type="button" className="scene-preview__toggle" aria-expanded={open} aria-controls="wormhole-preview" onClick={() => setOpen((value) => !value)}>
        {open ? "Close 3D preview" : "Explore the wormhole in 3D"}
      </button>
      {open && <div id="wormhole-preview" className="scene-preview__viewport" role="region" aria-label="Wormhole tunnel preview">
        {mounted && <SceneBoundary><Suspense fallback={<p role="status">Loading 3D preview…</p>}><WormholeScene /></Suspense></SceneBoundary>}
      </div>}
    </div>
  );
}
