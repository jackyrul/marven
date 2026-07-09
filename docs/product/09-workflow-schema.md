# Conscious Life — MVP Workflow Schema

This document describes the MVP screen-to-screen workflow for the Conscious Life mobile app.

The goal is to help Cursor understand how the user moves through the product from onboarding to daily practice, emotional release, MetaTrack sessions, blocks, journal, and progress.

---

## 1. High-Level App Flow

```mermaid
flowchart TD
    A[App Start] --> B[Welcome Screen]
    B --> C[Path Selection v2]

    C --> D1[I know what I want]
    C --> D2[I don't know what I truly want]
    C --> D3[I feel bad right now]

    D1 --> E1[Set Intention]
    E1 --> F1[Your Plan]
    F1 --> G[Today Dashboard v2]

    D2 --> E2[Auto-create default intention]
    E2 --> F2[Your Plan]
    F2 --> G

    D3 --> H[Emotional Support Flow]
    H --> I[Block Created]
    I --> J[MetaTrack Session v2]
    J --> K[MetaTrack Result]
    K --> G
```

---

## 2. Onboarding Workflow

```mermaid
flowchart TD
    A[Welcome Screen] --> B[Path Selection v2]

    B --> C1[Path: I know what I want]
    B --> C2[Path: I don't know what I truly want]
    B --> C3[Path: I feel bad right now]

    C1 --> D1[Set Intention]
    D1 --> E1[Create Intention]
    E1 --> F1[Your Plan]
    F1 --> G[Today Dashboard v2]

    C2 --> D2[Create Default Intention]
    D2 --> E2["I want to know what I truly want"]
    E2 --> F2[Your Plan]
    F2 --> G

    C3 --> D3[Emotional Support Flow]
    D3 --> E3[Create First Block]
    E3 --> F3[MetaTrack Session v2]
    F3 --> G3[MetaTrack Result]
    G3 --> G
```

---

## 3. Daily Home Workflow

```mermaid
flowchart TD
    A[Today Dashboard v2] --> B1[I feel bad]
    A --> B2[New Segment]
    A --> B3[Release Block]
    A --> B4[Workshop]
    A --> B5[Current Intention]
    A --> B6[Today's Plan]

    B1 --> C1[Emotional Support Flow]
    C1 --> D1[Block Created]
    D1 --> E1[MetaTrack Session v2]
    E1 --> F1[MetaTrack Result]
    F1 --> A

    B2 --> C2[New Segment Intention]
    C2 --> A

    B3 --> C3[Blocks List]
    C3 --> D3[Select Active Block]
    D3 --> E3[MetaTrack Session v2]
    E3 --> F3[MetaTrack Result]
    F3 --> C3

    B4 --> C4[Evening Workshop]
    C4 --> A

    B5 --> C5[Your Intention Map]
    C5 --> A

    B6 --> C6[Your Plan]
    C6 --> A
```

---

## 4. Emotional Release Workflow

This is the core MVP loop.

```mermaid
flowchart TD
    A[User feels emotional discomfort] --> B[Emotional Support Flow]

    B --> C[Select Emotion]
    C --> D[Describe What Happened]
    D --> E[Select Body Location]
    E --> F[Set Intensity 1-10]
    F --> G[Create Block]

    G --> H[Block Created]
    H --> I[Start MetaTrack]

    I --> J[MetaTrack Session v2]
    J --> K[MetaTrack Result]

    K --> L[Set After Intensity]
    L --> M{What changed?}

    M --> N1[It dissolved]
    M --> N2[It softened]
    M --> N3[It changed into another emotion]
    M --> N4[It is still strong]

    N1 --> O1[Set Block Status: Released]
    N2 --> O2[Set Block Status: Softened]
    N3 --> O3[Create Next Block]
    N4 --> O4[Keep Block Status: Active]

    O1 --> P[Blocks List / Today Dashboard]
    O2 --> P
    O3 --> B
    O4 --> P
```

---

## 5. Block Status Logic

```mermaid
flowchart TD
    A[MetaTrack Result] --> B[Compare Before and After Intensity]

    B --> C{After intensity}

    C --> D1[0 or user selected It dissolved]
    C --> D2[Lower than before]
    C --> D3[Same or still high]
    C --> D4[Changed into another emotion]

    D1 --> E1[Status: Released]
    D2 --> E2[Status: Softened]
    D3 --> E3[Status: Active]
    D4 --> E4[Create new related block]
```

---

## 6. Intention Workflow

```mermaid
flowchart TD
    A[Set Intention] --> B[User writes intention]
    B --> C[Create Intention Object]
    C --> D[Your Plan]
    D --> E[Today Dashboard v2]
    E --> F[Your Intention Map]

    F --> G[Desired States]
    F --> H[Active Emotional Blocks]
    F --> I[Recommended Practices]
    F --> J[Journey Progress]

    H --> K[Select Block]
    K --> L[MetaTrack Session v2]
    L --> M[MetaTrack Result]
    M --> F
```

---

