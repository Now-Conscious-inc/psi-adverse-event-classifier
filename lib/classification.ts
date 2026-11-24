// The classification "algorithm".
//
// Every reported reaction is classified on its own. The event as a whole then
// takes the tier of its most severe reaction.
//
// "Serious" follows DORA's and DOR's definition of a serious adverse event,
// which both agencies now share (PSI, 29 Oct 2026): death, a
// life-threatening event, inpatient hospitalization, persistent or significant
// incapacity, a birth defect, or an important medical event judged on medical
// grounds. The form cannot make that last judgment, so anything that might be
// one is flagged for a reviewer instead of being called serious.
//
// The output is deliberately framed as PRELIMINARY. Final categorization is
// meant to be confirmed by a trained epidemiologist.
//
// The rules are written to be readable and easy to adjust collaboratively.
// See LOGIC.md for the plain-language version of everything in this file.

import {
  DOMAINS,
  EVENT_FLAGS,
  SIGN_BY_ID,
  type DurationId,
  type EventFlagId,
  type IntensityId,
  type Timing,
} from "./typology";

// One reported reaction: a sign (or a free-text "other"), at a timing, with
// its own intensity, duration, and flags.
export type Reaction = {
  id: string;
  signId: string; // "other" for a free-text entry
  label: string;
  domainId: string;
  domainLabel: string;
  timing: Timing;
  isOther: boolean;
  intensity: IntensityId | null;
  duration: DurationId | null;
  // When it started. DORA's 6.22(C)(1)(n) asks for the date and time of
  // onset. During the session the date is the session date, so only a time is
  // asked; after it, a date and an optional time.
  onsetDate: string; // yyyy-mm-dd, after-session only
  onsetTime: string; // hh:mm
  onsetUnknown: boolean;
  impaired: boolean;
  attention: boolean;
};

// Event-level flags. An outcome can be attributed to more than one reaction,
// because an ER visit is often driven by several things at once. An empty list
// means "not sure / not listed", which is allowed.
export type EventFlags = Record<
  EventFlagId,
  { checked: boolean; reactionIds: string[] }
>;

export const emptyEventFlags = (): EventFlags => ({
  er: { checked: false, reactionIds: [] },
  hospitalized: { checked: false, reactionIds: [] },
  lifeThreatening: { checked: false, reactionIds: [] },
  died: { checked: false, reactionIds: [] },
  harm: { checked: false, reactionIds: [] },
});

export type Tier = "routine" | "challenging" | "serious";

const TIER_RANK: Record<Tier, number> = {
  routine: 0,
  challenging: 1,
  serious: 2,
};

export type TierMeta = {
  id: Tier;
  label: string;
  summary: string;
  // Guidance for the REVIEWER, not the reporter. Every report is collected
  // regardless of tier, so nothing here tells anyone whether to file. The tier
  // only sets how fast and how closely a reviewer should look at it.
  review: string;
};

export const TIERS: Record<Tier, TierMeta> = {
  routine: {
    id: "routine",
    label: "Routine / expected side effect",
    summary:
      "Mild, transient effects that resolved on their own. These are common and do not appear to have caused lasting harm.",
    review:
      "Collected and logged like every other report. No indication of lasting harm, so no expedited review, though it still counts toward surveillance and trend monitoring.",
  },
  challenging: {
    id: "challenging",
    label: "Challenging experience",
    summary:
      "Distressing, lasting, or needing some care, but not meeting the state's definition of a serious adverse event. This is the “difficult but not necessarily harmful” middle ground.",
    review:
      "Worth monitoring and following up. A reviewer may want a closer look, particularly if the same pattern recurs across reports.",
  },
  serious: {
    id: "serious",
    label: "Serious adverse event",
    summary:
      "Meets the state's definition of a serious adverse event on the answers given: death, a life-threatening event, a hospital admission, or lasting incapacity.",
    review:
      "Review promptly. This is the definition DORA's 24-hour reporting rule uses, so check the clock and notify the other agencies.",
  },
};

