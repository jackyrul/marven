# Conscious Life — Design Adjustments for Cursor

This document describes small design changes to apply during development based on the existing Stitch screens.

Important: do not redesign the app from scratch. Use the current Stitch design as the visual source of truth. These are only small UX/UI corrections before implementation.

---

## 1. Path Selection v2 — Remove Bottom Tab Bar

### Current issue

The `Path Selection v2` screen currently shows the bottom tab navigation.

### Required change

Remove the bottom tab bar from this screen.

### Reason

This is still an onboarding screen. The user has not entered the main app yet, so bottom navigation is confusing at this stage.

### Implementation note

`Path Selection v2` should be part of the onboarding stack, not the main tab navigator.

Use:

```txt
Welcome Screen
→ Path Selection v2
→ Set Intention / Emotional Support Flow / Your Plan
→ Today Dashboard v2
```

Do not show tabs until the user reaches `Today Dashboard v2`.

---

## 2. Today Dashboard v2 — Add Fourth Quick Action

### Current quick actions

The screen currently has three quick actions:

1. I feel bad
2. New segment
3. Release block

### Required change

Add a fourth quick action:

4. Workshop

### Reason

The Evening Workshop is one of the key daily practices in the MVP. It should be quickly accessible from the Today screen.

### Final quick actions

```txt
I feel bad
New segment
Release block
Workshop
```

### Suggested behavior

- `I feel bad` → opens `Emotional Support Flow`
- `New segment` → opens `New Segment Intention`
- `Release block` → opens `Blocks List` or the most intense active block
- `Workshop` → opens `Evening Workshop`

### Visual note

Keep the same card style as the existing quick actions. Use a calm icon, possibly moon/sparkle/journal, consistent with the existing visual language.

---

## 3. Blocks List — Rename “All Active”

### Current issue

The first tab is named:

```txt
All Active
```

This sounds slightly unnatural.

### Required change

Rename the block status tabs to:

```txt
Active
Softened
Released
```

### Reason

The three labels should represent clear block states.

### Status logic

- `Active` — block still has strong emotional charge
- `Softened` — intensity went down after MetaTrack but did not fully dissolve
- `Released` — intensity reached 0 or user marked it as dissolved

---

## 4. Progress Dashboard — Replace “-40% Avg Intensity”

### Current issue

The label:

```txt
-40% Avg Intensity
```

feels too financial / analytics-heavy and slightly harsh.

### Required change

Use softer wording.

Preferred option:

```txt
Average intensity reduced by 40%
```

Alternative shorter option:

```txt
Emotional intensity down 40%
```

### Reason

The Progress screen should feel supportive and reflective, not like a finance dashboard.

### Visual note

Keep the number if useful, but soften the label and surrounding copy.

---

## 5. Practices Library v2 — Reduce Premium Labels for MVP

### Current issue

Too many practice cards are marked as `Premium`.

### Required change

For the MVP/demo, avoid over-emphasizing monetization.

### Recommended setup

Keep most practices available. Use `Premium` only on 1–2 cards maximum.

Suggested MVP access:

```txt
Free:
- MetaTrack Release
- Segmentation of Intentions
- The Pivot
- Body Check-In
- Gratitude / Sufficiency

Premium or Future:
- The Workshop
- Art of Allowing
```

### Reason

The first demo should show product value, not paywall pressure.

### Implementation note

Premium states can exist in the data model, but UI should not feel monetization-first.

---

## 6. General Rule

Do not change the overall Stitch style.

Keep:

- warm ivory background
- deep navy primary color
- muted lavender chips
- gold accent
- elegant serif headings
- rounded cards
- soft shadows
- calm premium spiritual aesthetic

Avoid:

- bright wellness colors
- clinical therapy UI
- childish gamification
- heavy paywall design
- generic meditation app look

---

## 7. Source of Truth

Use Stitch MCP as the visual source of truth.

Use v2 screens as primary implementation references.

Use v1 screens only as reference/fallback.

### Primary screens

```txt
Path Selection v2
Today Dashboard v2
Your Plan
Your Intention Map
Emotional Support Flow
Block Created
MetaTrack Session v2
MetaTrack Result
Blocks List
New Segment Intention
Evening Workshop
Practices Library v2
Progress Dashboard
```

### Reference-only screens

```txt
Today Dashboard v1
Choose Your Path v1
Observation Practice v1
MetaTrack Session v1
Practices Library v1
```

---

## 8. Main Implementation Reminder

The app should feel like a guided daily path, not a generic library of practices.

Core product loop:

```txt
Notice emotion
→ Name it
→ Create block
→ Run MetaTrack
→ Check result
→ Update block status
→ Return to intention
→ Continue daily plan
```
