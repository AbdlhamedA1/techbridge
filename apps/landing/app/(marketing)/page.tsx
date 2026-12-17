import { Badge, ButtonLink, Card, CardMeta, CardTitle, Icon } from "@techbridge/ui";

import { VideoPreview, type VideoItem } from "../../components/marketing/VideoPreview";
import { features, steps } from "../../content/site";
import { tracks } from "../../content/tracks";
import { href } from "../../lib/paths";

const introVideos: readonly VideoItem[] = [
  {
    title: "Frontend track in five minutes",
    meta: "Track intro · Frontend",
    summary:
      "What a cohort actually looks like: the roadmap, the sprint rhythm, and the kind of interface work you will ship.",
    tone: "lilac",
  },
  {
    title: "What backend work looks like here",
    meta: "Track intro · Backend",
    summary:
      "Domain modelling, API design and the review culture that comes with it. No toy CRUD projects.",
    tone: "pink",
  },
  {
    title: "How security reviews run",
    meta: "Track intro · Cyber Security",
    summary:
      "Threat modelling a teammate's feature, then reviewing the pull request that fixes it.",
    tone: "blue",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <p className="tb-eyebrow">Practical training, not another course</p>
          <h1 className="hero__title">Student teams that ship like real engineering teams.</h1>
          <p className="hero__lead">
            Pick a track, join a team and run two-week sprints on a real client brief. A mentor
            reviews your pull requests, your work becomes a portfolio, and the certificate at the
            end is backed by it.
          </p>
          <div className="hero__actions">
            <ButtonLink size="lg" href={href("/register")} iconRight={<Icon name="arrowRight" size={16} />}>
              Create your account
            </ButtonLink>
            <ButtonLink variant="secondary" size="lg" href="#how-it-works">
              See how it works
            </ButtonLink>
          </div>
          <div className="hero__facts">
            <div className="hero__fact">
              <span className="hero__fact-value">3</span>
              <span className="hero__fact-label">launch tracks</span>
            </div>
            <div className="hero__fact">
              <span className="hero__fact-value">2 weeks</span>
              <span className="hero__fact-label">per sprint</span>
            </div>
            <div className="hero__fact">
              <span className="hero__fact-value">1 mentor</span>
              <span className="hero__fact-label">per team, every sprint</span>
            </div>
          </div>
        </div>

        <div className="hero__panel" aria-hidden="true">
          <Card tone="lilac">
            <CardTitle>Sprint 04 · Team Aurora</CardTitle>
            <CardMeta>Client brief: booking flow for a clinic</CardMeta>
            <div className="tb-row">
              <Badge tone="success" dot>
                In review
              </Badge>
              <Badge outline>12 tasks</Badge>
            </div>
          </Card>
          <div className="hero__panel-row">
            <Card tone="pink" padding="sm">
              <CardTitle>Pull request</CardTitle>
              <CardMeta className="tb-mono">#128 · feat/booking-form</CardMeta>
            </Card>
            <Card tone="blue" padding="sm">
              <CardTitle>Mentor review</CardTitle>
              <CardMeta>2 comments, approved</CardMeta>
            </Card>
          </div>
          <Card tone="ink">
            <CardTitle>Certificate</CardTitle>
            <CardMeta>Issued after the final evaluation, with the work attached.</CardMeta>
          </Card>
        </div>
      </section>

      <section className="section" id="tracks" aria-labelledby="tracks-title">
        <div className="section__head">
          <div className="section__head-text">
            <p className="tb-eyebrow">Tracks</p>
            <h2 className="section__title" id="tracks-title">
              Three launch tracks, each run as a cohort
            </h2>
            <p className="section__lead">
              Every track has a roadmap, live sessions and a mentor. You apply to one, and the
              program runs start to finish.
            </p>
          </div>
          <ButtonLink variant="secondary" size="sm" href={href("/register")}>
            Apply to a track
          </ButtonLink>
        </div>

        <div className="track-grid">
          {tracks.map((track) => (
            <Card key={track.slug} tone={track.tone} className="track-card">
              <CardTitle>{track.name}</CardTitle>
              <p style={{ fontSize: "var(--tb-text-sm)", fontWeight: 500 }}>{track.tagline}</p>
              <CardMeta>{track.description}</CardMeta>
              <div className="track-card__skills">
                {track.skills.map((skill) => (
                  <span className="track-card__skill" key={skill}>
                    {skill}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="section section--tint" id="how-it-works" aria-labelledby="how-title">
        <div className="section__head">
          <div className="section__head-text">
            <p className="tb-eyebrow">How it works</p>
            <h2 className="section__title" id="how-title">
              From sign-up to a certificate in three moves
            </h2>
          </div>
        </div>

        <div className="step-grid">
          {steps.map((step) => (
            <div className="step" key={step.number}>
              <span className="step__number">{step.number}</span>
              <h3 className="step__title">{step.title}</h3>
              <p className="step__text">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="features" aria-labelledby="features-title">
        <div className="section__head">
          <div className="section__head-text">
            <p className="tb-eyebrow">Features</p>
            <h2 className="section__title" id="features-title">
              The tooling a real team would use
            </h2>
            <p className="section__lead">
              You are not watching videos about sprints. You are running them, with the board, the
              repository and the review trail to show for it.
            </p>
          </div>
        </div>

        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature" key={feature.title}>
              <span className="feature__icon" aria-hidden="true">
                <Icon name={feature.icon} size={18} />
              </span>
              <h3 className="feature__title">{feature.title}</h3>
              <p className="feature__text">{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="videos" aria-labelledby="videos-title">
        <div className="section__head">
          <div className="section__head-text">
            <p className="tb-eyebrow">Free intro videos</p>
            <h2 className="section__title" id="videos-title">
              Watch before you apply
            </h2>
            <p className="section__lead">A short walkthrough per track, free and without an account.</p>
          </div>
        </div>
        <VideoPreview items={introVideos} />
      </section>

      <section className="cta-band" aria-labelledby="cta-title">
        <div>
          <h2 className="cta-band__title" id="cta-title">
            Applications are open for the next cohort.
          </h2>
          <p className="cta-band__text">
            Register as a student, or apply as a mentor if you want to supervise a team.
          </p>
        </div>
        <div className="cta-band__actions">
          <ButtonLink size="lg" variant="on-dark" href={href("/register")}>
            Create your account
          </ButtonLink>
          <ButtonLink size="lg" variant="ghost-on-dark" href={href("/login")}>
            Sign in
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
