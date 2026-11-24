"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CHALLENGING_RULES,
  SERIOUS_RULES,
  TIERS,
  classifyReaction,
  emptyEventFlags,
  firedRules,
  reviewChecks,
  type Reaction,
  type Rule,
  type Tier,
} from "@/lib/classification";
import {
  DOMAINS,
  INTENSITIES,
  REVIEW_SIGN_COUNT,
  durationsFor,
  type DurationId,
  type IntensityId,
} from "@/lib/typology";

const TIER_STYLE: Record<
  Tier,
  { text: string; bg: string; ring: string; dot: string; chip: string }
> = {
  routine: {
    text: "text-emerald-900",
    bg: "bg-emerald-50",
    ring: "ring-emerald-200",
    dot: "bg-emerald-500",
    chip: "bg-emerald-100 text-emerald-900",
  },
  challenging: {
    text: "text-amber-900",
    bg: "bg-amber-50",
    ring: "ring-amber-200",
    dot: "bg-amber-500",
    chip: "bg-amber-100 text-amber-900",
  },
  serious: {
    text: "text-rose-900",
    bg: "bg-rose-50",
    ring: "ring-rose-200",
    dot: "bg-rose-500",
    chip: "bg-rose-100 text-rose-900",
  },
};

const REVIEW_SIGNS = DOMAINS.flatMap((d) =>
  d.signs
    .filter((s) => s.medicalReview)
    .map((s) => ({ ...s, domain: d.label })),
);

const PROBE_ID = "probe";

const TYPOLOGY_URL =
  "https://www.psychedelicsafety.institute/knowledge#base:~:text=risks%20and%20harms.-,Explore,-Misconduct%20Typology";

