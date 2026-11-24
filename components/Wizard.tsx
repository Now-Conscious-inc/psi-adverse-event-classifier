"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Result from "./Result";
import {
  DOMAINS,
  EVENT_FLAGS,
  INTENSITIES,
  REACTION_FLAGS,
  SETTINGS,
  DOSES,
  YES_NO,
  EMERGENCY_SERVICES,
  emptyEmergency,
  type Emergency,
  SUBSTANCES,
  TIMINGS,
  durationsFor,
  emptyExposure,
  signsFor,
  type DurationId,
  type Exposure,
  type IntensityId,
  type Timing,
} from "@/lib/typology";
import {
  emptyEventFlags,
  type EventFlags,
  type Reaction,
  hasOnset,
} from "@/lib/classification";
import {
  REPORTERS,
  emptyReporter,
  inVoice,
  signLabel,
  isLicensed,
  reporterById,
  type Reporter,
  type ReporterId,
  type Voice,
} from "@/lib/reporter";

const STEPS = [
  "About you",
  "What was taken",
  "What happened",
  "Describe each reaction",
  "Safety outcomes",
];

// Answers that belong to a single reaction.
type Detail = {
  intensity: IntensityId | null;
  duration: DurationId | null;
  onsetDate: string;
  onsetTime: string;
  onsetUnknown: boolean;
  impaired: boolean;
  attention: boolean;
};

const emptyDetail = (): Detail => ({
  intensity: null,
  duration: null,
  onsetDate: "",
  onsetTime: "",
  onsetUnknown: false,
  impaired: false,
  attention: false,
});

const signKey = (timing: Timing, signId: string) => `${timing}:${signId}`;
// One free-text box per section, not one per category. The worry raised on
// 21 Aug was that a per-category box invites someone to write a symptom in
// under Physical and then find it listed under Psychological a moment later.
const otherKey = (timing: Timing) => `${timing}:other`;

