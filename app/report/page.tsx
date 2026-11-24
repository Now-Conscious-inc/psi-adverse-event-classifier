import Link from "next/link";
import Wizard from "@/components/Wizard";
import { isReporterId } from "@/lib/reporter";

// The landing page passes who is reporting as ?as=. It only preselects the
// answer on the first screen; anyone can change it there.
export default async function Report({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const as = (await searchParams).as;
  const initialRole = isReporterId(as) ? as : null;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:py-14">
      <Link
        href="/"
        className="text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        ← Back
      </Link>
      <header className="mb-8 mt-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
          Psychedelic Safety Institute · Draft
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Adverse Event Classifier
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          One form for everyone reporting a bad experience after natural
          medicine, whether it happened in a licensed session or anywhere
          else. Every event is worth reporting, however minor. Behind the form, a{" "}
          <strong>preliminary</strong> classification helps reviewers triage
          what comes in, and it stays internal to CDPHE.
        </p>
        <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          <p>
            <strong>This is a demo, not the live reporting system.</strong>{" "}
            Nothing you type is stored or sent anywhere, so you can try it with
            real details or made-up ones. A live version would save what you
            enter. Built to show the logic discussed with the CDPHE working
            group.
          </p>
          <p className="mt-2">
            This does not replace clinical judgment, and final categorization
            should be confirmed by a trained epidemiologist.
          </p>
        </div>
        <nav className="mt-3 flex gap-2">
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
      </header>

      <Wizard key={initialRole ?? "none"} initialRole={initialRole} />
    </main>
  );
}