// Durations that indicate the reaction persisted beyond the acute experience.
const PERSISTENT: DurationId[] = ["weeks", "ongoing"];
const MULTI_DAY: DurationId[] = ["days", "weeks", "ongoing"];

// The rules, as data.
//
// classifyReaction below runs these in order, and the triage logic page renders
// this same array. There is deliberately no second copy of the rules written out
// in prose anywhere, so the documentation can't drift from the behaviour.
export type Rule = {
  id: string;
  headline: string;
  detail: string;
  test: (r: Reaction, flags: EventFlags) => boolean;
  reasons?: (r: Reaction, flags: EventFlags) => string[];
};

const reviewSign = (r: Reaction) =>
  r.isOther ? undefined : SIGN_BY_ID[r.signId]?.medicalReview
    ? SIGN_BY_ID[r.signId]
    : undefined;

const linkedFlags = (r: Reaction, flags: EventFlags, serious: boolean) =>
  EVENT_FLAGS.filter(
    (f) =>
      f.attributable &&
      f.serious === serious &&
      flags[f.id]?.checked &&
      flags[f.id].reactionIds.includes(r.id),
  );

export const SERIOUS_RULES: Rule[] = [
  {
    id: "S1",
    headline: "A serious outcome was linked to it",
    detail:
      "Death, a hospital admission, or a life-threatening episode was reported as caused by this reaction.",
    test: (r, f) => linkedFlags(r, f, true).length > 0,
    reasons: (r, f) => linkedFlags(r, f, true).map((x) => x.label),
  },
  {
    id: "S2",
    headline: "It caused lasting incapacity",
    detail:
      "It got in the way of daily life and lasted weeks or longer, or is still ongoing. The rules call this a persistent or significant incapacity, or a substantial disruption of the ability to conduct normal life functions.",
    test: (r) => r.impaired && !!r.duration && PERSISTENT.includes(r.duration),
    reasons: () => ["Got in the way of daily life for weeks or longer"],
  },
];

export const CHALLENGING_RULES: Rule[] = [
  {
    id: "C1",
    headline: "It was moderate or severe",
    detail: "Distressing, hard to manage, or more than they could manage at the time.",
    test: (r) => r.intensity === "moderate" || r.intensity === "severe",
    reasons: () => ["Moderate to severe"],
  },
  {
    id: "C2",
    headline: "It lasted several days or longer",
    detail: "Beyond the acute experience.",
    test: (r) => !!r.duration && MULTI_DAY.includes(r.duration),
    reasons: () => ["Lasted several days or longer"],
  },
  {
    id: "C3",
    headline: "It got in the way of daily life",
    detail: "Some impact on work, relationships, or looking after themselves.",
    test: (r) => r.impaired,
    reasons: () => ["Some impact on daily life"],
  },
  {
    id: "C4",
    headline: "It needed medical or mental health care",
    detail: "Also sent to a reviewer as a possible important medical event.",
    test: (r) => r.attention,
    reasons: () => ["Needed medical or mental health care"],
  },
  {
    id: "C5",
    headline: "An emergency room visit was linked to it",
    detail:
      "An ER visit without a hospital admission is not serious under the rules. Also sent to a reviewer.",
    test: (r, f) => linkedFlags(r, f, false).length > 0,
    reasons: (r, f) => linkedFlags(r, f, false).map((x) => x.label),
  },
  {
    // Anything flagged as needing medical judgment is never routine (PSI, 29 Oct 2026).
    id: "C6",
    headline: "The sign is on the medical-judgment list",
    detail:
      "Whatever its intensity or duration. Also sent to a reviewer as a possible important medical event.",
    test: (r) => !!reviewSign(r),
    reasons: (r) => {
      const sign = reviewSign(r);
      return sign ? [`Reported ${sign.label.toLowerCase()}`] : [];
    },
  },
];

