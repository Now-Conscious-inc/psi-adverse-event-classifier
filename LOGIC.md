# How the classification logic works

This documents the decision logic behind the adverse event classifier demo at
https://psi-adverse-event-classifier.vercel.app/

It was written for the CDPHE working group after the June 17 meeting, where the group
asked for the logic to be brought out from under the hood so the group can validate it. Two
audiences:

- The CDPHE reviewers, who need to confirm the thresholds are clinically and legally right before
  anything gets built for real.
- The CDPHE developers, who would rebuild this inside the CDPHE system rather than run
  the PSI demo.

Everything here is a draft position, not a recommendation we're attached to. The thresholds are
arbitrary in the sense that someone had to pick them. Please redline them.

## What the tool does, and what it doesn't

The tool asks a reporter a short set of questions about what happened, then sorts the answers into
one of three tiers. That's the whole thing. It's a rules engine, not a model. There's no machine
learning, no scoring, no weighting, and no training data. Given the same answers it always returns
the same tier, and you can trace exactly which rule fired.

It does not save anything. The demo runs entirely in the browser and stores no data at all.

It also doesn't decide anything on CDPHE's behalf. The output is labelled preliminary throughout,
and the intent is that a trained epidemiologist confirms or overrides it.

One framing point from the meeting worth restating here. The group named the ambiguity between a
triage tool and a data collection tool, and the group landed on data collection. This demo was
built for triage, so some of what's described below points the wrong way for CDPHE's purposes. The
open questions section at the end lists where.

## The unit of analysis is a reaction, not an event

This is the most important thing to understand about the form, and it changed after the June 17
meeting.

A single adverse event usually involves several distinct reactions, and they don't behave the
same way. Panic during the session and panic in the weeks afterward are different clinical events
even though they carry the same label. Averaging them into one intensity and one duration throws
away the thing a reviewer most needs to see.

So the form collects a reaction, defined as one sign at one timing. The same sign reported both
during and after the session becomes two reactions, each with its own intensity, duration, and
flags. Each reaction is classified on its own, and the event as a whole takes the tier of its
worst reaction.

## What the reporter answers

Screen 1, about you. Who is reporting: the person who took it, someone reporting for them, a
licensed facilitator, or a healing center or other licensed business. Everyone fills in the same
form, and the answer is recorded as data rather than sending anyone to a different agency's form
(CDPHE meeting, 28 Oct 2026). Identification matches what the current state forms ask, not
license numbers, which neither form collects on an adverse event report. A facilitator sees DORA's
24-hour deadline for life-threatening or serious events (4 CCR 755-1, Rule 6.23(B)) and gives
their name, the healing center or other location, and the session's start time. A business sees
DOR's two-business-day deadline, counted from when it was told (1 CCR 213-1, Rule 3015), and gives
its name, the date it was told, and optionally the facilitator's name. Both give the affected
person's name, email, and phone, which DOR's form requires. Everyone else may give those contact
details but does not have to, so that a member of the public is not put off reporting. Everyone
gives the date of the session or of use, or ticks "Not sure". For anyone reporting on someone else's behalf,
the rest of the form speaks about "they" rather than "you". The report is time stamped when it is
submitted, and the reviewer view shows which agencies it would go to and which of their required
fields it carries.

Screen 2, what was taken. Which substance or substances, anything else taken around the same
time, where it happened (a licensed session, a ceremony, with friends, alone, or something else),
and for a licensed session the product details from the label. Licensed reporters skip the
setting question, since the answer is a licensed session. Everyone is also asked how much was
taken and whether it was one dose or more than one, which DORA's form asks ("Product Consumed
(type, dose)") and Rule 6.22(C)(1)(l) requires. Licensed reporters are asked whether any product
is left that could be collected or tested, from DOR's form. Added after the CDPHE review of 21 Aug 2026, which found the form
had no exposure section at all. The reviewers made the point that the audience is everybody,
not only facilitators, so someone who took something at a party has to be able to file a report;
the group added that a therapeutic and a recreational context are dramatically different
and the form has to be able to tell them apart. What was taken is required for everyone, and "Not
sure what it was" counts as an answer. Licensed reporters must also give the label details, the
amount, and the number of doses, each with a "Not sure" option.

