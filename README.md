# Adverse Event Classifier (PSI draft)

A working demo of a single adverse-event reporting form for natural medicine in Colorado, built by
the Psychedelic Safety Institute for the CDPHE working group. Live demo:
https://psi-adverse-event-classifier.vercel.app

This copy is for CDPHE's developers to rebuild the tool inside CDPHE's own system. It is a
reference, not a production app.

## What it is

- One form for everyone: the person affected, someone reporting for them, a licensed facilitator,
  or a healing center. Who is reporting is a data field, not a separate form.
- Behind the form, a rules engine sorts each report into routine, challenging or serious. No
  machine learning, no scoring. The same answers always give the same tier, and every tier names
  the rule that fired.
- The reporter never sees the tier. Reviewers see it behind a "Reviewer view" button.
- Nothing is stored or sent. Everything runs in the browser.

## Run it

Needs Node.js 20.9 or later and pnpm (npm works too).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build
```

No environment variables, database or API keys.

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.

## Pages

| Route | What it is |
|---|---|
| `/` | Who is reporting, plus links to the current DORA and DOR forms for comparison |
| `/report?as=self\|other\|facilitator\|business` | The five-step form |
| `/logic` | The rule ladder and a live rule tester, rendered from the same rules the classifier runs |
| `/about` | Short plain-language explanation |

## Where the logic lives

All of the logic is plain TypeScript with no framework code, so it can be ported to any stack.

| File | Holds |
|---|---|
| `lib/typology.ts` | The content: 7 harm categories, their signs, the 9 signs flagged `medicalReview`, the two timings (during / after the session), and every option list |
| `lib/classification.ts` | The rules. `SERIOUS_RULES` (S1-S2) and `CHALLENGING_RULES` (C1-C6), `classifyReaction` for one reaction, `classify` for the whole event |
| `lib/reporter.ts` | Reporter roles, deadlines by role, and the "they" wording used when someone reports for another person |
| `lib/routing.ts` | Which agency gets a report, and whether it carries the fields that agency's rule asks for |
| `components/Wizard.tsx` | The form, including which questions are required for which reporter |
| `components/Result.tsx` | The reporter's confirmation screen and the reviewer view |

`LOGIC.md` is the full write-up: what the reporter answers, the tiers, the decision rules with
worked examples, how faithful it is to PSI's Risk and Harms Typology, and the open questions. Read
it before changing any rule.

Two design points to keep in a rebuild:

- **The unit is a reaction**, meaning one sign at one timing. The same sign during and after the
  session is two reactions, each with its own intensity, duration and flags. The event takes the
  tier of its worst reaction.
- **Serious follows the state's definition** shared by DORA (4 CCR 755-1) and DOR (1 CCR 213-1).
  The 9 `medicalReview` signs do not make a report serious on their own. They add a "Needs
  medical judgment" flag for a reviewer.

## What the demo does not do

A production build needs these, and the demo deliberately leaves them out:

- **Saving and sending reports.** There is no backend. Submitting shows a confirmation screen and
  a copyable text summary only.
- **A real reviewer screen.** The reviewer view is a button anyone can press. It should be an
  authenticated screen for CDPHE staff.
- **Routing.** `lib/routing.ts` works out which agency a report should go to, but nothing is
  delivered.
- **Deadlines.** The form shows DORA's 24-hour and DOR's two-business-day clocks, but nothing
  tracks or enforces them.
- **Accessibility and translation review.** Not done.

## Still open for the working group

Not settled, so not built (more detail in `LOGIC.md`):

- Whether the form should ask "started during" or "started after" so each sign is picked once,
  instead of separate during and after lists
- Whether, and how, to ask about birth defects (part of the state's definition of serious)
- Whether checking a sign such as chest pain should stop the form and say call 911
- Whether to add a separate misconduct question routed to a complaint process
- A reporter type for government agencies
- Carrying over data facilitators already gave on DORA's Rule 6.22 form

Every threshold is a first draft for the group to react to. None of it has CDPHE sign-off.

## Source

The signs come from PSI's Risk and Harms Typology, published at
https://psychedelicsafety.institute/knowledge

## License

MIT. See `LICENSE`. Keep the copyright notice in any copy or rebuild.