## 7. “I Don’t Know What I Want” Workflow

```mermaid
flowchart TD
    A[Path Selection v2] --> B[I don't know what I truly want]
    B --> C[Auto-create intention]
    C --> D["I want to know what I truly want"]
    D --> E[Your Plan]
    E --> F[Today Dashboard v2]

    F --> G[Morning Segmentation]
    F --> H[Body Check-In]
    F --> I[MetaTrack Release]
    F --> J[Evening Workshop]

    G --> K[Journal Entry]
    H --> K
    I --> L[Block Progress]
    J --> K
```

---

## 8. New Segment Workflow

```mermaid
flowchart TD
    A[Today Dashboard v2] --> B[New Segment]
    B --> C[New Segment Intention]

    C --> D[What is beginning now?]
    D --> E[What do you want in this segment?]
    E --> F[Select Desired State Chips]
    F --> G[Set Segment Intention]

    G --> H[Create Journal Entry]
    H --> I[Back to Today Dashboard v2]
```

---

## 9. Evening Workshop Workflow

```mermaid
flowchart TD
    A[Today Dashboard v2] --> B[Workshop]
    B --> C[Evening Workshop]

    C --> D[What felt good today?]
    D --> E[What did you notice in your body?]
    E --> F[What emotion came up today?]
    F --> G[What do you want to create tomorrow?]
    G --> H[What are you ready to allow?]

    H --> I[Evening Synthesis]
    I --> J[Today's Good Things]
    I --> K[Blocks to Release]
    I --> L[Tomorrow's Intention]

    L --> M[Complete Workshop]
    M --> N[Create Journal Entry]
    N --> O[Back to Today Dashboard v2]
```

---

## 10. Practices Library Workflow

```mermaid
flowchart TD
    A[Practices Library v2] --> B[Select Category]

    B --> C1[Intention]
    B --> C2[Emotional Release]
    B --> C3[Body Awareness]
    B --> C4[Allowing]
    B --> C5[Workshop]

    C1 --> D1[Segmentation of Intentions]
    C1 --> D2[Gratitude / Sufficiency]

    C2 --> D3[MetaTrack Release]
    C2 --> D4[The Pivot]

    C3 --> D5[Body Check-In]

    C4 --> D6[Art of Allowing]

    C5 --> D7[The Workshop]

    D1 --> E[Practice Detail]
    D2 --> E
    D3 --> E
    D4 --> E
    D5 --> E
    D6 --> E
    D7 --> E
```

---

## 11. Main Navigation Structure

```mermaid
flowchart TD
    A[Main App] --> B[Today]
    A --> C[Intentions]
    A --> D[MetaTrack]
    A --> E[Blocks]
    A --> F[Journal]

    B --> B1[Today Dashboard v2]
    C --> C1[Your Intention Map]
    D --> D1[MetaTrack Session v2]
    E --> E1[Blocks List]
    F --> F1[Journal]

    B1 --> G1[New Segment Intention]
    B1 --> G2[Evening Workshop]
    B1 --> G3[Your Plan]
    B1 --> G4[Emotional Support Flow]
```

---

## 12. Core MVP Loop

This is the most important product loop.

```mermaid
flowchart LR
    A[Notice emotion] --> B[Name it]
    B --> C[Create block]
    C --> D[Run MetaTrack]
    D --> E[Check result]
    E --> F[Update block status]
    F --> G[Return to intention]
    G --> H[Continue daily plan]
```

---

## 13. Priority 1 Build Flow

Cursor should implement this vertical slice first.

```mermaid
flowchart TD
    A[Welcome Screen] --> B[Path Selection v2]
    B --> C[Today Dashboard v2]
    C --> D[Emotional Support Flow]
    D --> E[Block Created]
    E --> F[MetaTrack Session v2]
    F --> G[MetaTrack Result]
    G --> H[Blocks List]
    H --> C
```

---

## 14. Screen Priority

### Priority 1 — Core MVP

1. Welcome Screen
2. Path Selection v2
3. Set Intention
4. Today Dashboard v2
5. Emotional Support Flow
6. Block Created
7. MetaTrack Session v2
8. MetaTrack Result
9. Blocks List

### Priority 2 — Daily Practice Layer

1. Your Plan
2. Your Intention Map
3. New Segment Intention
4. Evening Workshop
5. Journal
6. Practices Library v2

### Priority 3 — Retention / Analytics

1. Progress Dashboard
2. Practice Detail
3. Profile
4. Settings

---

## 15. Important Implementation Notes

Use Stitch MCP as the visual source of truth.

Use v2 screens as primary implementation references.

Use v1 screens only as design reference or fallback.

Do not implement old screens as main screens:

* Choose Your Path v1
* Today Dashboard v1
* Practices Library v1
* MetaTrack Session v1

Use only the name **MetaTrack** in the app UI.

Do not use:

* Macrotrack
* Macrotrack 2.0
* Key to Unity
* Metatrack 2.0

The app should feel like a guided daily path, not like a generic practice library.