Screen 3, what happened. The seven harm categories from the PSI Risk and Harms Typology (physical,
perceptual, psychological, cognitive, behavioral, spiritual and existential, and relational or
social), shown twice: once under "During the session" and once under "After the session." The
reporter checks everything that applies in each, and can check the same sign in both. Each
category is collapsed until opened, so the page opens short rather than as several screens of
checkboxes. Each of the two sections has one free-text box at the end, so anything without a
checkbox can still be reported.

Seven signs appear only under "After the session," because they cannot happen, or cannot be told
apart from the expected effect, while the session is still going on: flashbacks, anxiety or low
mood that did not lift, memory problems, losing motivation, losing your sense of meaning or
purpose, distress because the experience clashed with your beliefs, and loss of independence to
a group or leader. This was raised at the 16 Sept 2026 meeting, using flashbacks as
the example. Visual changes, phantom sensations, feeling detached, and confusion about who you
are stay in both sections. During a session these are often the expected effect, but PSI kept
them in both (26 Oct 2026) so a reporter can still record a bad version of them.

Nausea, vomiting, and stomach pain are three separate signs. They were one combined checkbox until
A written review (12 Nov 2026) pointed out that they are different symptoms.
Fainting and loss of consciousness each carry a one-line explanation so a reporter can tell them
apart: fainting is passing out briefly and coming round on your own within a minute or two; loss
of consciousness is not being wakeable, or being unable to account for a period of time.

Someone reporting for another person sees the two "more than you could cope with" signs as "more
than they seemed able to cope with". The review asked how an observer could know where another person's
limit was; they can only say how it looked. Where that limit sits is still open for the group, and
the severe option ("more than you could manage at the time") is where it currently lives.

The free-text box used to sit inside every category. It was moved because of a problem raised
at the 21 Aug review: a per-category box invites someone to write a symptom in under Physical, then
find it listed under Psychological a moment later.

Screen 4, describe each reaction. One card per reaction reported. Each card asks:

- Intensity: mild (noticeable but easy to tolerate), moderate (distressing or hard to manage), or
  severe (more than you could manage at the time). The severe wording carries the subjective bar
  the group could not pin down on 21 Aug. The reviewers landed near "it was too much to bear," and that
  judgment belongs on this scale rather than buried in the sign labels.
- Duration: resolved during the session, lasted a few hours after the session, lasted several
  days, lasted weeks or longer, or still ongoing. "Resolved during the session" is only offered for during-session
  reactions, because it's meaningless for something that started afterward.
- Whether it got in the way of daily life.
- Whether it needed medical or mental health care.
- When it started. During the session this is a clock time, since the session date is already
  known. After the session it is a date with an optional time. DORA's Rule 6.22(C)(1)(n) asks for
  "the date and time of onset", so this came back on 29 Oct 2026. It feeds no rule.

The reporter can't continue until every reaction has an intensity, a duration, and a start time
or a ticked "Not sure".

Screen 5, safety outcomes. Asked once for the whole event, because nobody gets hospitalized four
times over.

