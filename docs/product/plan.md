# Conscious Life MVP Development Plan

## Product Goal

Build the MVP of Conscious Life, a mobile app that helps users move from automatic emotional reactions to conscious life creation through intention, body awareness, emotional block tracking, MetaTrack audio sessions, segmentation of intentions, and evening reflection.

The app language is English.

Important naming rule:
Use only the name “MetaTrack” in the app UI. Do not use “Macrotrack”, “Macrotrack 2.0”, “Key to Unity”, or “Metatrack 2.0”.

---

## Tech Stack

Use the existing Expo React Native setup.

Recommended stack:

* Expo
* React Native
* TypeScript
* React Navigation or Expo Router
* Zustand or React Context for local MVP state
* AsyncStorage for local persistence in the first version
* Supabase later for auth, database, and cloud sync
* Expo AV or expo-audio for MetaTrack playback
* NativeWind or StyleSheet components for UI styling

For the first demo, local storage is enough. The app should work without backend.

---

## Core Navigation

Use bottom tabs after onboarding:

1. Today
2. Intentions
3. MetaTrack
4. Blocks
5. Journal

Practices Library can be opened from Today or Profile/Menu. It does not need to be a main tab in the MVP.

---

## Main User Flows

### Flow 1: First Launch

Screens:

1. Welcome Screen
2. Path Selection
3. Set First Intention or Emotional Support Flow
4. Your Plan
5. Today Dashboard

Logic:

If user chooses “I know what I want”:

* Open Create Intention screen.
* User writes intention.
* App creates an intention map and daily plan.

If user chooses “I don’t know what I truly want”:

* Automatically create default intention:
  “I want to know what I truly want”
* Generate default plan:
  Morning Segmentation
  Body Check-In
  MetaTrack Release
  Evening Workshop

If user chooses “I feel bad right now”:

* Open Emotional Support Flow immediately.
* User creates first emotional block.
* After MetaTrack result, create default intention:
  “I want to feel calm and safe in my body”
  or let user set one later.

---

## Flow 2: Emotional Support / Block Creation

Screens:

1. Emotional Support Flow
2. Block Created
3. MetaTrack Session
4. MetaTrack Result
5. Blocks List or Today Dashboard

User input:

* emotion
* what happened
* body location
* intensity 1–10
* optional thought
* optional linked intention

When user taps “Create block”, create a Block object.

Then show Block Created screen with:

* emotion
* body location
* intensity
* thought
* status: Active

Primary action:
Start MetaTrack

Secondary action:
Save for later

---

## Flow 3: MetaTrack Session

MetaTrack setup should accept:

* linked block id
* focus type: Emotion, Body, Thought, Image, Situation, Person
* intensity before
* text: what are you working with?

MetaTrack Player:

* dark navy screen
* large circular play button
* 10:00 timer
* instruction:
  “Enter the feeling. Connect attention. Let the block dissolve.”

After the audio ends or user finishes manually:
Open MetaTrack Result screen.

---

## Flow 4: MetaTrack Result

Ask:

“How strong is the emotion now?”

User sets intensity after from 1 to 10.

User selects result:

* It dissolved
* It softened
* It changed into another emotion
* It is still strong

Logic:

If after intensity = 0 or user selects “It dissolved”:

* block.status = Released

If after intensity is lower than before:

* block.status = Softened

If after intensity is still high:

* block.status = Active

If user selects “It changed into another emotion”:

* Save current block result
* Open Emotional Support Flow prefilled with “Create next block”

Save a MetaTrackSession record with:

* blockId
* beforeIntensity
* afterIntensity
* result
* duration
* date

---

## Flow 5: Today Dashboard

Today screen should show:

* Greeting

* Current intention

* Quick actions:

  1. I feel bad
  2. New segment
  3. Release block
  4. Workshop

* Active block card
  Show most intense active block
  Button: Continue Release

* Today’s Plan
  Example:
  Morning Segmentation — 3 min
  MetaTrack Release — 10 min
  Evening Workshop — 15 min

* Progress Summary
  Practices completed
  Blocks released
  Journal entries

Quick action logic:

I feel bad:
Open Emotional Support Flow.

New segment:
Open New Segment screen.

Release block:
Open Blocks screen or latest active block.

Workshop:
Open Evening Workshop screen.

---

## Flow 6: Intention Map

Intention Map screen shows:

* intention title
* desired states
* active emotional blocks
* recommended practices
* progress summary

Example:

Intention:
“I want to know what I truly want”

Desired states:
Clarity, Trust, Ease, Inner freedom

Active emotional blocks:
Fear of choosing wrong
Pressure to know the answer
Resistance in the chest