// What needs medical judgment to decide whether the event was an
// "important medical event", which the rules count as serious on medical
// judgment. These never change the tier.
export function reviewChecks(reactions: Reaction[], flags: EventFlags): string[] {
  const out: string[] = [];
  for (const r of reactions) {
    const sign = reviewSign(r);
    if (sign) out.push(`Reported ${sign.label.toLowerCase()}`);
    if (r.attention) out.push(`${r.label}: needed medical or mental health care`);
  }
  if (flags.er?.checked) out.push("Went to an emergency room");
  if (flags.harm?.checked) out.push("Thoughts of suicide, self-harm, or harm to someone else");
  return out;
}

export type ReactionResult = {
  reaction: Reaction;
  tier: Tier;
  reasons: string[];
};

export type Classification = {
  tier: Tier;
  results: ReactionResult[]; // one per reaction, in the order reported
  domains: string[]; // harm categories touched
  reasons: string[]; // what drove the overall tier
  review: string[]; // needs medical judgment; empty when already serious
};

// --- One reaction at a time -------------------------------------------------

// Which rules fired, in order. The triage logic page uses this to show a
// reviewer exactly which gate a given set of answers trips.
export function firedRules(reaction: Reaction, flags: EventFlags): string[] {
  const serious = SERIOUS_RULES.filter((r) => r.test(reaction, flags));
  if (serious.length > 0) return serious.map((r) => r.id);
  return CHALLENGING_RULES.filter((r) => r.test(reaction, flags)).map(
    (r) => r.id,
  );
}

export function classifyReaction(
  reaction: Reaction,
  flags: EventFlags,
): ReactionResult {
  const collect = (rules: Rule[]) =>
    rules
      .filter((rule) => rule.test(reaction, flags))
      .flatMap((rule) =>
        rule.reasons ? rule.reasons(reaction, flags) : [rule.headline],
      );

  // Serious is checked first, and any one rule firing is enough.
  const serious = collect(SERIOUS_RULES);
  if (serious.length > 0) {
    return { reaction, tier: "serious", reasons: serious };
  }

  const challenging = collect(CHALLENGING_RULES);
  if (challenging.length > 0) {
    return {
      reaction,
      tier: "challenging",
      reasons: [...challenging, "Not serious under the state's definition"],
    };
  }

  return {
    reaction,
    tier: "routine",
    reasons: ["Mild and short-lived", "No red flags, persistence, or impairment"],
  };
}

// --- The whole event --------------------------------------------------------

export function classify(
  reactions: Reaction[],
  flags: EventFlags,
): Classification {
  const results = reactions.map((r) => classifyReaction(r, flags));

  const domains = DOMAINS.filter((d) =>
    reactions.some((r) => r.domainId === d.id),
  ).map((d) => d.label);

  // The event takes the tier of its worst reaction.
  let tier: Tier = "routine";
  for (const r of results) {
    if (TIER_RANK[r.tier] > TIER_RANK[tier]) tier = r.tier;
  }

  const reasons: string[] = [];

  // A serious outcome makes the whole event serious even when it wasn't
  // linked to any one reaction. An ER visit or suicidality makes it at least
  // challenging, and goes to a reviewer.
  for (const f of EVENT_FLAGS) {
    if (!flags[f.id]?.checked) continue;
    if (f.serious) tier = "serious";
    else if (tier === "routine") tier = "challenging";
    reasons.push(f.label);
  }

  const worst = results.filter((r) => r.tier === tier);
  for (const r of worst) {
    reasons.push(`${r.reaction.label} (${r.reaction.timing}): ${r.reasons[0]}`);
  }

  const review = tier === "serious" ? [] : reviewChecks(reactions, flags);

  return { tier, results, domains, reasons, review };
}

// A start is given when there is a time (during) or a date (after), or the
// reporter ticked "Not sure".
export const hasOnset = (r: Reaction) =>
  r.timing === "during" ? !!r.onsetTime : !!r.onsetDate;
