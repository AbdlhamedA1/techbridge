import { Badge, Button, ButtonLink, Card, CardMeta, CardTitle, Icon } from "@techbridge/ui";

/**
 * Phase 0 scaffold check. This is deliberately a design-system preview, not the
 * marketing page: the real landing page is phase 1 and will be built from the
 * same tokens and components shown here.
 */

const swatches = [
  { name: "cream-100", value: "#f8f4eb", role: "page" },
  { name: "ink-900", value: "#111110", role: "sidebar / primary" },
  { name: "lilac-200", value: "#e3d6f7", role: "card" },
  { name: "pink-200", value: "#f7d2e1", role: "card" },
  { name: "blue-200", value: "#d3e6f6", role: "card" },
  { name: "yellow-200", value: "#f6e68f", role: "card" },
];

const typeScale = [
  { label: "display", sample: "Ship real work", size: "var(--tb-text-4xl)", weight: 600 },
  { label: "2xl", sample: "Page title", size: "var(--tb-text-2xl)", weight: 600 },
  { label: "lg", sample: "Card title", size: "var(--tb-text-lg)", weight: 600 },
  { label: "md", sample: "Body copy at the default size.", size: "var(--tb-text-md)", weight: 400 },
  { label: "xs", sample: "Meta and labels", size: "var(--tb-text-xs)", weight: 500 },
];

const shipped = ["Button", "Card", "Input", "Badge", "TableShell", "AppShell", "PageHeader"];

export default function Home() {
  return (
    <>
      <header className="lp-bar">
        <div className="tb-row" style={{ gap: "var(--tb-space-3)" }}>
          <span className="tb-sidebar__brand-mark lp-brand-mark" aria-hidden="true">
            TB
          </span>
          <strong className="lp-brand-name">TechBridge</strong>
          <Badge tone="lilac" dot>
            Phase 0
          </Badge>
        </div>
        <div className="tb-row">
          <span className="lp-bar__tech">
            <Badge outline>Next.js · App Router</Badge>
          </span>
          <ButtonLink variant="secondary" size="sm" href="#components">
            Components
          </ButtonLink>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-hero__text">
          <p className="tb-eyebrow">Design system v0.1</p>
          <h1 className="tb-display">One design language for the whole platform.</h1>
          <p className="lp-hero__lead">
            Warm cream page, a near-black sidebar docked to the edge, soft pastel cards and one
            clean sans. Every screen in every workspace is assembled from these tokens, so the
            product stays consistent as the team grows.
          </p>
          <div className="lp-hero__actions">
            <Button size="lg" iconRight={<Icon name="arrowRight" size={16} />}>
              See the tokens
            </Button>
            <Button variant="secondary" size="lg">
              Read the PRD
            </Button>
          </div>
        </div>

        <div className="lp-hero__cards">
          <Card tone="lilac">
            <CardTitle>Colour</CardTitle>
            <CardMeta>Cream, ink, and four pastels. Nothing else.</CardMeta>
          </Card>
          <div className="lp-hero__pair">
            <Card tone="pink" padding="sm">
              <CardTitle>Type</CardTitle>
              <CardMeta>Inter Variable</CardMeta>
            </Card>
            <Card tone="blue" padding="sm">
              <CardTitle>Space</CardTitle>
              <CardMeta>4px base</CardMeta>
            </Card>
          </div>
          <Card tone="ink">
            <CardTitle>Full-bleed</CardTitle>
            <CardMeta>Content runs to the edge, never a narrow column.</CardMeta>
          </Card>
        </div>
      </section>

      <section className="lp-section" aria-labelledby="palette-heading">
        <h2 id="palette-heading" className="lp-section__title">
          Palette
        </h2>
        <div className="lp-palette">
          {swatches.map((swatch) => (
            <div className="lp-swatch" key={swatch.name}>
              <div className="lp-swatch__chip" style={{ background: swatch.value }} />
              <span className="lp-swatch__name">{swatch.name}</span>
              <span>
                {swatch.value} · {swatch.role}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section lp-section--last" id="components" aria-labelledby="type-heading">
        <h2 id="type-heading" className="lp-section__title">
          Type scale
        </h2>
        <div className="tb-grid tb-grid--2 tb-grid--top">
          <Card>
            {typeScale.map((row) => (
              <div className="lp-type-row" key={row.label}>
                <span className="tb-eyebrow tb-mono lp-type-row__label">{row.label}</span>
                <span
                  className="lp-type-row__sample"
                  style={{
                    fontSize: row.size,
                    fontWeight: row.weight,
                    letterSpacing: row.weight >= 600 ? "var(--tb-tracking-tight)" : "0",
                  }}
                >
                  {row.sample}
                </span>
              </div>
            ))}
          </Card>
          <Card>
            <CardTitle>Components</CardTitle>
            <CardMeta>Shipped in this phase.</CardMeta>
            <div className="tb-row">
              {shipped.map((name) => (
                <Badge key={name} tone="success" dot>
                  {name}
                </Badge>
              ))}
            </div>
            <CardMeta>
              This page is a scaffold check, not the marketing page. The real landing page is phase 1.
            </CardMeta>
          </Card>
        </div>
      </section>

      <footer className="lp-footer">
        <span>TechBridge · design system v0.1</span>
        <span className="tb-ltr">apps/landing · Next.js · packages/ui</span>
      </footer>
    </>
  );
}
