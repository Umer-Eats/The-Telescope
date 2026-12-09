import { APP_NAME } from "./brand";
import { SITE_DESCRIPTION, SITE_URL, absoluteUrl } from "./site";

/** Renders a JSON-LD block. `<` is escaped so content can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: APP_NAME,
      alternateName: ["The Telescope app", "The Telescope AICE Global Perspectives"],
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: APP_NAME,
      url: SITE_URL,
      logo: absoluteUrl("/favicon-180.png"),
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#app`,
      name: APP_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript",
      educationalLevel: "Cambridge AICE (AS Level)",
      audience: { "@type": "EducationalAudience", educationalRole: "student" },
      about: "AICE Global Perspectives & Research (9239)",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      inLanguage: "en",
    },
  ],
};

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export const HOME_FAQ: { q: string; a: string }[] = [
  {
    q: "What is The Telescope?",
    a: "The Telescope is a free, pixel-art study game for the AICE Global Perspectives (9239) written exam. You fly a spaceship through real galaxies while working through source-based past paper questions in three escalating stages.",
  },
  {
    q: "How can I study for AICE Global Perspectives with The Telescope?",
    a: "Pick a mission, which is a real Cambridge 9239 past paper. Stage 1 has you drag key sentences into answer boxes, Stage 2 has you highlight the evidence yourself, and Stage 3 has you type full exam answers that are marked against the mark scheme.",
  },
  {
    q: "Does The Telescope include AICE Global Perspectives past papers?",
    a: "Yes. Missions are based on Cambridge 9239 past papers, with links to the question paper, the documents and the official mark scheme for each one.",
  },
  {
    q: "Is The Telescope free?",
    a: "Yes. You can play every mission without paying, and without logging in. Signing in with Google saves your results and puts you on the Deepest in Space leaderboard.",
  },
  {
    q: "Is The Telescope affiliated with Cambridge?",
    a: "No. The Telescope is an independent study tool. AICE and Cambridge are trademarks of their respective owners; past papers are linked for revision purposes.",
  },
];

export const faqGraph = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQ.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
};
