import Link from "next/link";
import { REPORTERS } from "@/lib/reporter";

// Landing page. Reworked after the 28 Oct 2026 CDPHE meeting: everyone goes
// to the same form, and who is reporting becomes a data field
// rather than a link out to each agency's form. Licensed reporters see their
// deadline up front.
//
// The current state forms stay linked below so anyone reviewing the draft
// can compare. Each link is the one the agency's own website
// uses, so check there if a form is ever replaced.
const CURRENT_FORMS = [
  {
    label: "DORA Adverse Reaction Reporting Form",
    who: "Facilitators, today",
    // As linked from dpo.colorado.gov/NaturalMedicine/Forms.
    href: "https://drive.google.com/file/d/1831nZ-7dn2Ewkx8zE9nvaGPnZPYUF63J/view",
  },
  {
    label: "DOR Natural Medicine Division Reporting Form",
    who: "Healing centers and licensed businesses, today",
    // As linked from the "Report a Concern" box on dnm.colorado.gov.
    href: "https://docs.google.com/forms/d/e/1FAIpQLSen4g-H9HM5MlPgKpzeSo6nohXljIVLJ0lKK917t_EerkgXzg/viewform",
  },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Psychedelic Safety Institute · Draft
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Report an adverse event
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          One form for everyone. Every event is worth reporting, however
          minor. Start by telling us who is reporting.
        </p>
      </header>

      <div className="space-y-3">
        {REPORTERS.map((r) => (
          <Link
            key={r.id}
            href={`/report?as=${r.id}`}
            className="block rounded-2xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-slate-400"
          >
            <span className="block text-base font-semibold text-slate-900">
              {r.label}
            </span>
            <span className="mt-1 block text-sm text-slate-600">{r.detail}</span>
            {r.clock && (
              <span className="mt-3 block rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {r.clock.text}{" "}
                <span className="text-amber-900/60">({r.clock.rule})</span>
              </span>
            )}
            <span className="mt-3 block text-sm font-medium text-slate-900">
              Start report →
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="text-sm font-semibold text-slate-800">
          Compare with the current state forms
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          While this is a draft, these are the forms in use today.
        </p>
        <ul className="mt-3 space-y-2">
          {CURRENT_FORMS.map((f) => (
            <li key={f.href}>
              <a
                href={f.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-700"
              >
                {f.label} ↗
              </a>
              <span className="ml-2 text-sm text-slate-400">{f.who}</span>
            </li>
          ))}
        </ul>
      </section>

      <nav className="mt-8 flex gap-2">
        <Link
          href="/about"
          className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition hover:ring-slate-400"
        >
          How it works
        </Link>
        <Link
          href="/logic"
          className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition hover:ring-slate-400"
        >
          Triage logic
        </Link>
      </nav>
    </main>
  );
}
