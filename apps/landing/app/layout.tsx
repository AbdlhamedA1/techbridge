import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "@fontsource-variable/inter";
import "@techbridge/ui/tokens.css";
import "@techbridge/ui/styles.css";
import "./globals.css";

import { organizationJsonLd, siteUrl } from "../lib/seo";

/**
 * The landing app is the only public surface, so it owns the crawlable metadata.
 * Workspace routes (student/mentor/admin) live in the dashboard app, which ships
 * `noindex`.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TechBridge — practical training for student teams",
    template: "%s · TechBridge",
  },
  description:
    "TechBridge gives student teams a real project workflow: sprints, GitHub reviews, mentors and verifiable certificates, in one place.",
  applicationName: "TechBridge",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "TechBridge",
    title: "TechBridge — practical training for student teams",
    description:
      "Real sprints, GitHub code review, mentor feedback and verifiable certificates for student teams.",
    url: siteUrl,
  },
  twitter: {
    card: "summary",
    title: "TechBridge",
    description: "Practical training for student teams: sprints, reviews, mentors, certificates.",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f4eb",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        {children}
        <script
          type="application/ld+json"
          // Static, build-time content. No user input reaches this string.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </body>
    </html>
  );
}
