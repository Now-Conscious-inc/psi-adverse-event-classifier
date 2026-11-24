// Harm domains, representative signs, and questionnaire options.
//
// This content is drawn from the PSI Psychedelic Risk and Harms Typology.
// It is intentionally a curated, representative subset (not the exhaustive
// list) so the demo stays usable. Edit freely — this file is meant to be
// reviewed and redlined with the CDPHE team.
//
// Wording revised after the CDPHE review of 21 Aug 2026. Two rules came out of that review and are worth keeping:
// no sign label names a specific substance, because naming one biases the
// answer; and a sign describes how something landed, not what caused it.

// When a reaction happened, relative to the session. The same sign can be
// reported in both, and each becomes its own reaction with its own answers.
export type Timing = "during" | "after";

export type Sign = {
  id: string;
  label: string;
  // Wording for someone reporting on another person, when swapping "you" for
  // "they" is not enough. A reviewer (12 Nov) asked how an observer can
  // know something was more than another person could cope with; they can
  // only say how it seemed.
  labelOther?: string;
  // Plain-language examples, shown behind an (i) so the label stays short.
  help?: string;
  // Which sections this sign is offered in. Defaults to both.
  timings?: Timing[];
  // Signs that need medical judgment, whatever the intensity or duration, to
  // judge whether the event was an "important medical event". The rules count
  // that as serious "based upon appropriate medical judgment", so the form
  // flags it for review rather than deciding it. PSI picked these; the
  // typology does not name any harm as serious on its own.
  medicalReview?: boolean;
};

export type Domain = {
  id: string;
  label: string;
  blurb: string;
  signs: Sign[];
};

