import Link from "next/link";

export default function About() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <Link
        href="/"
        className="text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        ← Back to the tool
      </Link>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        How it works
      </h1>

      <div className="mt-6 space-y-6 text-slate-700">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">The idea</h2>
          <p className="mt-2">
            This is a draft of the survey-to-classification tool discussed with
            CDPHE. A reporter answers a short set of questions, and the tool
            returns a preliminary classification so that initial reporting is
            more consistent. A trained epidemiologist still confirms the final
            categorization.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            One reaction at a time
          </h2>
          <p className="mt-2">
            A single event usually involves several distinct reactions, and they
            don&apos;t behave the same way. Panic during a session and panic in
            the weeks afterward are different clinical events even though they
            share a label. So the form collects a <strong>reaction</strong>,
            meaning one sign at one timing. Check the same sign under both
            &ldquo;during the session&rdquo; and &ldquo;after the session&rdquo;
            and it becomes two reactions, each with its own intensity, duration,
            and flags.
          </p>
          <p className="mt-2">
            Each reaction is classified on its own. The event as a whole then
            takes the tier of its most severe reaction. Each section has a
            free-text box at the end, so nothing is unreportable for lack of a
            checkbox.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            Everything is reportable
          </h2>
          <p className="mt-2">
            The tier is not a decision about whether to file. Every adverse
            event is collected, however minor, because the patterns only show up
            across many reports. The tier tells a reviewer how closely and how
            quickly to look, and nothing else.
          </p>
          <p className="mt-2">
            The preliminary classification is also{" "}
            <strong>internal to CDPHE</strong>. It isn&apos;t shown to the
            person reporting, so it can&apos;t steer what they choose to tell
            you.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            The three tiers
          </h2>
          <ul className="mt-2 space-y-2">
            <li>
              <strong>Routine / expected side effect</strong> — mild and
              short-lived, resolved on its own. Collected and logged, with no
              expedited review.
            </li>
            <li>
              <strong>Challenging experience</strong> — distressing, lasting
              several days, or needing some care, but not serious under the
              state&apos;s definition. Worth monitoring, especially if the
              pattern recurs.
            </li>
            <li>
              <strong>Serious adverse event</strong> — meets the definition
              DORA and DOR share: death, a life-threatening event, a hospital
              admission, or lasting incapacity. Review promptly, since this is
              what starts DORA&apos;s 24-hour clock. Anything that might be an
              &ldquo;important medical event&rdquo; is flagged as needing medical
              judgment.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            The harm categories
          </h2>
          <p className="mt-2">
            Signs are grouped into the seven harm categories from the PSI Risk
            and Harms Typology: physical, perceptual, psychological, cognitive,
            behavioral, spiritual and existential, and relational/social. The
            example signs shown are a representative subset, not the full list.
          </p>
        </section>

        <section className="rounded-xl bg-slate-50 p-5 ring-1 ring-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            Want the exact rules?
          </h2>
          <p className="mt-2 text-slate-600">
            Every threshold, the signs flagged as needing medical judgment, and a live rule tester
            are on the triage logic page.
          </p>
          <Link
            href="/logic"
            className="mt-3 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            See the triage logic
          </Link>
        </section>

        <section className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-200">
          This is a draft for discussion. The thresholds, signs, and tiers are
          meant to be reviewed and adjusted with the CDPHE team. Source:{" "}
          <a
            href="https://www.psychedelicsafety.institute/knowledge#base:~:text=risks%20and%20harms.-,Explore,-Misconduct%20Typology"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-slate-900 underline underline-offset-2 hover:text-slate-600"
          >
            PSI Psychedelic Risk and Harms Typology
          </a>
          .
        </section>
      </div>
    </main>
  );
}