export default function Wizard({
  initialRole,
}: {
  initialRole: ReporterId | null;
}) {
  const [step, setStep] = useState(0);
  const [showResult, setShowResult] = useState(false);
  // Stamped when the report is submitted. A live system would store this
  // with the report, since the agencies' clocks are measured against it.
  const [submittedAt, setSubmittedAt] = useState<Date | null>(null);

  // Each screen is long enough that landing halfway down the next one is
  // disorienting, so every move between screens goes back to the top. This has
  // to run after the new screen has rendered: scrolling in the click handler
  // starts the animation against the old, taller page, and the browser clamps
  // it partway down once the shorter screen replaces it.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step, showResult]);

  // Set when Continue is pressed with a required answer missing. Missing
  // answers are only highlighted after that, not while someone is filling in.
  const [tried, setTried] = useState(false);
  const goTo = (next: number) => {
    setTried(false);
    setStep(next);
  };
  const finish = () => {
    setSubmittedAt(new Date());
    setShowResult(true);
  };

  // Who is reporting, and when the session was.
  const [reporter, setReporter] = useState<Reporter>(() =>
    emptyReporter(initialRole),
  );
  const voice: Voice = reporterById(reporter.role)?.voice ?? "you";
  // What was taken and where. A licensed reporter was in a licensed session
  // by definition, so that answer starts filled in.
  const [exposure, setExposure] = useState<Exposure>(() => ({
    ...emptyExposure(),
    setting: isLicensed(initialRole) ? "licensed" : null,
  }));
  // Which sign checkboxes are ticked, keyed by timing + sign.
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  // Free-text "other" entries, keyed by timing.
  const [others, setOthers] = useState<Record<string, string>>({});
  // Per-reaction answers, keyed by reaction id so they survive un/re-checking.
  const [details, setDetails] = useState<Record<string, Detail>>({});
  const [flags, setFlags] = useState<EventFlags>(emptyEventFlags);
  const [emergency, setEmergency] = useState<Emergency>(emptyEmergency);

  // The reported reactions, derived from the checkboxes and the "other" boxes.
  const reactions: Reaction[] = useMemo(() => {
    const out: Reaction[] = [];
    for (const timing of TIMINGS) {
      for (const domain of DOMAINS) {
        for (const sign of signsFor(domain, timing.id)) {
          const id = signKey(timing.id, sign.id);
          if (!checked[id]) continue;
          out.push({
            id,
            signId: sign.id,
            // In the reporter's voice, so the confirmation and the reviewer
            // see the label as the reporter did.
            label: signLabel(sign, voice),
            domainId: domain.id,
            domainLabel: domain.label,
            timing: timing.id,
            isOther: false,
            ...(details[id] ?? emptyDetail()),
          });
        }
      }
      const oid = otherKey(timing.id);
      const text = others[oid]?.trim();
      if (!text) continue;
      out.push({
        id: oid,
        signId: "other",
        label: text,
        domainId: "other",
        domainLabel: "Not categorised",
        timing: timing.id,
        isOther: true,
        ...(details[oid] ?? emptyDetail()),
      });
    }
    return out;
  }, [checked, others, details, voice]);

  function restart() {
    setReporter(emptyReporter(reporter.role));
    setExposure({
      ...emptyExposure(),
      setting: isLicensed(reporter.role) ? "licensed" : null,
    });
    setSubmittedAt(null);
    setChecked({});
    setOthers({});
    setDetails({});
    setFlags(emptyEventFlags());
    setEmergency(emptyEmergency());
    setStep(0);
    setShowResult(false);
  }

  function setDetail(id: string, patch: Partial<Detail>) {
    setDetails((d) => ({ ...d, [id]: { ...(d[id] ?? emptyDetail()), ...patch } }));
  }

  if (showResult && submittedAt) {
    return (
      <Result
        reporter={reporter}
        submittedAt={submittedAt}
        reactions={reactions}
        flags={flags}
        exposure={exposure}
        emergency={emergency}
        onRestart={restart}
      />
    );
  }

  const described = reactions.filter(isDescribed).length;

  // DOR's form requires the affected person's name, email, and phone. Asked
  // of licensed reporters only, so a member of the public is not put off.
  const contactDone =
    !isLicensed(reporter.role) ||
    (!!reporter.personName.trim() &&
      !!reporter.personEmail.trim() &&
      !!reporter.personPhone.trim());

  // Licensed reporters must give what their own agency's rule asks for, since
  // this form replaces the state forms they file today.
  const licensed = isLicensed(reporter.role);
  const placeDone = !licensed || !!reporter.place.trim();
  const nameDone =
    reporter.role !== "facilitator" || !!reporter.facilitatorName.trim();
  const notifiedDone = reporter.role !== "business" || !!reporter.notifiedDate;
  const sessionDone =
    reporter.dateUnknown ||
    (!!reporter.sessionDate &&
      (reporter.role !== "facilitator" || !!reporter.sessionTime));
  const substanceDone =
    exposure.substances.length > 0 || !!exposure.substanceOther.trim();
  const labelDone =
    !licensed || !!exposure.productLabel.trim() || exposure.productLabelUnknown;
  const doseDone =
    !licensed ||
    ((!!exposure.amount.trim() || exposure.amountUnknown) && !!exposure.doses);
  const emergencyDone =
    !!emergency.called &&
    (reporter.role !== "facilitator" || !!emergency.response.trim());

  const canAdvance =
    step === 0
      ? reporter.role !== null &&
        contactDone &&
        nameDone &&
        placeDone &&
        notifiedDone &&
        sessionDone
      : step === 1
        ? substanceDone && labelDone && doseDone
      : step === 2
        ? reactions.length > 0
        : step === 3
          ? described === reactions.length
          : step === 4
            ? emergencyDone
            : true;

  return (
    <div className="space-y-6">
      <Progress step={step} />

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <p className="mb-4 text-xs text-slate-500">
          Questions marked <Req /> are required.
        </p>
        {step === 0 && (
          <StepAbout
            tried={tried}
            reporter={reporter}
            setReporter={(next) => {
              // Switching to a licensed role means a licensed session.
              if (isLicensed(next.role) && !isLicensed(reporter.role)) {
                setExposure({ ...exposure, setting: "licensed" });
              }
              setReporter(next);
            }}
          />
        )}

        {step === 1 && (
          <StepExposure
            tried={tried}
            exposure={exposure}
            setExposure={setExposure}
            voice={voice}
            licensed={isLicensed(reporter.role)}
          />
        )}

        {step === 2 && (
          <StepSigns
            tried={tried}
            voice={voice}
            checked={checked}
            others={others}
            onToggleSign={(timing, signId) => {
              const id = signKey(timing, signId);
              setChecked((c) => ({ ...c, [id]: !c[id] }));
            }}
            onOther={(timing, text) => {
              const id = otherKey(timing);
              setOthers((o) => ({ ...o, [id]: text }));
            }}
          />
        )}

        {step === 3 && (
          <StepDetails
            tried={tried}
            voice={voice}
            reactions={reactions}
            described={described}
            setDetail={setDetail}
          />
        )}

        {step === 4 && (
          <StepEventFlags
            tried={tried}
            role={reporter.role}
            reactions={reactions}
            flags={flags}
            setFlags={setFlags}
            emergency={emergency}
            setEmergency={setEmergency}
          />
        )}
      </div>

      {tried && !canAdvance && (
        <p role="alert" className="text-right text-sm text-red-700">
          Answer the questions marked * to continue.
        </p>
      )}

      <div className="flex items-center justify-between">
        <button
          onClick={() => goTo(Math.max(0, step - 1))}
          disabled={step === 0}
          className="rounded-xl px-5 py-2.5 font-medium text-slate-600 transition enabled:hover:bg-slate-100 disabled:opacity-40"
        >
          Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={() => (canAdvance ? goTo(step + 1) : setTried(true))}
            className="rounded-xl bg-slate-900 px-6 py-2.5 font-medium text-white transition hover:bg-slate-700"
          >
            Continue
          </button>
        ) : (
          <button
            onClick={() => (canAdvance ? finish() : setTried(true))}
            className="rounded-xl bg-slate-900 px-6 py-2.5 font-medium text-white transition hover:bg-slate-700"
          >
            Submit report
          </button>
        )}
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  return (
    <ol className="flex gap-2">
      {STEPS.map((label, i) => (
        <li key={label} className="flex-1">
          <div
            className={`h-1.5 rounded-full ${
              i <= step ? "bg-slate-900" : "bg-slate-200"
            }`}
          />
          <span
            className={`mt-2 block text-xs ${
              i === step ? "font-semibold text-slate-900" : "text-slate-400"
            }`}
          >
            {i + 1}. {label}
          </span>
        </li>
      ))}
    </ol>
  );
}

