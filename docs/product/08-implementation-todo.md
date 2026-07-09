# Conscious Life MVP Implementation TODO

Last updated: 2026-06-02

## MCP + Source Checks

- [x] Read `docs/firstToRead.md`.
- [x] Use `docs/product/plan.md` as master reference.
- [x] Verify Stitch MCP connectivity (`list_projects`, `list_screens` both work).
- [x] Confirm visual source of truth: Stitch frames + `stitch-frame-index.md`.

## Priority 1 Vertical Slice

Implement in this order:

1) Onboarding

- [x] Scaffold `/onboarding/welcome` (Welcome Screen)
- [x] Scaffold `/onboarding/path-selection` (Path Selection v2)
- [x] Scaffold `/onboarding/set-intention` (Set Intention)
- [x] Scaffold `/onboarding/your-plan` (Your Plan)
- [x] Build production UI + interactions for Welcome
- [x] Build production UI + interactions for Path Selection v2
- [x] Build production UI + interactions for Set Intention
- [x] Build production UI + interactions for Your Plan

2) Main tabs + dashboard

- [x] Scaffold tab routes: `/today`, `/intentions`, `/metatrack`, `/blocks`, `/journal`
- [x] Scaffold `/today` with flow entry CTA
- [x] Build production UI + interactions for Today Dashboard v2
- [x] Add real tab badges/state from app data

3) Emotional release flow

- [x] Scaffold `/flow/emotional-support`
- [x] Scaffold `/flow/block-created/:blockId`
- [x] Scaffold `/metatrack/session/:blockId`
- [x] Scaffold `/metatrack/result/:sessionId`
- [x] Build production UI + form validation for Emotional Support Flow
- [x] Persist created block and navigate with real `blockId`
- [x] Build production UI + interactions for Block Created
- [x] Build production UI + audio controls for MetaTrack Session
- [x] Build production UI + save action for MetaTrack Result

4) Blocks

- [x] Scaffold `/blocks` tab screen
- [x] Build production UI + list states for Blocks List
- [x] Wire refresh/update after MetaTrack Result save

## Definition of Done for Priority 1

- [x] User can complete: Welcome -> Path Selection -> Set Intention -> Your Plan -> Today
- [x] User can create block in Emotional Support Flow
- [x] User can run MetaTrack session for that block
- [x] User can submit result and see updated Blocks List
- [x] All Priority 1 screens visually match Stitch frames at acceptable fidelity
- [x] Typecheck and lint pass

## Next Up Immediately

- [x] Add durable on-device persistence for native app restarts (currently in-memory + web localStorage).
- [x] Replace Intentions tab scaffold with production UI (Your Intention Map entry point).
- [x] Add consistent `/progress` entry points from Today, Intentions, and MetaTrack tabs.
- [x] Polish Progress Dashboard empty-state and low-data behavior with supportive phrasing.
