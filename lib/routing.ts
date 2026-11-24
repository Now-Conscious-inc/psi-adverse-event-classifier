// Where a report would go, and whether it carries what each agency's rule
// asks for. Shown only in the reviewer view.
//
// The vision from the 28 Oct 2026 meeting: one form, one database at CDPHE,
// and the database notifies DORA or DOR when their rules need it.
// This works that out for a single report so the group can see it.
// Citations are to the rule versions named in lib/reporter.ts.

import { hasOnset, type EventFlags, type Reaction, type Tier } from "./classification";
import { isLicensed, addBusinessDays, formatDay, type Reporter } from "./reporter";
import type { Emergency, Exposure } from "./typology";

export type Check = { label: string; met: boolean };

export type Route = {
  agency: string;
  why: string;
  // Present when this agency has a reporting clock that applies.
  deadline?: string;
  // Fields the agency's rule asks for, and whether this report has them.
  checks: Check[];
};

export function routeReport(
  reporter: Reporter,
  exposure: Exposure,
  emergency: Emergency,
  reactions: Reaction[],
  flags: EventFlags,
  tier: Tier,
  // Whether anything was flagged as needing medical judgment on a possible
  // "important medical event".
  needsReview: boolean,
  submittedAt: Date,
): Route[] {
  const routes: Route[] = [];
  const licensedSession = exposure.setting === "licensed" || isLicensed(reporter.role);
  const hasDate = !!reporter.sessionDate && !reporter.dateUnknown;
  const hasLabel = !!exposure.productLabel.trim();
  const hasDose =
    (exposure.substances.length > 0 || !!exposure.substanceOther.trim()) &&
    !!exposure.amount.trim() &&
    (exposure.doses === "single" || exposure.doses === "multiple");
  const emergencyKnown = emergency.called === "yes" || emergency.called === "no";

  routes.push({
    agency: "CDPHE",
    why: "Every report, whoever files it, for health monitoring.",
    checks: [
      { label: "Submission time stamped", met: true },
      { label: "Date of session or use", met: hasDate },
    ],
  });

  if (licensedSession) {
    // The serious tier follows the rules' own definition, so it is the
    // 24-hour clock's trigger too.
    const serious = tier === "serious";
    const byFacilitator = reporter.role === "facilitator";
    routes.push({
      agency: "DORA",
      why: byFacilitator
        ? "Reported by a licensed facilitator."
        : "Happened in a licensed session, so a facilitator was involved.",
      deadline: byFacilitator
        ? serious
          ? "Meets the rule's definition of serious, so the 24-hour clock applies (4 CCR 755-1, 6.23(B)). The rule does not say when the 24 hours start."
          : needsReview
            ? "Not serious on the answers given. It needs medical judgment on whether it was an important medical event, which the rule counts as serious and which would start the 24-hour clock."
            : "No 24-hour clock on what was reported. Shared as data."
        : undefined,
      checks: [
        // What DORA's current Adverse Reaction Reporting Form asks.
        { label: "Facilitator name", met: !!reporter.facilitatorName.trim() },
        { label: "Healing center or location", met: !!reporter.place.trim() },
        { label: "Participant name", met: !!reporter.personName.trim() },
        { label: "Session date and start time", met: hasDate && !!reporter.sessionTime },
        { label: "Type of adverse event", met: true },
        { label: "Duration", met: true },
        // 6.22(C)(1)(n) asks for the date and time of onset. Met only when
        // every reaction has one; "Not sure" leaves it unmet.
        {
          label: "Time of onset",
          met: reactions.length > 0 && reactions.every((r) => !r.onsetUnknown && hasOnset(r)),
        },
        { label: "Product unique identifier", met: hasLabel },
        { label: "Product consumed and dose", met: hasDose },
        { label: "Facilitator's response", met: !!emergency.response.trim() },
        // The addendum is only due for a serious or life-threatening event.
        ...(serious
          ? [
              {
                label: "Emergency services details",
                met:
                  emergency.called === "no" ||
                  (emergency.called === "yes" &&
                    emergency.services.length > 0 &&
                    !!emergency.time &&
                    !!emergency.transported),
              },
            ]
          : []),
      ],
    });
  }

  if (licensedSession) {
    const byBusiness = reporter.role === "business";
    const due =
      byBusiness && reporter.notifiedDate
        ? addBusinessDays(reporter.notifiedDate, 2)
        : null;
    routes.push({
      agency: "DOR",
      why: byBusiness
        ? "Reported by a licensed natural medicine business."
        : "Happened in a licensed session, so a licensed business and product were involved.",
      deadline: byBusiness
        ? due
          ? `Two business days from being told, so due ${formatDay(due)} (1 CCR 213-1, 3015). Submitted ${submittedAt.toLocaleDateString("en-US", { day: "numeric", month: "short" })}.`
          : "Two business days from being told (1 CCR 213-1, 3015). The date they were told is missing."
        : undefined,
      checks: [
        // What DOR's current reporting form asks, plus the date the
        // business was told, which starts its two-day clock.
        {
          label: "Affected person's name, email, and phone",
          met:
            !!reporter.personName.trim() &&
            !!reporter.personEmail.trim() &&
            !!reporter.personPhone.trim(),
        },
        { label: "Healing center name", met: !!reporter.place.trim() },
        ...(byBusiness
          ? [{ label: "Date the business was told", met: !!reporter.notifiedDate }]
          : []),
        { label: "What happened", met: true },
        { label: "Product label details", met: hasLabel },
        { label: "Emergency services involved", met: emergencyKnown },
        { label: "Anything else consumed", met: !!exposure.alsoTook.trim() },
      ],
    });
  }

  return routes;
}