export const DOMAINS: Domain[] = [
  {
    id: "physical",
    label: "Physical",
    blurb: "Effects on the body.",
    signs: [
      // Split into three after a 12 Nov review: they are
      // different symptoms.
      { id: "nausea", label: "Nausea" },
      { id: "vomiting", label: "Vomiting" },
      { id: "stomach", label: "Stomach pain" },
      {
        id: "cardiac",
        label: "Racing heart, pounding heartbeat, or chest pain",
        medicalReview: true,
      },
      { id: "seizure", label: "Seizure or convulsions", medicalReview: true },
      {
        id: "overheating",
        label: "Severe overheating or dehydration",
        medicalReview: true,
      },
      // Split from overheating after the 21 Aug review: the CDPHE reviewers
      // asked for fainting and loss of consciousness as two separate things.
      {
        id: "fainting",
        label: "Fainting or passing out",
        help: "Passed out briefly and came round on their own within a minute or two.",
        medicalReview: true,
      },
      {
        id: "unconscious",
        label: "Loss of consciousness",
        help: "Could not be woken, or cannot account for a period of time.",
        medicalReview: true,
      },
      { id: "injury", label: "Injury or a fall" },
      { id: "urinary", label: "Bladder or urinary problems" },
    ],
  },
  {
    id: "perceptual",
    label: "Perceptual",
    blurb: "Changes in what you see, hear, or feel.",
    signs: [
      { id: "visual", label: "Visual disturbances such as trails, halos, or flashes" },
      // After-session only from the 16 Sept 2026 meeting. A
      // working-group member noted that a
      // flashback re-lives the experience, so it cannot happen while you are
      // still in it. The other after-only signs below came out of the same
      // point ("some of these categories don't... make sense in that
      // context"), picked by PSI on 26 Oct.
      {
        id: "flashback",
        label: "Flashbacks, or suddenly re-living part of the experience",
        timings: ["after"],
      },
      { id: "auditory", label: "Sensitivity to sound, or ringing in the ears" },
      {
        id: "tactile",
        label: "Feeling touches or physical sensations that were not really there",
      },
      {
        id: "overwhelm",
        label: "Sensory changes that were more than you could cope with",
        labelOther: "Sensory changes that were more than they seemed able to cope with",
        help:
          "Sensory changes means things looking, sounding, or feeling altered: surfaces moving, colours shifting, sounds changing pitch, or your body feeling a different size or shape.",
      },
    ],
  },
  {
    id: "psychological",
    label: "Psychological",
    blurb: "Mood, fear, and other mental health effects.",
    signs: [
      { id: "panic", label: "Intense fear, panic, or paranoia" },
      {
        id: "anxiety",
        label: "Anxiety or low mood that did not lift",
        timings: ["after"],
      },
      {
        id: "suicidal",
        label: "Depression, thoughts of suicide, or self-harm",
        medicalReview: true,
      },
      {
        id: "derealization",
        label: "Feeling detached from reality or from yourself",
        help:
          "Things feel unreal or dreamlike, or it feels as though you are watching yourself from outside.",
      },
      {
        id: "psychotic",
        label: "Losing touch with what is real",
        help:
          "For example believing things other people did not, hearing voices, or seeing things no one else could see.",
        medicalReview: true,
      },
      // Replaces "Trauma memories resurfacing and overwhelming". The
      // point made on 21 Aug: that label mixed the cause with the impact, and only
      // the impact belongs here. People attend sessions hoping difficult
      // material will surface; what makes it reportable is that it went past
      // what they could hold.
      {
        id: "overwhelmed",
        label: "Distress that was more than you could cope with",
        labelOther: "Distress that was more than they seemed able to cope with",
        help:
          "Whatever brought it on — difficult memories, frightening thoughts, or something you saw. What matters here is that it went beyond what you could manage at the time.",
      },
    ],
  },
  {
    id: "cognitive",
    label: "Cognitive",
    blurb: "Thinking, memory, and attention.",
    signs: [
      { id: "confusion", label: "Confusion, or not knowing where you were" },
      { id: "memory", label: "Memory problems", timings: ["after"] },
      { id: "focus", label: "Trouble concentrating or making decisions" },
    ],
  },
  {
    id: "behavioral",
    label: "Behavioral",
    blurb: "Changes in how you were acting.",
    signs: [
      {
        id: "impulsive",
        label: "Acting impulsively, or doing something risky",
        help:
          "For example wandering off, going somewhere unsafe, driving, climbing, getting into water, or unprotected sex.",
      },
      { id: "aggression", label: "Aggression or violence", medicalReview: true },
      // Reframed after a reviewer's correction: they first thought this could not
      // happen with a facilitator present, then pointed out it fits someone
      // using alone who takes something else to bring themselves down.
      {
        id: "substance",
        label: "Taking more, or taking something else, to manage what was happening",
        help: "Includes alcohol or any other drug taken to cope.",
      },
      // After-session only. Checked against the lit review and the typology on
      // 11 Sept, which is what the CDPHE reviewers asked for: they only want signs the
      // literature supports. Neither source contains "catatonic",
      // "unresponsive", or a during-session withdrawal sign, so the reviewers were
      // right that a during-session version would be describing something very
      // common rather than a harm. What the sources do support is post-session
      // loss of drive: the typology's "Psychedelic Apathy" (diminished drive
      // for career, relationships, or personal growth — Lutkajtis & Evans,
      // 2023) and the lit review's "Social Withdrawal and Isolation" (Spriggs
      // et al., 2023). Worded to that, not to catatonia.
      {
        id: "withdrawal",
        label: "Losing motivation for work, relationships, or everyday life",
        help:
          "A drop in drive or interest that has not come back, rather than needing a day or two to feel normal again.",
        timings: ["after"],
      },
    ],
  },
  {
    id: "spiritual",
    label: "Spiritual & Existential",
    blurb: "Meaning, identity, and worldview.",
    signs: [
      {
        id: "dread",
        label: "Losing your sense of meaning or purpose",
        help:
          "Sometimes called existential dread or ontological shock: a lasting sense that life, or reality itself, no longer means what it did.",
        timings: ["after"],
      },
      { id: "identity", label: "Confusion about who you are" },
      {
        id: "worldview",
        label: "Distress because the experience clashed with what you believed",
        timings: ["after"],
      },
      { id: "attack", label: "Feeling spiritually attacked or cursed" },
    ],
  },
  {
    id: "relational",
    label: "Relational / Social",
    blurb: "Relationships and social life.",
    signs: [
      // Kept in both sections. A reviewer suggested dropping this from
      // the during-session list; another pointed out people do take these
      // substances with family present, and the first agreed.
      { id: "conflict", label: "Conflict with family, a partner, or friends" },
      { id: "isolation", label: "Pulling away from people, or feeling misunderstood" },
      // After-session only. The typology's "Cultic or Devotional Enmeshment"
      // (Evans & Adams, 2025) is something that builds over time. Being
      // pressured or controlled during a session was considered on 26 Oct and
      // left out: the typology treats it as a risk factor and an out-of-scope
      // systemic harm, and the Misconduct Typology files it under "Violation
      // of Consent and Coercion". It also names a cause, not how it landed.
      {
        id: "enmeshment",
        label: "Loss of independence, or being drawn into a group or a leader",
        medicalReview: true,
        timings: ["after"],
      },
    ],
  },
];