// A short definition tucked behind an (i), so the label stays readable and the
// detail is there for anyone who wants it. Toggled rather than hover-only,
// because hover does not exist on a phone.
function Help({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={open ? "Hide explanation" : "Show explanation"}
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={`ml-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ring-1 transition ${
          open
            ? "bg-slate-900 text-white ring-slate-900"
            : "bg-white text-slate-500 ring-slate-300 hover:ring-slate-500"
        }`}
      >
        ?
      </button>
      {open && (
        <span className="mt-1 block text-xs leading-relaxed text-slate-500">
          {text}
        </span>
      )}
    </>
  );
}

// --- Step 1: about you -------------------------------------------------------

// Who is reporting is a data field, not a fork to another agency's form
// (28 Oct 2026). Licensed reporters see their deadline here and give
// the details their agency's rule asks for; then everyone answers the same
// questions about what happened.
function StepAbout({
  tried,
  reporter,
  setReporter,
}: {
  tried: boolean;
  reporter: Reporter;
  setReporter: (r: Reporter) => void;
}) {
  const meta = reporterById(reporter.role);
  const set = (patch: Partial<Reporter>) => setReporter({ ...reporter, ...patch });
  const isBusiness = reporter.role === "business";
  const sessionDone =
    reporter.dateUnknown ||
    (!!reporter.sessionDate &&
      (reporter.role !== "facilitator" || !!reporter.sessionTime));

  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">About you</h2>
      <p className="mt-1 text-slate-600">
        Everyone fills in the same form. This tells reviewers who is reporting
        and when it happened.
      </p>

      <fieldset className={`mt-6 ${missing(tried && !reporter.role)}`}>
        <legend className="text-sm font-semibold text-slate-800">
          Who is reporting? <Req />
        </legend>
        <div className="mt-2 space-y-2">
          {REPORTERS.map((r) => {
            const on = reporter.role === r.id;
            return (
              <label
                key={r.id}
                className={`flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm transition ${
                  on
                    ? "border-slate-900 bg-slate-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  checked={on}
                  onChange={() => set({ role: r.id })}
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <span className="text-slate-700">
                  {r.label}
                  <span className="block text-xs text-slate-400">{r.detail}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {meta?.clock && (
        <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
          <p>
            <strong>Reporting deadline.</strong> {meta.clock.text}
          </p>
          <p className="mt-1 text-amber-900/80">
            Report anyway if that has passed. A late report is still useful.{" "}
            <span className="text-amber-900/60">({meta.clock.rule})</span>
          </p>
        </div>
      )}

      {isLicensed(reporter.role) && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <TextField
            label={
              isBusiness ? (
                "Facilitator's name, if there was one"
              ) : (
                <>
                  Your name <Req />
                </>
              )
            }
            missing={tried && !isBusiness && !reporter.facilitatorName.trim()}
            value={reporter.facilitatorName}
            onChange={(facilitatorName) => set({ facilitatorName })}
          />
          <TextField
            label={
              <>
                {isBusiness
                  ? "Healing center or business name"
                  : "Healing center name, or location if not at one"}{" "}
                <Req />
              </>
            }
            missing={tried && !reporter.place.trim()}
            value={reporter.place}
            onChange={(place) => set({ place })}
          />
          {isBusiness && (
            <DateField
              label={
                <>
                  When were you told about it? <Req />
                </>
              }
              missing={tried && !reporter.notifiedDate}
              value={reporter.notifiedDate}
              onChange={(notifiedDate) => set({ notifiedDate })}
            />
          )}
        </div>
      )}

      {reporter.role && (
        <fieldset
          className={`mt-6 ${missing(
            tried &&
              isLicensed(reporter.role) &&
              !(
                reporter.personName.trim() &&
                reporter.personEmail.trim() &&
                reporter.personPhone.trim()
              ),
          )}`}
        >
          <legend className="text-sm font-semibold text-slate-800">
            {reporter.role === "self"
              ? "Your contact details"
              : reporter.role === "facilitator"
                ? "The participant"
                : "The person this happened to"}{" "}
            {isLicensed(reporter.role) && <Req />}
          </legend>
          <p className="mt-1 text-xs text-slate-400">
            {isLicensed(reporter.role)
              ? "Required by DOR."
              : "Optional. Leave these blank if you would rather not share them."}
          </p>
          <div className="mt-2 grid gap-4 sm:grid-cols-3">
            <TextField
              label="Name"
              value={reporter.personName}
              onChange={(personName) => set({ personName })}
            />
            <TextField
              label="Email"
              value={reporter.personEmail}
              onChange={(personEmail) => set({ personEmail })}
            />
            <TextField
              label="Phone"
              value={reporter.personPhone}
              onChange={(personPhone) => set({ personPhone })}
            />
          </div>
        </fieldset>
      )}

      {reporter.role && (
        <fieldset
          className={`mt-6 ${missing(
            tried && !sessionDone,
          )}`}
        >
          <legend className="text-sm font-semibold text-slate-800">
            {isLicensed(reporter.role)
              ? "When was the session?"
              : inVoice("When did you take it?", meta?.voice ?? "you")}{" "}
            <Req />
          </legend>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={reporter.sessionDate}
              disabled={reporter.dateUnknown}
              onChange={(e) => set({ sessionDate: e.target.value })}
              className="rounded-xl border border-slate-300 bg-white p-2.5 text-sm text-slate-700 focus:border-slate-900 focus:outline-none disabled:opacity-40"
            />
            <input
              type="time"
              value={reporter.sessionTime}
              disabled={reporter.dateUnknown}
              onChange={(e) => set({ sessionTime: e.target.value })}
              aria-label="Start time, if known"
              className="rounded-xl border border-slate-300 bg-white p-2.5 text-sm text-slate-700 focus:border-slate-900 focus:outline-none disabled:opacity-40"
            />
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={reporter.dateUnknown}
                onChange={() => set({ dateUnknown: !reporter.dateUnknown })}
                className="h-4 w-4 accent-slate-900"
              />
              Not sure
            </label>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {reporter.role === "facilitator"
              ? "A rough start time is fine."
              : "Start time is optional. A rough date is fine."}
          </p>
        </fieldset>
      )}
    </div>
  );
}

function TextField({
  label,
  missing: miss = false,
  value,
  onChange,
  placeholder,
}: {
  label: React.ReactNode;
  missing?: boolean;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className={`block text-sm font-semibold text-slate-800 ${missing(miss)}`}>
      {label}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-normal text-slate-700 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
      />
    </label>
  );
}

function DateField({
  label,
  missing: miss = false,
  value,
  onChange,
}: {
  label: React.ReactNode;
  missing?: boolean;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className={`block text-sm font-semibold text-slate-800 ${missing(miss)}`}>
      {label}
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-normal text-slate-700 focus:border-slate-900 focus:outline-none"
      />
    </label>
  );
}

// --- Step 2: what was taken --------------------------------------------------

function StepExposure({
  tried,
  exposure,
  setExposure,
  voice,
  licensed,
}: {
  tried: boolean;
  exposure: Exposure;
  setExposure: (e: Exposure) => void;
  voice: Voice;
  licensed: boolean;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">What was taken?</h2>
      <p className="mt-1 text-slate-600">
        Answer what you can. On a required question, &ldquo;Not sure&rdquo;
        counts as an answer.
      </p>

      <fieldset
        className={`mt-6 ${missing(
          tried && !exposure.substances.length && !exposure.substanceOther.trim(),
        )}`}
      >
        <legend className="text-sm font-semibold text-slate-800">
          What was taken? Select all that apply. <Req />
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {SUBSTANCES.map((s) => {
            const on = exposure.substances.includes(s.id);
            return (
              <label
                key={s.id}
                className={`flex cursor-pointer items-start gap-2 rounded-xl border bg-white p-3 text-sm transition ${
                  on
                    ? "border-slate-900 bg-slate-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    setExposure({
                      ...exposure,
                      substances: on
                        ? exposure.substances.filter((x) => x !== s.id)
                        : [...exposure.substances, s.id],
                    })
                  }
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <span className="text-slate-700">{s.label}</span>
              </label>
            );
          })}
        </div>
        <input
          type="text"
          value={exposure.substanceOther}
          onChange={(e) =>
            setExposure({ ...exposure, substanceOther: e.target.value })
          }
          placeholder="Something else, please describe"
          className="mt-2 w-full rounded-xl border border-dashed border-slate-300 bg-white p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
        />
      </fieldset>

      <div className="mt-6">
        <label className="text-sm font-semibold text-slate-800">
          {voice === "you"
            ? "Anything else taken around the same time?"
            : "Anything else they took around the same time?"}
          <span className="ml-1 font-normal text-slate-500">
            Including alcohol, prescribed medication, or other drugs.
          </span>
        </label>
        <input
          type="text"
          value={exposure.alsoTook}
          onChange={(e) => setExposure({ ...exposure, alsoTook: e.target.value })}
          placeholder="Please describe"
          className="mt-2 w-full rounded-xl border border-dashed border-slate-300 bg-white p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
        />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <TextField
            label={<>How much was taken? {licensed && <Req />}</>}
            missing={
              tried && licensed && !exposure.amount.trim() && !exposure.amountUnknown
            }
            value={exposure.amount}
            onChange={(amount) => setExposure({ ...exposure, amount })}
            placeholder={
              licensed
                ? "For example, 25 mg total psilocin"
                : "For example, 2 grams of dried mushrooms"
            }
          />
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={exposure.amountUnknown}
              onChange={() =>
                setExposure({ ...exposure, amountUnknown: !exposure.amountUnknown })
              }
              className="h-4 w-4 accent-slate-900"
            />
            Not sure
          </label>
        </div>
        <div className={missing(tried && licensed && !exposure.doses)}>
          <Radios
            required={licensed}
            title="In one dose, or more than one?"
            options={DOSES}
            value={exposure.doses}
            onSelect={(doses) => setExposure({ ...exposure, doses })}
          />
        </div>
      </div>

      {!licensed && (
        <div className="mt-6">
          <Radios
            title="Where did this happen?"
            options={SETTINGS.map((o) => ({ ...o, label: inVoice(o.label, voice) }))}
            value={exposure.setting}
            onSelect={(setting) => setExposure({ ...exposure, setting })}
          />
        </div>
      )}

      {(licensed || exposure.setting === "licensed") && (
        <div className="mt-6">
          <TextField
            label={
              <>
                Product details from the label {licensed && <Req />}
              </>
            }
            missing={
              tried &&
              licensed &&
              !exposure.productLabel.trim() &&
              !exposure.productLabelUnknown
            }
            value={exposure.productLabel}
            onChange={(productLabel) => setExposure({ ...exposure, productLabel })}
            placeholder="Product name, and batch or unique identifier"
          />
          {licensed ? (
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={exposure.productLabelUnknown}
                onChange={() =>
                  setExposure({
                    ...exposure,
                    productLabelUnknown: !exposure.productLabelUnknown,
                  })
                }
                className="h-4 w-4 accent-slate-900"
              />
              Not sure
            </label>
          ) : (
            <p className="mt-1 text-xs text-slate-400">
              If you have it. Leave blank if not.
            </p>
          )}
        </div>
      )}

      {licensed && (
        <div className="mt-6">
          <Radios
            title="Is any of the product left that could be collected or tested?"
            options={YES_NO}
            value={exposure.leftover}
            onSelect={(leftover) => setExposure({ ...exposure, leftover })}
          />
        </div>
      )}
    </div>
  );
}

