import type { Metadata } from "next";
import Link from "next/link";
import { paperForDate, todayUTC, PAPERS } from "@/content";
import { computeDifficulty } from "@/lib/difficulty";
import { Home } from "@/components/Home";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
import { HOME_FAQ, JsonLd, faqGraph } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
};

export default function Page() {
  const date = todayUTC();
  const paper = paperForDate(date);
  return (
    <>
      <Home date={date} paper={paper} difficulty={computeDifficulty(paper)} />
      <JsonLd data={faqGraph} />
      <section className="seo-about" aria-labelledby="seo-about-title">
        <div className="seo-about-inner">
          <h2 id="seo-about-title">Study for AICE Global Perspectives with The Telescope</h2>
          <p>
            The Telescope is a free study app for <strong>AICE Global Perspectives (9239)</strong>. Instead of rereading
            source documents, you fly a pixel-art spaceship through real galaxies and practise the exact skills the
            written exam rewards: identifying evidence, evaluating arguments and building exam-ready answers.
          </p>

          <h3>How the AICE Global Perspectives practice works</h3>
          <ol>
            <li><strong>Stage 1: Drag.</strong> Move key sentences from the sources into the right answer boxes.</li>
            <li><strong>Stage 2: Highlight.</strong> Find the evidence yourself and mark it in the documents.</li>
            <li><strong>Stage 3: Write.</strong> Type full answers to the exam questions and get feedback against the mark-scheme rubric.</li>
          </ol>

          <h3>AICE Global Perspectives past paper missions</h3>
          <p>
            Every mission is built from a Cambridge 9239 past paper, with links to the question paper, the documents and
            the mark scheme. Topics include:
          </p>
          <ul className="seo-topics">
            {PAPERS.map((p) => (
              <li key={p.id}><Link href={`/missions/${p.id}`}>{p.theme}</Link></li>
            ))}
          </ul>
          <p><Link href="/missions">Browse all AICE Global Perspectives missions</Link> or explore the <Link href="/field-guide">Field Atlas</Link> of real galaxies and objects you discover along the way.</p>

          <h3>Frequently asked questions</h3>
          <dl className="seo-faq">
            {HOME_FAQ.map(({ q, a }) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
