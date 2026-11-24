// Who is reporting, and what each agency needs from that report.
//
// From the 28 Oct 2026 CDPHE meeting.
// Everyone fills in the same form. Who is reporting is a data field, not a
// fork to a different agency's form. The start differs a little
// by role, then everyone converges on the same classifier.
// The reporter should see their deadline up front,
// and behind the form the report goes to whichever agencies need it.
//
// Deadlines are quoted from the rules as they stood on 29 Oct 2026:
//   4 CCR 755-1 (DORA), version effective 5 Dec 2025, Rule 6.23(B).
//   1 CCR 213-1 (DOR), emergency rule effective 12 Aug 2026, Rule 3015.
// DOR's final rulemaking hearing is 4 Nov 2026, and DOR
// may bring its clock into line with DORA's. Re-check 3015 after.

export type ReporterId = "self" | "other" | "facilitator" | "business";

// Who the form is talking about. "you" when the reporter is the person it
// happened to, "they" for everyone reporting on someone else's behalf.
export type Voice = "you" | "they";

export type Clock = {
  rule: string;
  text: string;
};

export const REPORTERS: {
  id: ReporterId;
  label: string;
  detail: string;
  voice: Voice;
  clock?: Clock;
}[] = [
  {
    id: "self",
    label: "I am reporting something that happened to me",
    detail: "Whether it happened in a licensed session or anywhere else.",
    voice: "you",
  },
  {
    id: "other",
    label: "I am reporting for someone else",
    detail: "A friend, a family member, or anyone outside a licensed role.",
    voice: "they",
  },
  {
    id: "facilitator",
    label: "I am a licensed facilitator",
    detail: "A participant's reaction during or after a session you facilitated.",
    voice: "they",
    clock: {
      rule: "4 CCR 755-1, Rule 6.23(B)",
      text: "Life-threatening or serious events must reach DORA within 24 hours.",
    },
  },
  {
    id: "business",
    label: "I am reporting for a healing center or other licensed business",
    detail: "A licensed natural medicine business that has been told of a possible adverse event.",
    voice: "they",
    clock: {
      rule: "1 CCR 213-1, Rule 3015",
      text: "Any possible adverse event must reach DOR within two business days of being told about it.",
    },
  },
];

export const reporterById = (id: ReporterId | null) =>
  REPORTERS.find((r) => r.id === id);

export const isReporterId = (v: unknown): v is ReporterId =>
  REPORTERS.some((r) => r.id === v);

export type Reporter = {
  role: ReporterId | null;
  // When the session happened, or when it was taken outside a session.
  sessionDate: string; // yyyy-mm-dd
  sessionTime: string; // hh:mm, optional
  dateUnknown: boolean;
  // Identification matches what the current forms ask, not license numbers
  // (neither form asks for one on an adverse event report). DORA's form asks
  // for the facilitator, the healing center or other location, and the
  // participant. DOR's asks for the healing center and the affected person's
  // name, email, and phone.
  facilitatorName: string; // facilitator, or optional for a business
  place: string; // healing center name, or location if not one
  // Business only. DOR's clock runs from when the business was told.
  notifiedDate: string;
  // The person it happened to. For "something that happened to me" that is the reporter.
  personName: string;
  personEmail: string;
  personPhone: string;
};

export const emptyReporter = (role: ReporterId | null = null): Reporter => ({
  role,
  sessionDate: "",
  sessionTime: "",
  dateUnknown: false,
  facilitatorName: "",
  place: "",
  notifiedDate: "",
  personName: "",
  personEmail: "",
  personPhone: "",
});

export const isLicensed = (role: ReporterId | null) =>
  role === "facilitator" || role === "business";

// Turns second-person copy into third person for anyone reporting on someone
// else's behalf. The typology wording is written to the person it happened
// to; this keeps one source of truth rather than a second copy of every label.
// A sign's label in the reporter's voice, using its own "they" wording where
// it has one.
export function signLabel(
  sign: { label: string; labelOther?: string },
  voice: Voice,
): string {
  if (voice !== "you" && sign.labelOther) return sign.labelOther;
  return inVoice(sign.label, voice);
}

export function inVoice(text: string, voice: Voice): string {
  if (voice === "you") return text;
  return text
    .replace(/\byourself\b/g, "themselves")
    .replace(/\bYour\b/g, "Their")
    .replace(/\byour\b/g, "their")
    .replace(/\bYou\b/g, "They")
    .replace(/\byou\b/g, "they")
    .replace(/\bmy own\b/g, "their own")
    .replace(/\bOn my own\b/g, "On their own");
}

// --- Dates --------------------------------------------------------------------

export function formatDateTime(d: Date): string {
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Weekends only. State holidays would push this out further, which a live
// system would need to account for.
export function addBusinessDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  let left = days;
  while (left > 0) {
    date.setDate(date.getDate() + 1);
    const dow = date.getDay();
    if (dow !== 0 && dow !== 6) left--;
  }
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}
