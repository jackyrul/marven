# Conscious Life — Stitch Screen Map

This document maps all Stitch design frames to the MVP app workflows and development routes.

The app language is English.

Important naming rule:
Use only the name **MetaTrack** in the UI. Do not use Macrotrack, Macrotrack 2.0, Key to Unity, or Metatrack 2.0.

---

## Design System Frames

| Stitch Frame        | App Usage     | Notes                                                                                                         |
| ------------------- | ------------- | ------------------------------------------------------------------------------------------------------------- |
| Ethereal Modernism  | Design tokens | Use this as the base style guide for colors, typography, buttons, chips, inputs, cards, shadows, and spacing. |
| Conscious Life Logo | Branding      | Use as app logo / symbolic mark.                                                                              |
| Welcome Screen      | Onboarding    | First screen after app launch.                                                                                |

---

## Onboarding Screens

| Stitch Frame      | App Route                          | Purpose                                                   | MVP Priority |
| ----------------- | ---------------------------------- | --------------------------------------------------------- | ------------ |
| Welcome Screen    | `/onboarding/welcome`              | Introduces the app concept: create your life consciously. | P1           |
| Path Selection v2 | `/onboarding/path-selection`       | User chooses one of 3 starting paths.                     | P1           |
| Set Intention     | `/onboarding/set-intention`        | User creates their first intention.                       | P1           |
| Your Plan         | `/onboarding/your-plan` or `/plan` | Shows generated daily methodology plan.                   | P1           |

---

## Main App Screens

| Stitch Frame         | App Route         | Purpose                                                                                         | MVP Priority |
| -------------------- | ----------------- | ----------------------------------------------------------------------------------------------- | ------------ |
| Today Dashboard v2   | `/tabs/today`     | Main daily hub with intention, quick actions, active block, today’s plan, and progress summary. | P1           |
| Your Intention Map   | `/intentions/:id` | Shows intention, desired states, active blocks, recommended practices, and progress.            | P2           |
| Blocks List          | `/tabs/blocks`    | Shows active, softened, and released blocks.                                                    | P1           |
| Journal              | `/tabs/journal`   | Shows recent emotional releases, intentions, practice notes, and insights.                      | P2           |
| Practices Library v2 | `/practices`      | Shows all available practices grouped by methodology.                                           | P2           |
| Progress Dashboard   | `/progress`       | Shows analytics and emotional progress.                                                         | P3           |

---

## Emotional Release Flow Screens

| Stitch Frame           | App Route                      | Purpose                                                                                     | MVP Priority |
| ---------------------- | ------------------------------ | ------------------------------------------------------------------------------------------- | ------------ |
| Emotional Support Flow | `/flow/emotional-support`      | User names the emotion, describes what happened, selects body location, and sets intensity. | P1           |
| Block Created          | `/flow/block-created/:blockId` | Confirms the block was created and recommends starting MetaTrack.                           | P1           |
| MetaTrack Session      | `/metatrack/session/:blockId`  | Main MetaTrack audio player and focus screen.                                               | P1           |
| MetaTrack Result       | `/metatrack/result/:sessionId` | User checks intensity after session and saves progress.                                     | P1           |

---

## Intention & Daily Practice Screens

| Stitch Frame          | App Route                    | Purpose                                                             | MVP Priority |
| --------------------- | ---------------------------- | ------------------------------------------------------------------- | ------------ |
| New Segment Intention | `/practice/new-segment`      | User sets intention before entering a new segment of the day.       | P2           |
| Evening Workshop      | `/practice/evening-workshop` | Evening reflection practice for integration and next-day intention. | P2           |
| Observation Practice  | `/practice/observation`      | Practice detail reference for observation-based practices.          | P3           |
| Practices Library old | Reference only               | Can be used as inspiration but v2 is preferred.                     | Reference    |
| Today Dashboard old   | Reference only               | Can be used as inspiration but Today Dashboard v2 is preferred.     | Reference    |
| Choose Your Path old  | Reference only               | Replace with Path Selection v2.                                     | Reference    |

---

## Bottom Tab Navigation

Use the following bottom tabs for MVP:

1. Today
2. Intentions
3. MetaTrack
4. Blocks
5. Journal

Practices Library can be accessed from Today, Plan, or Profile/Menu. It should not be a main MVP tab unless needed later.

---

## Recommended Route Structure

```txt
/onboarding/welcome
/onboarding/path-selection
/onboarding/set-intention
/onboarding/your-plan

/tabs/today
/tabs/intentions
/tabs/metatrack
/tabs/blocks
/tabs/journal

/intentions/:id
/plan
/practices
/practices/:practiceId
/progress

/flow/emotional-support
/flow/block-created/:blockId
/metatrack/session/:blockId
/metatrack/result/:sessionId

/practice/new-segment
/practice/evening-workshop
/practice/observation
```

---

## MVP Screen Priority

### Priority 1 — Core Vertical Slice

Build these first:

1. Welcome Screen
2. Path Selection v2
3. Set Intention
4. Your Plan
5. Today Dashboard v2
6. Emotional Support Flow
7. Block Created
8. MetaTrack Session
9. MetaTrack Result
10. Blocks List

This creates the core MVP loop:

```txt
Choose path
→ Create intention or emotional block
→ See daily plan
→ Work with block through MetaTrack
→ Save result
→ Track progress
```

### Priority 2 — Daily Practice Layer

Build next:

1. Your Intention Map
2. New Segment Intention
3. Evening Workshop
4. Journal
5. Practices Library v2

### Priority 3 — Retention & Analytics

Build after core MVP:

1. Progress Dashboard
2. Practice Detail screens
3. Profile
4. Settings
5. Premium states