- Went to an emergency room
- Was admitted to hospital
- Was life-threatening at any point
- The person died (not shown to someone reporting on themselves; added 29 Oct 2026, because death
  is the first outcome in the state's definition of serious)
- Thoughts of suicide, self-harm, or harm to someone else

The first four each ask which reactions led to the outcome, and more than one can be selected,
because an ER visit is often driven by several things at once. The attribution is optional, and
leaving it blank means "not sure." It's what lets the tool tell a reviewer that the ER visit was
driven by the cardiac symptoms rather than the nausea. Suicidality has no attribution picker,
because it applies to the event as a whole.

The same screen asks whether emergency services (ambulance, fire, or police) were called. This is
required for everyone, with a "Not sure" option. DOR's form requires the question, and Rule
3015(B)(2) has healing centers report any incident needing an emergency response. When a licensed
reporter answers yes, the details from DORA's "Life Threatening or Serious Event Report" addendum
follow: which services, what time, whether the participant was taken somewhere and where, whether
staff went with them, and whether the person in their safety plan was contacted. A facilitator
must also describe what they did in response, in their own words, as DORA's form asks. A business
may describe what the facilitator or staff did. None of these answers feed a rule.

### Required questions

Every required question carries a red asterisk. Missing answers are highlighted only after the
reporter presses Continue or Submit, not while they are still filling in. Wherever a required
question could be impossible to answer, "Not sure" counts as an answer. The rule of thumb is that
a licensed reporter must give what their own agency's rule or form asks for, because this form
would replace the forms they file today, while a member of the public is asked for as little as
possible.

## The three tiers

Routine or expected side effect. Mild, short-lived, no effect on daily life, nothing flagged.

Challenging experience. Distressing, lasting several days or more, getting in the way of daily
life, or needing some care, but not serious under the state's definition. Also anything flagged as needing
medical judgment (see below).

Serious adverse event. Meets the definition of a serious adverse event that DORA and DOR now
share. DORA's Adverse Reaction Reporting Form gives it as death, a life-threatening adverse event,
inpatient hospitalization or prolongation of an existing one, "a persistent or significant
incapacity or substantial disruption of the ability to conduct normal life functions", a
congenital anomaly or birth defect, or an important medical event that "based upon appropriate
medical judgment" may jeopardize the person. Because the tool's serious tier is the rule's
definition, it is also what starts DORA's 24-hour clock (4 CCR 755-1, Rule 6.23(B)).

Until 29 Oct 2026 the serious tier was wider than this, and nine signs PSI picked made a reaction
serious on their own. PSI changed it to follow the agencies' definition as a whole, because the
typology never names any harm as serious on its own.

## The decision rules

Two passes. First every reaction is classified on its own. Then the event takes the worst tier
among them.

Within a reaction, serious is checked first, and any single trigger is enough. Nothing accumulates
or averages.

### Step 1: is this reaction serious?

A reaction is serious if either of these is true.

S1. A serious outcome was linked to it. The reporter said a death, a hospital admission, or a
life-threatening episode was caused by this reaction.

S2. It caused lasting incapacity. It got in the way of daily life and lasted weeks or longer, or is
still ongoing. This is how the form reads the rule's "persistent or significant incapacity". The
rule gives no length, so the cut-off at a week or more is PSI's, agreed on 29 Oct 2026.

The form does not ask about birth defects. Asking about pregnancy is sensitive, and it is listed
as an open question below.

### Step 2: if not serious, is it challenging?

If nothing in step 1 fired, the reaction is challenging if any one of these is true.

- C1. Intensity is moderate or severe
- C2. It lasted several days or longer
- C3. It got in the way of daily life
- C4. It needed medical or mental health care
- C5. An emergency room visit was linked to it
- C6. Its sign is on the medical-judgment list

### Step 3: otherwise it's routine

Everything left over. Mild, resolved within hours or during the session, no impairment, nothing
flagged.

### Step 4: roll up to the event

The event takes the highest tier among its reactions. Routine is lowest, then challenging, then
serious.

On top of that, a reported death, hospital admission, or life-threatening episode makes the whole
event serious even when it wasn't linked to a particular reaction. An ER visit or thoughts of
suicide, self-harm, or harm to someone else make it at least challenging.

### Alongside the tier: needs medical judgment

The rule's last route to serious, an important medical event, depends on medical judgment, so the
form never decides it. Instead the reviewer view lists anything that needs medical judgment, under that heading, and
says that if they judge it an important medical event the report becomes serious and DORA's
24-hour clock applies. The list is:

- any of nine signs PSI picked: racing heart or chest pain, seizure, severe overheating or
  dehydration, fainting, loss of consciousness, depression or thoughts of suicide or self-harm,
  losing touch with what is real, aggression or violence, and loss of independence to a group or
  leader
- a reaction that needed medical or mental health care
- an emergency room visit
- thoughts of suicide, self-harm, or harm to someone else

Anything on that list is at least challenging, so a flagged report never reads as routine (PSI,
29 Oct 2026). The check is only shown when the event is not already serious.

### The same thing as pseudocode

For whoever rebuilds this on the CDPHE side.

```
PERSISTENT = { weeks, ongoing }
MULTI_DAY  = { days, weeks, ongoing }
SERIOUS_OUTCOMES = { died, hospitalized, lifeThreatening }

classify_reaction(r):
    if any SERIOUS_OUTCOME linked to r                 -> SERIOUS
    if r.impaired and r.duration in PERSISTENT         -> SERIOUS

    if r.intensity in {moderate, severe}               -> CHALLENGING
    if r.duration in MULTI_DAY                         -> CHALLENGING
    if r.impaired                                      -> CHALLENGING
    if r.neededAttention                               -> CHALLENGING
    if ER visit linked to r                            -> CHALLENGING
    if r.sign is on the medical-judgment list          -> CHALLENGING

    otherwise                                          -> ROUTINE

classify_event(reactions, eventFlags):
    tier = max(classify_reaction(r) for r in reactions)
    if any SERIOUS_OUTCOME checked:            tier = SERIOUS
    else if ER or suicidality checked:         tier = max(tier, CHALLENGING)
    review = [] if tier == SERIOUS else medical_judgment_checks(reactions, eventFlags)
    return tier, review
```

The tool collects the reasons that fired for each reaction and shows them back on the results
screen, so the classification is never a black box to whoever reads it.

### Free-text reactions

A reaction typed into an "other" box can't be matched against the medical-judgment list, because
nobody has classified it. It's still classified normally on intensity, duration, impairment, and
care, and it can still be linked to a death, a hospital admission, or an ER visit, so it can reach
serious. The results screen marks these and says a reviewer should read them directly. It's an
argument for folding common write-ins (headache and migraine, for a start) into the checklist over
time.

## Worked examples

Nausea during the session. Mild, resolved during the session, nothing else. Routine.

Rapid heart rate, mild, resolved during the session, nothing else. Challenging, flagged as needing
medical judgment. Before 29 Oct 2026 this was serious on the sign alone. Now a reviewer uses medical judgment to decide whether
it was an important medical event.

Panic after the session, moderate, still ongoing, getting in the way of daily life. Serious, as
lasting incapacity.

Lingering visual disturbances, mild, still ongoing, not affecting daily life. Challenging. It has
lasted, but the rule's incapacity needs daily life to be disrupted.

A free-text migraine that sent someone to the ER. Typed into the "other" box, mild, lasted a few
hours, ER visit linked to it, not admitted. Challenging, flagged as needing medical judgment for the ER visit.
Had they been admitted, it would be serious.

## What the logic ignores

Worth being explicit, because these are all things a reader might assume are in there.

The number of reactions doesn't matter. Eleven routine reactions still produce a routine event.
The event takes its worst reaction, not a sum, so there's no volume threshold and no notion of an
event being bad because a lot of small things went wrong at once. That's a real modelling choice
and CDPHE may want to challenge it.

Which harm category a sign belongs to doesn't matter. The categories organize the checklist and
label the result, and they carry no weight in the decision. A psychological sign and a cognitive
sign are interchangeable to the logic unless one of them is on the medical-judgment list.

There's no interaction between reactions. No combination of two non-serious reactions adds up to a
serious one.

Timing itself carries no weight. It splits reactions apart and it filters the duration options, but
no rule says an after-session reaction is worse than a during-session one. Persistence does that
work instead.

## How faithful is this to the typology?

Checked line by line against the [PSI Psychedelic Risk and Harms Typology](https://www.psychedelicsafety.institute/knowledge#base:~:text=risks%20and%20harms.-,Explore,-Misconduct%20Typology),
the published source. The structure matches.
Several things in the tool are not in the typology, and quite a lot of the typology is not in the
tool. Both directions are listed here, because CDPHE is being asked to validate the typology as
the backbone of this tool and should know where the tool departs from it.

### What matches

The seven harm categories are exactly the typology's seven: physical, perceptual, psychological,
cognitive, behavioral, spiritual and existential, and relational or social.

The degree-and-duration test is real and comes straight from the source. The typology proposes
assessing "both the degree (or intensity) and duration of an unwanted experience," and says an
experience "remains tolerable if it is mild and short-lived; it may become harmful if it
intensifies or endures beyond a brief period." That's the routine-to-challenging-to-serious ladder
in the code.

Functional impairment as a marker of harm is also straight from the source, which lists impaired
daily functioning first among its indicators of harm.

The typology's own worked example survives the tool intact. It contrasts "mild nausea lasting only
an hour" (not harm) with "nausea that persists for weeks and results in considerable functional
impairment" (harm). Run both through the classifier and you get routine and serious, in that
order.

Cognitive and relational are fully covered. Every harm the typology lists under those two has a
checkbox.

### What the tool adds that the typology doesn't have

The medical-judgment sign list is ours, not the typology's. The typology never designates any harm
as serious on its own, and the nine signs were picked by PSI when building the demo. Until 29 Oct
2026 they made a reaction serious on their own. They now only flag a report as needing medical judgment and make
it at least challenging, and "serious" follows the state's definition instead. CDPHE should still
treat the list as a PSI proposal, not as research output.

The three tiers are also a tool-level invention. The typology's vocabulary is richer and cuts
differently: adverse events (ranging from mild and transient to serious), challenging experiences,
extended difficulties, harms, functional impairment, and spiritual emergency versus emergence. The
code collapses that into routine, challenging, and serious. Two consequences worth naming.
"Extended difficulties," which the typology defines as adverse experiences persisting for weeks
after the acute effects, has no tier of its own and gets absorbed into serious. And the tool's
single serious tier merges two things the typology keeps apart: a serious adverse event (acute,
like a panic episode needing medical intervention) and a harm (lasting, leaves the person worse
off). A seizure that resolved cleanly is the first and maybe not the second. HPPD still running at
six months is the second and may never have been the first. If CDPHE's reporting rules turn on
that distinction, and they probably do, the tool can't currently make it.

The intensity scale and the duration bands are ours too. The typology talks about degree and
duration but never defines mild, moderate, and severe, and never sets the cut points at hours,
days, or weeks. Every threshold in this tool is a number someone at PSI picked.

### What the typology has that the tool leaves out

The third axis. The typology explicitly says degree and duration are not enough, and proposes
adding interpretation: "it may be helpful to introduce a third axis in the assessment framework,
one that accounts for the degree, duration, and interpretation of experiences." Its reasoning is
that some people endure extended, extremely challenging experiences and later judge them
beneficial, while others have mild brief effects they experience as harmful. The tool asks nothing
about how the person interprets or values what happened. So it implements two of the three axes
the typology asks for, and the missing one is the one the typology spends the most words
defending. This is the largest gap between the two documents.

Roughly half the typology's harms have no checkbox. The gap is worst in physical, which is the
category where the omissions are also the most dangerous. Missing: serotonin toxicity, which the
typology describes as ranging from mild to life-threatening and which is the main drug-interaction
risk (MAOIs with SSRIs, MDMA, ayahuasca); respiratory depression; hyponatremia; liver damage,
including fulminant liver failure; neurotoxicity; and muscle spasms, tremors, and dystonia. Given
that the form is meant to cover ibogaine and MDMA if they enter the program, serotonin syndrome
being unreportable is a real hole.

Also missing, more minor: obsessive thought patterns, sleep dysregulation, false memory and
confabulation, social and legal repercussions such as arrest, spiritual bypassing, belief system
rigidity, and feelings of spiritual failure. Tactile perceptual distortion and psychedelic apathy
were on this list until 11 Sept 2026 and are now both covered, the first because the reviewers
asked for a tactile item, the second because checking their question about "withdrawn"
against the sources turned it up as the concept the literature actually supports.

Few risk factors. The Risk Factors Typology is about half the source document, covering
pharmacological, individual, and contextual risk. Screens 1 and 2 now capture the substance, anything
taken alongside it, the setting, and the date, which closes the part of this gap that the group
asked about directly: the form can now tell you whether a report involves ibogaine. It still
captures no route and none of the individual risk factors, which is the larger half of that
typology. The amount and the number of doses have been asked since 29 Oct 2026.

### One thing to fix in the typology itself

The Harm Domain Definitions section defines only six categories and omits cognitive, even though
the Harms section that follows numbers cognitive as category four and lists harms under it. The
tool's description of the cognitive category ("thinking, memory, and attention") was therefore
written by us, because there was nothing to copy. Worth patching in the source document.

## Already addressed since June 17

Free text is in. Every harm category, in both the during and after sections, now has an "other,
please describe" box. Nothing is unreportable for lack of a checkbox. Common write-ins should
still be promoted into the checklist over time, starting with headache and migraine from DORA's
Form 12.

Timing is now explicit. The old form asked "when did it start?" and then never used the answer in
any rule. Splitting the checklist into during-session and after-session does that job properly,
and it feeds the classification. A start time per reaction came back on 29 Oct 2026 because DORA's
rule asks for it, but it is recorded for the agencies and still feeds no rule.

Reactions are described one at a time. Intensity, duration, functioning, and whether medical or
psychiatric attention was needed are all asked per reaction rather than once for the whole event.
The one-time outcomes (ER, hospitalization, life-threatening) stay at the event level, and each
can be attributed to any number of the reactions that caused it.

Nothing tells anyone not to report. CDPHE was clear that it wants everything reportable, so the
tier no longer carries reporting advice at all. It carries review guidance instead: how closely and
how quickly a reviewer should look. A routine event is now described as "collected and logged like
every other report," and the old line about it being "not separately reportable" is gone. The
reporter's final screen says the opposite of what it used to, which is that the report is worth
filing however minor it seems.

The classification is internal. The reporter now finishes on a confirmation screen listing what
they reported, and never sees a tier. The preliminary classification sits behind a reviewer view,
so it can't steer what someone chooses to tell you. In the demo that's a button. In a real
deployment it would be an authenticated reviewer screen, and CDPHE's developers should build it
that way rather than as a toggle.

Safety guidance is separate from classification, and the reporter does still get it. If a safety
outcome was reported, or anything is unresolved or ongoing, the final screen tells them that
reporting is not medical help, to contact a provider if symptoms persist, and to call 911 or 988 in
an emergency. That is care advice, not a tier, so withholding the classification doesn't withhold
it. It also partly covers what the reviewers asked for, though not fully (see below).

## Open questions for CDPHE

These came out of the June 17 discussion and are still unresolved. They're listed here so they
don't get lost.

The emergency guidance still doesn't interrupt. The reviewers' ask was that selecting something like a
cardiovascular event would stop the survey then and there and tell the person to call 911. What
exists now is safety guidance on the final screen, which only appears once someone has finished
the form. Someone in real distress shouldn't have to complete a questionnaire to be told to seek
care. Interrupting at the moment a serious sign is checked is a deliberate design decision (it
interrupts people who are filling the form in days later, about an event that has passed), so the
group should decide whether the trigger is checking the sign, or checking it under "during the
session," or something else.

Who sees the reviewer view. The classification is now internal, but in the demo it sits behind a
button anyone can press. Gating it properly is CDPHE's build, not something the demo can settle.

Form length is now a real risk. Splitting the checklist by timing doubles the number of checkboxes
on screen one, and a reporter who selects eight reactions then answers four questions about each
of them on screen two. The warning about "the world's longest form" applies directly. If
that proves too heavy in testing, the obvious lever is to collapse the per-reaction cards for
anything the reporter marks as mild and resolved.

The sign list is a subset, not the typology. It was curated to keep the demo usable. Before this
goes anywhere near production, the list needs a pass against the full typology and against the
existing agency forms, so nothing reportable today becomes unreportable.

No reporter type for a government agency. DOR's form lets someone report "on behalf of another
government agency". This form leaves it out, because in the one-form model CDPHE holds the data
and the other agencies receive reports rather than file them. Someone at, say, a local health
department can choose "reporting for someone else". What is lost is knowing that a report came
second-hand through an agency, which an epidemiologist may want. For the group to decide.

Facilitators may arrive from another form. The facilitator pathway was described on 28
Oct 2026: the facilitator data collection form under DORA's Rule 6.22 already asks
whether there was an adverse event, and would send the facilitator on to these questions. That
form already records the session date and times, the product's unique identifier, and the amount
taken. A live build could carry those over rather than asking again. This demo still asks them,
because the 6.22 data is de-identified and has to show on its own that DORA's requirements are met.

Nothing here is validated. Every threshold in this document is a first draft that PSI picked to
have something concrete to react to. The degree-and-duration cutoffs, the nine signs flagged as
needing medical judgment, how the form reads the state's definition of serious, and the three tiers all need
CDPHE sign-off before they mean anything.

Birth defects. The state's definition of serious includes a congenital anomaly or birth defect.
The form doesn't ask, because asking about pregnancy is sensitive. For the group to decide whether
and how to ask.

## Where the logic lives in the code

For the developer handoff.

`lib/typology.ts` holds the content. The seven harm categories and their signs, which signs are
flagged `medicalReview`, the two timings, and the option lists for intensity, duration, the
per-reaction flags, and the event-level flags. Editing the typology means editing this file and
nothing else.

`lib/classification.ts` holds the rules. `classifyReaction` handles one reaction and maps
one-to-one onto the pseudocode above. `classify` rolls the reactions up into an event.

`lib/reporter.ts` holds who is reporting, their deadlines, and the "they" voice. `lib/routing.ts`
works out which agencies a report goes to and which of their required fields it carries.

`components/Wizard.tsx` is the five-screen form, including which questions are required.
`components/Result.tsx` renders the confirmation, and behind the reviewer button the tier, the
reasons that fired, where the report goes, and the copyable text summary.
