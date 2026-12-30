import type { Metadata } from "next";
import Link from "next/link";
import { FOSCOS, GUIDES, guidePath, LANGS, type Lang } from "@/lib/fssai";

// Three fixed pages: /fssai, /fssai/hi and /fssai/ur. Anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((l) => ({ lang: l === "en" ? [] : [l] }));

type Props = { params: Promise<{ lang?: string[] }> };

/** Keeps prices and English names in the right order inside Urdu text ("₹100", not "100₹"). */
const show = (text: string) => text.replace(/₹[\d,]+|“[^”]+”/g, "\u2066$&\u2069");

const read = async (params: Props["params"]) => ((await params).lang?.[0] ?? "en") as Lang;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await read(params);
  const { title, description } = GUIDES[lang];
  return {
    title,
    description,
    alternates: {
      canonical: guidePath(lang),
      languages: Object.fromEntries(LANGS.map((l) => [l, guidePath(l)])), // tells Google these are the same page
    },
  };
}

export default async function FssaiGuide({ params }: Props) {
  const lang = await read(params);
  const g = GUIDES[lang];
  return (
    <div className="wrap page narrow" lang={lang} dir={g.dir}>
      <nav className="row" aria-label="Language">
        {LANGS.map((l) => (
          <Link key={l} href={guidePath(l)} lang={l} className="btn plain lang" aria-current={l === lang ? "page" : undefined}>
            {GUIDES[l].label}
          </Link>
        ))}
      </nav>
      <h1>{g.title}</h1>
      <p className="lead">{show(g.lead)}</p>
      <section className="box">
        <h2>{g.readyTitle}</h2>
        <ul className="points">
          {g.ready.map((item) => (
            <li key={item}>{show(item)}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>{g.stepsTitle}</h2>
        <ol className="steps">
          {g.steps.map((s) => (
            <li key={s.title}>
              <h3>{show(s.title)}</h3>
              <p>{show(s.text)}</p>
            </li>
          ))}
        </ol>
        <a className="btn" href={FOSCOS} target="_blank" rel="noopener noreferrer">
          {g.open}
        </a>
      </section>
      <section>
        <h2>{g.timeTitle}</h2>
        <p>{show(g.time)}</p>
      </section>
      <section>
        <h2>{g.careTitle}</h2>
        <ul className="points">
          {g.care.map((item) => (
            <li key={item}>{show(item)}</li>
          ))}
        </ul>
      </section>
      <p className="note">{g.note}</p>
      <Link className="btn plain" href="/list">
        {g.list}
      </Link>
    </div>
  );
}