Recommended practices:
Morning Segmentation
MetaTrack Release
Evening Workshop

Progress:
3 blocks released
2 active blocks
5 journal insights

---

## Flow 7: New Segment Intention

Screen: New Segment

Inputs:

* What is beginning now?
* What do you want in this segment?
* Quick state chips:
  Calm, Open, Focused, Loving, Safe, Inspired, Light

On save:
Create a JournalEntry with type “segment”.
Optionally attach it to today’s plan.

Show confirmation:
“Enter this segment with attention.”

---

## Flow 8: Evening Workshop

Screen: Evening Workshop

Fields:

* What felt good today?
* What did you notice in your body?
* What emotion came up today?
* What do you want to create tomorrow?
* What are you ready to allow?

At the bottom, show “Your Evening Synthesis” with generated or static cards:

* Today’s good things
* Blocks to release
* Tomorrow’s intention

On complete:
Create JournalEntry with type “workshop”.
Update daily progress.
Return to Today Dashboard.

---

## Flow 9: Blocks

Blocks screen tabs:

* Active
* Softened
* Released

Each block card shows:

* emotion
* body location
* thought or situation
* intensity before → current
* status
* linked intention

Actions:

* Add block
* Continue release
* View history
* Mark as released manually

---

## Flow 10: Practices Library

Practices Library categories:

* All
* Intention
* Emotional Release
* Body Awareness
* Allowing
* Workshop

Practice cards:

1. MetaTrack Release
2. Segmentation of Intentions
3. The Workshop
4. The Pivot
5. Art of Allowing
6. Body Check-In
7. Gratitude / Sufficiency

Each practice detail screen should show:

* title
* category
* duration
* short explanation
* when to use
* steps
* start button

For MVP, practices can use static content.

---

## Initial Static Practice Content

Create static practice definitions:

```ts
const practices = [
  {
    id: 'metatrack-release',
    title: 'MetaTrack Release',
    category: 'emotional_release',
    durationMinutes: 10,
    description: 'Work with emotional blocks through sound, attention, and body awareness.'
  },
  {
    id: 'segmentation',
    title: 'Segmentation of Intentions',
    category: 'intention',
    durationMinutes: 3,
    description: 'Choose what you want before entering a new part of the day.'
  },
  {
    id: 'workshop',
    title: 'The Workshop',
    category: 'workshop',
    durationMinutes: 15,
    description: 'Reflect on what shifted today and choose what you want to grow.'
  },
  {
    id: 'pivot',
    title: 'The Pivot',
    category: 'emotional_release',
    durationMinutes: 5,
    description: 'Move from what you do not want to what you truly want.'
  },
  {
    id: 'allowing',
    title: 'Art of Allowing',
    category: 'allowing',
    durationMinutes: 20,
    description: 'Release resistance and allow yourself and others to be.'
  },
  {
    id: 'body-check-in',
    title: 'Body Check-In',
    category: 'body_awareness',
    durationMinutes: 8,
    description: 'Use body sensations as a guide to hidden emotional blocks.'
  },
  {
    id: 'gratitude-sufficiency',
    title: 'Gratitude / Sufficiency',
    category: 'intention',
    durationMinutes: 12,
    description: 'Shift from lack into inner fullness.'
  }
];
```

---

## UI Requirements

Match the Stitch design:

* ivory background
* deep navy text and buttons
* gold accent
* lavender chips
* rounded white cards
* elegant serif headings
* minimal icons
* soft shadows
* calm premium spiritual aesthetic

Avoid:

* bright colors
* childish gamification
* clinical therapy look
* generic meditation app style
* too many paywalls in the MVP

---
* metatrack saved audio folder

---

## Development Order

Step 1:
Set up app navigation and design tokens.

Step 2:
Build reusable UI components:

* ScreenContainer
* Header
* Card
* Button
* Chip
* Slider
* BottomTabs
* PracticeCard
* BlockCard
* IntentionCard

Step 3:
Implement local state store:

* user
* intentions
* blocks
* sessions
* journal entries
* daily plan

Step 4:
Implement onboarding:

* Welcome
* Path Selection
* Create Intention
* Create Initial Plan

Step 5:
Implement Today Dashboard.

Step 6:
Implement Emotional Support Flow and Block creation.

Step 7:
Implement MetaTrack Player and Result screen.

Step 8:
Implement Blocks List and block detail/history.

Step 9:
Implement New Segment and Evening Workshop.

Step 10:
Implement Journal and Intention Map.

Step 11:
Implement Practices Library and static Practice Detail screens.

Step 12:
Polish UI, transitions, empty states, and demo data.