function TypologyLink({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={TYPOLOGY_URL}
      target="_blank"
      rel="noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

// The probe's two signs come from the typology itself, so a relabel there
// shows up here too.
const PHYSICAL_SIGNS = DOMAINS.find((d) => d.id === "physical")!.signs;
const signById = (id: string) => PHYSICAL_SIGNS.find((s) => s.id === id)!;
const PROBE_PLAIN_SIGN = signById("nausea");
const PROBE_REVIEW_SIGN = signById("cardiac");

export default function LogicPage() {
  // The probe builds a real Reaction and runs the real classifier, so nothing
  // on this page can claim an outcome the tool wouldn't actually produce.
  const [intensity, setIntensity] = useState<IntensityId>("mild");
  const [duration, setDuration] = useState<DurationId>("during");
  const [impaired, setImpaired] = useState(false);
  const [attention, setAttention] = useState(false);
  const [isReviewSign, setIsReviewSign] = useState(false);
  const [er, setEr] = useState(false);
  const [hospital, setHospital] = useState(false);

  const probeSign = isReviewSign ? PROBE_REVIEW_SIGN : PROBE_PLAIN_SIGN;
  const { result, fired, review } = useMemo(() => {
    const reaction: Reaction = {
      id: PROBE_ID,
      signId: probeSign.id,
      label: probeSign.label,
      domainId: "physical",
      domainLabel: "Physical",
      timing: "during",
      isOther: false,
      intensity,
      duration,
      // Onset does not affect the category.
      onsetDate: "",
      onsetTime: "",
      onsetUnknown: true,
      impaired,
      attention,
    };

    const flags = emptyEventFlags();
    if (er) flags.er = { checked: true, reactionIds: [PROBE_ID] };
    if (hospital) flags.hospitalized = { checked: true, reactionIds: [PROBE_ID] };

    const result = classifyReaction(reaction, flags);
    return {
      result,
      fired: new Set(firedRules(reaction, flags)),
      review: result.tier === "serious" ? [] : reviewChecks([reaction], flags),
    };
  }, [intensity, duration, impaired, attention, probeSign, er, hospital]);

  const tier = result.tier;
  const style = TIER_STYLE[tier];

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:py-14">
      <Link
        href="/"
        className="text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        ← Back to the tool
      </Link>

      <header className="mt-6 border-b border-slate-200 pb-8">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
          Triage logic
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Every rule, in the open.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-600">
          The classifier is a rules engine, not a model. No scoring, no
          weighting, no training data. The same answers always produce the same
          tier, and you can always see which rule fired.
        </p>
        <p className="mt-4 max-w-2xl text-sm text-slate-500">
          The rules below are rendered from the code that runs the tool, and the
          tester runs the real classifier. This page can&apos;t drift from the
          behaviour it describes.
        </p>
        <p className="mt-4 text-sm text-slate-500">
          Source:{" "}
          <TypologyLink className="font-medium text-slate-700 underline underline-offset-2 hover:text-slate-900">
            PSI Psychedelic Risk and Harms Typology
          </TypologyLink>
        </p>
      </header>

      {/* The unit of analysis */}
      <Section
        eyebrow="The unit"
        title="A reaction, not an event"
        lede="One sign, at one timing. The same sign reported during and after a session becomes two reactions, each judged on its own answers."
      >
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-6 ring-1 ring-slate-200">
          <Token>a sign</Token>
          <Operator>×</Operator>
          <Token>during or after</Token>
          <Operator>=</Operator>
          <span className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">
            one reaction
          </span>
          <Operator>→</Operator>
          <Token>its own tier</Token>
        </div>
      </Section>

      {/* The ladder + the probe */}
      <Section
        eyebrow="The decision"
        title="A fall-through ladder"
        lede="Serious is tested first, and follows the definition of a serious adverse event that DORA and DOR now share. Any single rule firing is enough, and nothing accumulates or averages. If no serious rule fires, the challenging rules are tested. Whatever survives both is routine."
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-6">
            <RuleBlock
              tier="serious"
              label="Serious adverse event"
              rules={SERIOUS_RULES}
              fired={fired}
              active={tier === "serious"}
              note="The state's definition. Any one is enough."
            />

            <FallThrough label="no serious rule fires" />

            <RuleBlock
              tier="challenging"
              label="Challenging experience"
              rules={CHALLENGING_RULES}
              fired={fired}
              active={tier === "challenging"}
              note="Distressing, lasting, or needed care."
            />

            <FallThrough label="no challenging rule fires" />

            <div
              className={`rounded-2xl p-5 ring-1 transition ${
                tier === "routine"
                  ? "bg-emerald-50 ring-emerald-300"
                  : "bg-white ring-slate-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${TIER_STYLE.routine.dot}`}
                />
                <h3 className="font-semibold text-slate-900">
                  Routine / expected side effect
                </h3>
              </div>
              <p className="mt-1.5 pl-[1.4rem] text-sm text-slate-600">
                Mild, short-lived, no impairment, no flags. Everything left
                over.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-5 ring-1 ring-amber-200">
              <h3 className="font-semibold text-slate-900">
                Alongside the tier: needs medical judgment
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                The rules also count an &ldquo;important medical event&rdquo; as
                serious, but only on medical judgment. The form can&apos;t make
                that call, so it never makes a report serious for it. Instead
                the report is at least challenging, and the reviewer view lists
                anything that needs medical judgment: an ER
                visit, needing medical or mental health care, thoughts of
                suicide, self-harm, or harm to someone else, or any of the{" "}
                {REVIEW_SIGN_COUNT} signs below.
              </p>
              <ReviewSigns />
            </div>
          </div>

          {/* The tester */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-2xl bg-slate-900 p-5 text-white">
              <p className="font-mono text-xs uppercase tracking-[0.15em] text-slate-400">
                Rule tester
              </p>
              <p className="mt-1.5 text-sm text-slate-300">
                Change an answer and watch which rule trips.
              </p>

              <div className="mt-5 space-y-4">
                <Control label="Intensity">
                  <Segmented
                    options={INTENSITIES.map((i) => ({
                      id: i.id,
                      label: i.label,
                    }))}
                    value={intensity}
                    onChange={setIntensity}
                  />
                </Control>

                <Control label="Duration">
                  <Segmented
                    stacked
                    options={durationsFor("during").map((d) => ({
                      id: d.id,
                      label: d.label,
                    }))}
                    value={duration}
                    onChange={setDuration}
                  />
                </Control>

                <div className="space-y-2 border-t border-slate-700 pt-4">
                  <Toggle
                    label="On the medical-judgment list"
                    checked={isReviewSign}
                    onChange={setIsReviewSign}
                  />
                  <Toggle
                    label="Needed medical attention"
                    checked={attention}
                    onChange={setAttention}
                  />
                  <Toggle
                    label="ER visit linked to it"
                    checked={er}
                    onChange={setEr}
                  />
                  <Toggle
                    label="Hospital admission linked to it"
                    checked={hospital}
                    onChange={setHospital}
                  />
                  <Toggle
                    label="Impaired daily functioning"
                    checked={impaired}
                    onChange={setImpaired}
                  />
                </div>
              </div>

              <div
                className={`mt-5 rounded-xl p-4 ${style.bg} ${style.text} ring-1 ${style.ring}`}
              >
                <p className="text-xs font-semibold uppercase tracking-wide opacity-70">
                  Result
                </p>
                <p className="mt-0.5 font-semibold">{TIERS[tier].label}</p>
                <ul className="mt-2 space-y-1">
                  {result.reasons.map((r) => (
                    <li key={r} className="flex gap-2 text-sm">
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
                      />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
                {review.length > 0 && (
                  <p className="mt-3 border-t border-black/10 pt-2 text-sm">
                    Needs medical judgment: {review.join("; ")}
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </Section>

      {/* Roll-up */}
      <Section
        eyebrow="The event"
        title="The worst reaction wins"
        lede="Reactions are classified independently, then the event takes the highest tier among them."
      >
        <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
          <div className="flex flex-wrap items-end gap-2">
            {(["routine", "challenging", "serious"] as Tier[]).map((t, i) => (
              <div key={t} className="flex items-end gap-2">
                {i > 0 && (
                  <span className="pb-2 font-mono text-xs text-slate-400">
                    &lt;
                  </span>
                )}
                <span
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${TIER_STYLE[t].chip}`}
                >
                  {t}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-600">
            Eleven routine reactions still make a routine event. There is no
            volume threshold and no interaction between reactions: two
            non-serious reactions never add up to a serious one.
          </p>
          <p className="mt-3 text-sm text-slate-600">
            One override sits on top. A death, a hospital admission, or a
            life-threatening episode makes the whole event serious even when it
            wasn&apos;t linked to a particular reaction. An ER visit or thoughts
            of suicide, self-harm, or harm to someone else make it at least
            challenging, and are flagged as needing medical judgment.
          </p>
        </div>
      </Section>

      {/* What it ignores */}
      <Section
        eyebrow="Boundaries"
        title="What the logic does not look at"
        lede="Listed because a reader might reasonably assume otherwise."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              t: "How many reactions",
              d: "The event takes its worst reaction, not a sum.",
            },
            {
              t: "Which harm category",
              d: "Categories organize the form and label the result. They carry no weight in the decision.",
            },
            {
              t: "Timing, on its own",
              d: "Timing splits reactions apart and filters the duration options. Persistence does the work of judging them.",
            },
            {
              t: "How the person interprets it",
              d: "The typology asks for interpretation as a third axis alongside degree and duration. The tool doesn't collect it.",
            },
          ].map((x) => (
            <div
              key={x.t}
              className="rounded-xl border border-dashed border-slate-300 bg-white/60 p-4"
            >
              <p className="text-sm font-semibold text-slate-900">{x.t}</p>
              <p className="mt-1 text-sm text-slate-600">{x.d}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="mt-14 rounded-2xl bg-slate-900 p-6 text-slate-300">
        <p className="text-sm">
          Every threshold on this page is a first draft, picked so there was
          something concrete to react to. The cut points, the{" "}
          {REVIEW_SIGN_COUNT} signs flagged as needing medical judgment, and how the form maps
          answers onto the state&apos;s definition of serious all need CDPHE
          sign-off before they mean anything.
        </p>
      </div>
    </main>
  );
}

/* ---------- pieces ---------- */

function Section({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-14">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">
        {eyebrow}
      </p>
      <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-slate-600">{lede}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

type Expansion = { label: string; content: React.ReactNode };

function RuleBlock({
  tier,
  label,
  rules,
  fired,
  active,
  note,
  expansions = {},
}: {
  tier: Tier;
  label: string;
  rules: Rule[];
  fired: Set<string>;
  active: boolean;
  note: string;
  expansions?: Record<string, Expansion>;
}) {
  const s = TIER_STYLE[tier];
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div
      className={`rounded-2xl p-5 ring-1 transition ${
        active ? `${s.bg} ${s.ring.replace("200", "300")}` : "bg-white ring-slate-200"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} />
          <h3 className="font-semibold text-slate-900">{label}</h3>
        </div>
        <span className="text-xs text-slate-500">{note}</span>
      </div>

      <div className="mt-4 space-y-2">
        {rules.map((rule) => {
          const on = fired.has(rule.id);
          const expansion = expansions[rule.id];
          const isOpen = open === rule.id;

          return (
            <div
              key={rule.id}
              className={`rounded-xl border transition ${
                on
                  ? `border-transparent ${s.bg} ring-1 ${s.ring}`
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex gap-3 p-3">
                <span
                  className={`mt-0.5 h-fit rounded-md px-1.5 py-0.5 font-mono text-xs font-semibold transition ${
                    on ? `${s.chip}` : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {rule.id}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium ${
                      on ? "text-slate-900" : "text-slate-700"
                    }`}
                  >
                    {rule.headline}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500">{rule.detail}</p>

                  {expansion && (
                    <button
                      onClick={() => setOpen(isOpen ? null : rule.id)}
                      aria-expanded={isOpen}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 -ml-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                    >
                      <span
                        aria-hidden
                        className={`font-mono text-xs transition-transform ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      >
                        ›
                      </span>
                      {isOpen ? "Hide" : expansion.label}
                    </button>
                  )}
                </div>
              </div>

              {expansion && isOpen && (
                <div className="border-t border-slate-200/70 p-4">
                  {expansion.content}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ReviewSigns() {
  return (
    <div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {REVIEW_SIGNS.map((sign) => (
          <div
            key={sign.id}
            className="flex items-start gap-3 rounded-xl bg-white p-3 ring-1 ring-amber-200"
          >
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
            <div>
              <p className="text-sm font-medium text-slate-900">{sign.label}</p>
              <p className="font-mono text-xs uppercase tracking-wide text-slate-400">
                {sign.domain}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-3 rounded-xl bg-slate-100 p-3 text-sm text-slate-600">
        This list is a PSI proposal. The{" "}
        <TypologyLink className="font-medium text-slate-900 underline underline-offset-2 hover:text-slate-600">
          Risk and Harms Typology
        </TypologyLink>{" "}
        does not designate any harm as serious on its own, so these{" "}
        {REVIEW_SIGN_COUNT} were chosen when the tool was built.
      </p>
    </div>
  );
}

function FallThrough({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 pl-5">
      <span className="font-mono text-xs text-slate-400">↓</span>
      <span className="font-mono text-xs uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

function Token({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm text-slate-700">
      {children}
    </span>
  );
}

function Operator({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-sm text-slate-400">{children}</span>
  );
}

function Control({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </p>
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
  stacked = false,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  stacked?: boolean;
}) {
  return (
    <div className={stacked ? "space-y-1" : "flex gap-1"}>
      {options.map((o) => {
        const on = value === o.id;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            className={`rounded-lg px-2.5 py-1.5 text-left text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              stacked ? "block w-full" : "flex-1"
            } ${
              on
                ? "bg-white font-medium text-slate-900"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-300">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded accent-rose-500"
      />
      <span className={checked ? "text-white" : ""}>{label}</span>
    </label>
  );
}