// --- Step 3: what happened, split by when it happened ------------------------

function StepSigns({
  tried,
  voice,
  checked,
  others,
  onToggleSign,
  onOther,
}: {
  tried: boolean;
  voice: Voice;
  checked: Record<string, boolean>;
  others: Record<string, string>;
  onToggleSign: (timing: Timing, signId: string) => void;
  onOther: (timing: Timing, text: string) => void;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">
        What happened? <Req />
      </h2>
      <p className="mt-1 text-slate-600">
        There are two parts to this: what happened{" "}
        <strong>during the session</strong>, and what happened{" "}
        <strong>after it</strong>. Both are below, so you do not need to fit
        everything into the first one.
      </p>
      <p className="mt-2 text-slate-600">
        Open a category to see what it covers, and select everything that
        applies. If something happened both during and after, select it in both
        parts. You will describe each one separately on the next screen.
        Select at least one, or describe it in your own words.
      </p>
      {voice === "they" && (
        <p className="mt-2 text-slate-600">
          Please answer to the best of your knowledge.
        </p>
      )}

      <div className="mt-6 space-y-8">
        {TIMINGS.map((timing) => {
          const none =
            tried &&
            !Object.values(checked).some(Boolean) &&
            !Object.values(others).some((t) => t.trim());
          const oid = otherKey(timing.id);
          return (
            <section
              key={timing.id}
              className={`rounded-2xl p-5 ring-1 ${
                none ? "bg-amber-50 ring-amber-300" : "bg-slate-50 ring-slate-200"
              }`}
            >
              <h3 className="text-base font-semibold text-slate-900">
                {timing.label}
              </h3>
              <p className="text-sm text-slate-500">
                {inVoice(timing.blurb, voice)}
              </p>

              <div className="mt-4 space-y-2">
                {DOMAINS.map((domain) => {
                  const signs = signsFor(domain, timing.id);
                  const count = signs.filter(
                    (s) => checked[signKey(timing.id, s.id)],
                  ).length;
                  return (
                    <details
                      key={domain.id}
                      open={count > 0}
                      className="group rounded-xl border border-slate-200 bg-white [&_summary::-webkit-details-marker]:hidden"
                    >
                      <summary className="flex cursor-pointer list-none items-center gap-2 p-3">
                        <span className="text-slate-400 transition group-open:rotate-90">
                          ▸
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          {domain.label}
                        </span>
                        <span className="text-xs text-slate-500">
                          {inVoice(domain.blurb, voice)}
                        </span>
                        <span
                          className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs ${
                            count > 0
                              ? "bg-slate-900 font-medium text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {count > 0
                            ? `${count} selected`
                            : `${signs.length} options`}
                        </span>
                      </summary>

                      <div className="grid gap-2 border-t border-slate-100 p-3 sm:grid-cols-2">
                        {signs.map((sign) => {
                          const id = signKey(timing.id, sign.id);
                          const on = !!checked[id];
                          return (
                            <label
                              key={sign.id}
                              className={`flex cursor-pointer items-start gap-2 rounded-xl border bg-white p-3 text-sm transition ${
                                on
                                  ? "border-slate-900 bg-slate-50"
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={on}
                                onChange={() => onToggleSign(timing.id, sign.id)}
                                className="mt-0.5 h-4 w-4 accent-slate-900"
                              />
                              <span className="text-slate-700">
                                {signLabel(sign, voice)}
                                {sign.help && (
                                  <Help text={inVoice(sign.help, voice)} />
                                )}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </details>
                  );
                })}
              </div>

              <div className="mt-4">
                <label className="text-sm font-medium text-slate-700">
                  Anything else that happened{" "}
                  {timing.id === "during" ? "during" : "after"} the session?
                </label>
                <input
                  type="text"
                  value={others[oid] ?? ""}
                  onChange={(e) => onOther(timing.id, e.target.value)}
                  placeholder={voice === "you" ? "In your own words" : "In your words"}
                  className="mt-2 w-full rounded-xl border border-dashed border-slate-300 bg-white p-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

// --- Step 4: describe each reaction -----------------------------------------

function StepDetails({
  tried,
  voice,
  reactions,
  described,
  setDetail,
}: {
  tried: boolean;
  voice: Voice;
  reactions: Reaction[];
  described: number;
  setDetail: (id: string, patch: Partial<Detail>) => void;
}) {
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">
        Describe each reaction
      </h2>
      <p className="mt-1 text-slate-600">
        How strong each one was, and how long it lasted. {described} of{" "}
        {reactions.length} described.
      </p>

      <div className="mt-5 space-y-4">
        {reactions.map((r) => {
          const done = isDescribed(r);
          return (
            <div
              key={r.id}
              className={`rounded-2xl border p-5 transition ${
                tried && !done ? "border-amber-300 bg-amber-50/40" : "border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-900">
                  {r.label}
                </span>
                {r.isOther && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                    in your words
                  </span>
                )}
                {!r.isOther && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                    {r.domainLabel}
                  </span>
                )}
                <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-medium text-white">
                  {r.timing === "during" ? "during session" : "after session"}
                </span>
              </div>

              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <Radios
                  required
                  title="How strong was it?"
                  options={INTENSITIES.map((o) => ({
                    ...o,
                    help: inVoice(o.help, voice),
                  }))}
                  value={r.intensity}
                  onSelect={(intensity) => setDetail(r.id, { intensity })}
                />
                <Radios
                  required
                  title="How long did it last?"
                  options={durationsFor(r.timing)}
                  value={r.duration}
                  onSelect={(duration) => setDetail(r.id, { duration })}
                />
              </div>

              <Onset reaction={r} setDetail={setDetail} />

              <div className="mt-4 space-y-2">
                {REACTION_FLAGS.map((f) => {
                  const on = f.id === "impaired" ? r.impaired : r.attention;
                  return (
                    <label
                      key={f.id}
                      className={`flex cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm transition ${
                        on
                          ? "border-slate-900 bg-slate-50"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => setDetail(r.id, { [f.id]: !on })}
                        className="mt-0.5 h-4 w-4 accent-slate-900"
                      />
                      <span className="text-slate-700">
                        {inVoice(f.label, voice)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Highlights a required answer that was missed, once Continue was pressed.
// A fieldset's legend sits on the box edge unless it is floated into the box.
const missing = (on: boolean) =>
  on
    ? "-mx-3 rounded-xl bg-amber-50 p-3 ring-1 ring-amber-300 [&>legend]:float-left [&>legend]:w-full [&>legend+*]:clear-both"
    : "";

// Every question the Continue button waits on carries this.
function Req() {
  return (
    <>
      <span aria-hidden className="text-red-600">
        *
      </span>
      <span className="sr-only">(required)</span>
    </>
  );
}

const isDescribed = (r: Reaction) =>
  !!r.intensity && !!r.duration && (r.onsetUnknown || hasOnset(r));

function Onset({
  reaction: r,
  setDetail,
}: {
  reaction: Reaction;
  setDetail: (id: string, patch: Partial<Detail>) => void;
}) {
  const input =
    "rounded-xl border border-slate-300 bg-white p-2.5 text-sm text-slate-700 focus:border-slate-900 focus:outline-none disabled:opacity-40";
  return (
    <fieldset className="mt-4">
      <legend className="text-sm font-semibold text-slate-800">
        When did it start? <Req />
      </legend>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        {r.timing === "after" && (
          <input
            type="date"
            value={r.onsetDate}
            disabled={r.onsetUnknown}
            onChange={(e) => setDetail(r.id, { onsetDate: e.target.value })}
            aria-label="Date it started"
            className={input}
          />
        )}
        <input
          type="time"
          value={r.onsetTime}
          disabled={r.onsetUnknown}
          onChange={(e) => setDetail(r.id, { onsetTime: e.target.value })}
          aria-label={r.timing === "during" ? "Time it started" : "Time it started, if known"}
          className={input}
        />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={r.onsetUnknown}
            onChange={() => setDetail(r.id, { onsetUnknown: !r.onsetUnknown })}
            className="h-4 w-4 accent-slate-900"
          />
          Not sure
        </label>
      </div>
      <p className="mt-1 text-xs text-slate-400">
        {r.timing === "during"
          ? "Roughly what time in the session. A best guess is fine."
          : "The time is optional. A rough date is fine."}
      </p>
    </fieldset>
  );
}

function Radios<T extends string>({
  title,
  required,
  options,
  value,
  onSelect,
}: {
  title: string;
  required?: boolean;
  options: { id: T; label: string; help?: string }[];
  value: T | null;
  onSelect: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-slate-800">
        {title} {required && <Req />}
      </legend>
      <div className="mt-2 space-y-2">
        {options.map((o) => {
          const on = value === o.id;
          return (
            <label
              key={o.id}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-sm transition ${
                on
                  ? "border-slate-900 bg-slate-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <input
                type="radio"
                checked={on}
                onChange={() => onSelect(o.id)}
                className="h-4 w-4 accent-slate-900"
              />
              <span className="text-slate-700">
                {o.label}
                {o.help && (
                  <span className="block text-xs text-slate-400">{o.help}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

// --- Step 5: event-level safety outcomes ------------------------------------

function StepEventFlags({
  tried,
  role,
  reactions,
  flags,
  setFlags,
  emergency,
  setEmergency,
}: {
  tried: boolean;
  role: ReporterId | null;
  reactions: Reaction[];
  flags: EventFlags;
  setFlags: (f: EventFlags) => void;
  emergency: Emergency;
  setEmergency: (e: Emergency) => void;
}) {
  const licensed = isLicensed(role);
  const set = (patch: Partial<Emergency>) => setEmergency({ ...emergency, ...patch });
  return (
    <div>
      <h2 className="text-xl font-semibold text-slate-900">Safety outcomes</h2>
      <p className="mt-1 text-slate-600">
        These are asked once for the whole event. Where it applies, say which
        reaction led to the outcome.
      </p>

      <div className="mt-4 space-y-2">
        {EVENT_FLAGS.filter((f) => f.id !== "died" || role !== "self").map((f) => {
          const state = flags[f.id];
          return (
            <div
              key={f.id}
              className={`rounded-xl border p-3 text-sm transition ${
                state.checked
                  ? "border-slate-900 bg-slate-50"
                  : "border-slate-200"
              }`}
            >
              <label className="flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={state.checked}
                  onChange={() =>
                    setFlags({
                      ...flags,
                      [f.id]: {
                        checked: !state.checked,
                        reactionIds: state.checked ? [] : state.reactionIds,
                      },
                    })
                  }
                  className="mt-0.5 h-4 w-4 accent-slate-900"
                />
                <span className="text-slate-700">{f.label}</span>
              </label>

              {f.attributable && state.checked && (
                <div className="mt-3 pl-6">
                  <p className="text-xs font-medium text-slate-500">
                    Which reactions led to this? Select all that apply, or leave
                    blank if you&apos;re not sure.
                  </p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {reactions.map((r) => {
                      const on = state.reactionIds.includes(r.id);
                      return (
                        <label
                          key={r.id}
                          className={`flex cursor-pointer items-start gap-2 rounded-lg border bg-white p-2.5 text-sm transition ${
                            on
                              ? "border-slate-900 bg-slate-50"
                              : "border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() =>
                              setFlags({
                                ...flags,
                                [f.id]: {
                                  checked: true,
                                  reactionIds: on
                                    ? state.reactionIds.filter(
                                        (id) => id !== r.id,
                                      )
                                    : [...state.reactionIds, r.id],
                                },
                              })
                            }
                            className="mt-0.5 h-4 w-4 accent-slate-900"
                          />
                          <span className="text-slate-700">
                            {r.label}
                            <span className="block text-xs text-slate-400">
                              {r.timing === "during" ? "during" : "after"}{" "}
                              session
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-slate-500">
        If none of these apply, leave them unticked.
      </p>

      <div className={`mt-6 ${missing(tried && !emergency.called)}`}>
        <Radios
          required
          title="Were emergency services called? (Ambulance, fire, or police)"
          options={YES_NO}
          value={emergency.called}
          onSelect={(called) => set({ called })}
        />
      </div>

      {licensed && emergency.called === "yes" && (
        <div className="mt-4 space-y-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-800">
              Which services?
            </legend>
            <div className="mt-2 flex flex-wrap gap-3">
              {EMERGENCY_SERVICES.map((svc) => {
                const on = emergency.services.includes(svc);
                return (
                  <label
                    key={svc}
                    className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        set({
                          services: on
                            ? emergency.services.filter((x) => x !== svc)
                            : [...emergency.services, svc],
                        })
                      }
                      className="h-4 w-4 accent-slate-900"
                    />
                    {svc}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <label className="block text-sm font-semibold text-slate-800">
            What time were they called?
            <input
              type="time"
              value={emergency.time}
              onChange={(e) => set({ time: e.target.value })}
              className="mt-2 block rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-normal text-slate-700 focus:border-slate-900 focus:outline-none"
            />
          </label>
          <Radios
            title="Was the participant taken somewhere by emergency services?"
            options={YES_NO}
            value={emergency.transported}
            onSelect={(transported) => set({ transported })}
          />
          {emergency.transported === "yes" && (
            <>
              <TextField
                label="Where were they taken?"
                value={emergency.transportedTo}
                onChange={(transportedTo) => set({ transportedTo })}
                placeholder="Hospital name or address"
              />
              <Radios
                title="Did the facilitator or healing center staff go with them?"
                options={YES_NO}
                value={emergency.accompanied}
                onSelect={(accompanied) => set({ accompanied })}
              />
              {emergency.accompanied === "yes" && (
                <TextField
                  label="Who went, and anything else to note"
                  value={emergency.accompaniedDetails}
                  onChange={(accompaniedDetails) => set({ accompaniedDetails })}
                />
              )}
            </>
          )}
          <Radios
            title="Was the person named in the participant's safety plan contacted?"
            options={YES_NO}
            value={emergency.safetyContact}
            onSelect={(safetyContact) => set({ safetyContact })}
          />
          {emergency.safetyContact === "yes" && (
            <TextField
              label="When were they contacted?"
              value={emergency.safetyContactWhen}
              onChange={(safetyContactWhen) => set({ safetyContactWhen })}
            />
          )}
        </div>
      )}

      {licensed && (
        <div
          className={`mt-6 ${missing(
            tried && role === "facilitator" && !emergency.response.trim(),
          )}`}
        >
          <label className="block text-sm font-semibold text-slate-800">
            {role === "facilitator"
              ? "What did you do in response?"
              : "What did the facilitator or staff do in response?"}{" "}
            {role === "facilitator" && <Req />}
            <span className="block text-xs font-normal text-slate-500">
              Including whether medical help was asked for.
            </span>
            <textarea
              value={emergency.response}
              onChange={(e) => set({ response: e.target.value })}
              rows={3}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-normal text-slate-700 focus:border-slate-900 focus:outline-none"
            />
          </label>
        </div>
      )}
    </div>
  );
}
