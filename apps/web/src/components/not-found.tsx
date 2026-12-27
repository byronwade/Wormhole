import { Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="site-section">
        <div className="site-section__intro" style={{ maxWidth: "36rem" }}>
          <p className="dl-kicker">404</p>
          <h1>Page not found</h1>
          <p>
            That URL isn’t on this site. Try the docs, downloads, or head home.
          </p>
        </div>
        <div className="dl-actions">
          <Link to="/" className="site-btn">
            Home
          </Link>
          <Link to="/docs" className="site-btn site-btn--ghost">
            Docs
          </Link>
          <Link to="/download" className="site-btn site-btn--ghost">
            Downloads
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