// Signs offered in a given section. A sign with no `timings` appears in both.
export function signsFor(domain: Domain, timing: Timing) {
  return domain.signs.filter((s) => !s.timings || s.timings.includes(timing));
}

export const TIMINGS: { id: Timing; label: string; blurb: string }[] = [
  {
    id: "during",
    label: "During the session",
    blurb: "Things that happened while you were still feeling the effects.",
  },
  {
    id: "after",
    label: "After the session",
    blurb:
      "Things that started, carried on, or only became clear once the effects had worn off.",
  },
];

// --- Exposure: what was taken, where, and when ------------------------------
//
// Added after the 21 Aug review. The audience is everybody, not just
// facilitators, so someone who took something at a party has to be able to
// report. Therapeutic versus recreational context changes the
// picture dramatically. The reviewers also asked for when it was taken, relative to
// when the person is filling this in.

export const SUBSTANCES: { id: string; label: string }[] = [
  { id: "psilocybin", label: "Psilocybin mushrooms" },
  { id: "lsd", label: "LSD" },
  { id: "mdma", label: "MDMA" },
  { id: "ketamine", label: "Ketamine" },
  { id: "ayahuasca", label: "Ayahuasca or DMT" },
  { id: "mescaline", label: "Mescaline, peyote, or San Pedro" },
  { id: "ibogaine", label: "Ibogaine" },
  { id: "unknown", label: "Not sure what it was" },
];

export const SETTINGS: { id: string; label: string }[] = [
  { id: "licensed", label: "A session with a licensed facilitator or healing center" },
  { id: "ceremony", label: "A ceremony or group led by someone else" },
  { id: "social", label: "With friends, or at a party, festival, or other event" },
  { id: "alone", label: "On my own" },
  { id: "other", label: "Something else" },
];

// When it was taken is asked on the first screen, as a date, because the
// agencies' clocks need one (28 Oct 2026). It replaced a "how long ago" list.
export type Exposure = {
  substances: string[];
  substanceOther: string;
  alsoTook: string;
  setting: string | null;
  // Name and batch or unique identifier from the product label. DOR asks for
  // label details (1 CCR 213-1, 3015(A)(1)) and DORA for the product's unique
  // identifier (4 CCR 755-1, 6.22(C)(1)(l)).
  productLabel: string;
  productLabelUnknown: boolean;
  // How much, and in one dose or several. DORA's form asks for the product
  // consumed "(type, dose)", and 6.22(C)(1)(l) for the amount and whether it
  // was a single or multiple doses.
  amount: string;
  amountUnknown: boolean;
  doses: Doses | null;
  // DOR's form asks whether any product is left to collect or test. Licensed
  // reporters only.
  leftover: YesNo | null;
};

export type YesNo = "yes" | "no" | "unsure";
export type Doses = "single" | "multiple" | "unsure";

export const YES_NO: { id: YesNo; label: string }[] = [
  { id: "yes", label: "Yes" },
  { id: "no", label: "No" },
  { id: "unsure", label: "Not sure" },
];

export const DOSES: { id: Doses; label: string }[] = [
  { id: "single", label: "One dose" },
  { id: "multiple", label: "More than one dose" },
  { id: "unsure", label: "Not sure" },
];

// Emergency services and what was done in response. DOR's form requires
// "Were emergency services involved? (EMS, Fire personnel, or police)", and
// 3015(B)(2) has healing centers report any incident needing an emergency
// response. The details follow DORA's "Life Threatening or Serious Event
// Report" addendum, and the response follows DORA's form.
export type Emergency = {
  called: YesNo | null;
  services: string[];
  time: string; // hh:mm
  transported: YesNo | null;
  transportedTo: string;
  accompanied: YesNo | null;
  accompaniedDetails: string;
  safetyContact: YesNo | null;
  safetyContactWhen: string;
  response: string;
};

export const EMERGENCY_SERVICES = ["EMS or ambulance", "Fire", "Police", "Other"];

