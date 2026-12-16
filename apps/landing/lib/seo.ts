/**
 * One place for the public site origin. Set NEXT_PUBLIC_SITE_URL in the
 * deployment environment; the localhost default only exists for local builds.
 */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "TechBridge",
  description:
    "Practical training for student teams: sprints, GitHub code review, mentor supervision and verifiable certificates.",
  url: siteUrl,
} as const;
