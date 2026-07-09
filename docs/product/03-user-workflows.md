# Conscious Life — User Workflows

This document describes the main MVP user workflows and how they connect to Stitch screens.

The app helps users move from automatic emotional reactions to conscious creation through intention, body awareness, emotional block release, MetaTrack audio sessions, segmentation of intentions, and evening reflection.

---

## Core Concept

The app should not feel like a generic library of practices.

It should feel like a guided daily path:

```txt
I feel something
→ I name it
→ I create a block
→ I work with it through MetaTrack
→ I check what changed
→ I see progress
→ I return to my intention
```

---

## Workflow 1 — First Launch

### Step 1: Welcome

Screen:
`Welcome Screen`

Route:
`/onboarding/welcome`

User action:
Tap `Begin`.

Next:
Go to Path Selection.

---

### Step 2: Choose Path

Screen:
`Path Selection v2`

Route:
`/onboarding/path-selection`

User chooses one of three paths:

1. `I know what I want`
2. `I don’t know what I truly want`
3. `I feel bad right now`

---

## Workflow 2 — Path: I Know What I Want

### Step 1: Create Intention

Screen:
`Set Intention`

Route:
`/onboarding/set-intention`

User enters intention.

Example:
`I want to create calm, loving relationships.`

Optional fields:

* Why do you want this?
* How do you want to feel?
* What feels blocked when you think about it?

Data created:
`Intention`

Next:
Generate intention map and daily plan.

---

### Step 2: Intention Map

Screen:
`Your Intention Map`

Route:
`/intentions/:id`

Show:

* intention title
* desired states
* active emotional blocks
* recommended practices
* progress

Next:
Go to Your Plan.

---

### Step 3: Your Plan

Screen:
`Your Plan`

Route:
`/plan`

Generate default method stack:

1. Morning Segmentation
2. Body Check-In
3. MetaTrack Release
4. Evening Workshop

Next:
Go to Today Dashboard.

---

## Workflow 3 — Path: I Don’t Know What I Truly Want

### Step 1: Auto-create default intention

When user selects this path, create:

```txt
I want to know what I truly want
```

Data created:
`Intention`

Do not ask too many questions at this point.

Next:
Go to Your Plan.

---

### Step 2: Your Plan

Screen:
`Your Plan`

Route:
`/plan`

Use title:
`Discover Your Core Intent`

Daily method stack:

1. Morning Segmentation
2. Body Check-In
3. MetaTrack Release
4. Evening Workshop

Weekly focus:
`Notice emotional reactions that appear around choice, clarity, and self-trust.`

Next:
Go to Today Dashboard.

---

## Workflow 4 — Path: I Feel Bad Right Now

### Step 1: Emotional Support Flow

Screen:
`Emotional Support Flow`

Route:
`/flow/emotional-support`

User fills:

* emotion
* what happened
* body location
* intensity

Data created:
Temporary emotional input.

Next:
Create block.

---

### Step 2: Block Created

Screen:
`Block Created`

Route:
`/flow/block-created/:blockId`

Data created:
`Block`

Block example:

```ts
{
  emotion: "Anxiety",
  bodyLocation: "Chest",
  thought: "I’m afraid I won’t figure it out.",
  initialIntensity: 8,
  currentIntensity: 8,
  status: "active"
}
```

User actions:

* Start MetaTrack
* Save for later

Primary next:
MetaTrack Session.

---

### Step 3: MetaTrack Session

Screen:
`MetaTrack Session`

Route:
`/metatrack/session/:blockId`

User selects focus type:

* Emotion
* Body
* Thought
* Image
* Situation
* Person

Instruction:
`Enter the feeling. Connect attention. Let the block dissolve.`

User action:
Tap Play.

Timer:
10 minutes.

Next:
MetaTrack Result.

---

### Step 4: MetaTrack Result

Screen:
`MetaTrack Result`

Route:
`/metatrack/result/:sessionId`

User sets intensity after session.

User chooses result:

* It dissolved
* It softened
* It changed into another emotion
* It is still strong

Data updated:
`Block`
`MetaTrackSession`

Logic:

If result is `It dissolved` or intensity is 0:
Set block status to `released`.

If intensity reduced:
Set block status to `softened`.

If intensity remains high:
Keep block status as `active`.

If another emotion appeared:
Save current result and open Emotional Support Flow again to create next block.

Next:
Today Dashboard or Blocks List.

---

## Workflow 5 — Daily Home Loop

Screen:
`Today Dashboard v2`

Route:
`/tabs/today`

Show:

* current intention
* quick actions
* active block
* today’s plan
* progress summary

Quick actions:

### I feel bad

Open:
`/flow/emotional-support`

### New segment

Open:
`/practice/new-segment`

### Release block

Open:
`/tabs/blocks`

or open the most intense active block directly.

### Workshop

Open:
`/practice/evening-workshop`

---

## Workflow 6 — New Segment

Screen:
`New Segment Intention`

Route:
`/practice/new-segment`

User enters:

* What is beginning now?
* What do you want in this segment?
* Desired state chips

Data created:
`JournalEntry` with type `segment`.

Example:
`I want to feel calm and communicate clearly.`

Next:
Return to Today Dashboard.

---

## Workflow 7 — Evening Workshop

Screen:
`Evening Workshop`

Route:
`/practice/evening-workshop`

User answers:

* What felt good today?
* What did you notice in your body?
* What emotion came up today?
* What do you want to create tomorrow?
* What are you ready to allow?

Data created:
`JournalEntry` with type `workshop`.

Optional:
Update tomorrow’s intention.

Next:
Return to Today Dashboard.

---

## Workflow 8 — Blocks Management

Screen:
`Blocks List`

Route:
`/tabs/blocks`

Tabs:

* Active
* Softened
* Released

User can:

* add block
* continue release
* view history
* mark as released

When user taps an active block:
Open MetaTrack Session.

---

## Workflow 9 — Practices Library

Screen:
`Practices Library v2`

Route:
`/practices`

Categories:

* All
* Intention
* Emotional Release
* Body Awareness
* Allowing
* Workshop

Practice cards:

* MetaTrack Release
* Segmentation of Intentions
* The Workshop
* The Pivot
* Art of Allowing
* Body Check-In
* Gratitude / Sufficiency

For MVP, practices can be static.

Each practice should eventually have:

* explanation
* when to use
* steps
* start button
* journal result

---

## Workflow 10 — Progress

Screen:
`Progress Dashboard`

Route:
`/progress`

Show:

* streak
* average intensity reduction
* releases this week
* frequent emotions
* blocks released
* active intentions

This is Priority 3. Build after the core release flow works.