export const emptyEmergency = (): Emergency => ({
  called: null,
  services: [],
  time: "",
  transported: null,
  transportedTo: "",
  accompanied: null,
  accompaniedDetails: "",
  safetyContact: null,
  safetyContactWhen: "",
  response: "",
});

export const emptyExposure = (): Exposure => ({
  substances: [],
  substanceOther: "",
  alsoTook: "",
  setting: null,
  productLabel: "",
  productLabelUnknown: false,
  amount: "",
  amountUnknown: false,
  doses: null,
  leftover: null,
});

export type IntensityId = "mild" | "moderate" | "severe";
export type DurationId =
  | "during"
  | "hours"
  | "days"
  | "weeks"
  | "ongoing";

export const INTENSITIES: { id: IntensityId; label: string; help: string }[] = [
  { id: "mild", label: "Mild", help: "Noticeable, but easy to tolerate" },
  { id: "moderate", label: "Moderate", help: "Distressing, or hard to manage" },
  // Worded against the reviewers' "it was too much to bear". The subjective bar the
  // group struggled to pin down belongs on this scale, not in the sign labels.
  { id: "severe", label: "Severe", help: "More than you could manage at the time" },
];

const ALL_DURATIONS: { id: DurationId; label: string; timings: Timing[] }[] = [
  { id: "during", label: "Resolved during the session", timings: ["during"] },
  { id: "hours", label: "Lasted a few hours after the session", timings: ["during", "after"] },
  { id: "days", label: "Lasted several days", timings: ["during", "after"] },
  { id: "weeks", label: "Lasted weeks or longer", timings: ["during", "after"] },
  {
    id: "ongoing",
    label: "Still ongoing, or not resolved",
    timings: ["during", "after"],
  },
];

// "Resolved during the session" is meaningless for something that only started
// afterward, so the options offered depend on when the reaction happened.
export function durationsFor(timing: Timing) {
  return ALL_DURATIONS.filter((d) => d.timings.includes(timing));
}

export const DURATION_LABEL: Record<DurationId, string> = Object.fromEntries(
  ALL_DURATIONS.map((d) => [d.id, d.label]),
) as Record<DurationId, string>;

// Asked once per reaction, because these genuinely differ between reactions.
export type ReactionFlagId = "impaired" | "attention";

export const REACTION_FLAGS: { id: ReactionFlagId; label: string }[] = [
  {
    id: "impaired",
    label: "Got in the way of daily life (work, relationships, looking after yourself)",
  },
  { id: "attention", label: "Needed medical or mental health care" },
];

// Asked once for the whole event, because you don't get hospitalized four
// times over. Attributable flags ask which reaction led to the outcome.
//
// `serious` marks the outcomes DORA's and DOR's definition of a serious
// adverse event names: death, a life-threatening event, and inpatient
// hospitalization (4 CCR 755-1 and DORA's Adverse Reaction Reporting Form;
// 1 CCR 213-1, Rule 1025). An ER visit and suicidality are not on that list,
// so they go to a reviewer instead.
export type EventFlagId =
  | "er"
  | "hospitalized"
  | "lifeThreatening"
  | "died"
  | "harm";

export const EVENT_FLAGS: {
  id: EventFlagId;
  label: string;
  attributable: boolean;
  serious: boolean;
}[] = [
  { id: "er", label: "Went to an emergency room", attributable: true, serious: false },
  {
    id: "hospitalized",
    label: "Was admitted to hospital",
    attributable: true,
    serious: true,
  },
  {
    id: "lifeThreatening",
    label: "Was life-threatening at any point",
    attributable: true,
    serious: true,
  },
  // Not shown to someone reporting on themselves.
  { id: "died", label: "The person died", attributable: true, serious: true },
  {
    id: "harm",
    label: "Thoughts of suicide, self-harm, or harm to someone else",
    attributable: false,
    serious: false,
  },
];

// Flat lookup of all signs by id, for summaries and reasoning.
export const SIGN_BY_ID: Record<string, Sign & { domainLabel: string }> =
  Object.fromEntries(
    DOMAINS.flatMap((d) =>
      d.signs.map((s) => [s.id, { ...s, domainLabel: d.label }]),
    ),
  );

// How many signs send a report for medical review. Derived, so prose that
// cites the number can't drift from the list.
export const REVIEW_SIGN_COUNT = DOMAINS.flatMap((d) => d.signs).filter(
  (s) => s.medicalReview,
).length;
