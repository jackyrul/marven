# Marven

A personal self-reflection app: notice a state, release the block with the MetaTrack audio, choose where attention goes. One user, on an iPhone, from the Home Screen icon: https://jackyrul.github.io/marven/

Expo SDK 54 + Expo Router + React Native Web. Read the docs for that version, not the latest: https://docs.expo.dev/versions/v54.0.0/

## How a change reaches the phone

The owner usually works from the Claude app on the phone and cannot run anything locally.

1. Work on a branch, run `pnpm check` and `pnpm build:web`.
2. Open a pull request. `.github/workflows/pages.yml` checks and builds it.
3. When the owner says to ship it, merge into `main`. The same workflow deploys in about two minutes.
4. The installed app notices the new build when it comes to the front and shows "New version is ready. Update".

Then tell the owner, in their language and without jargon, what changed and where to tap to see it.

Commands: `pnpm install`, `pnpm check` (types + tests), `pnpm build:web`, `pnpm preview` (serves `dist/` the way GitHub Pages does, http://localhost:8099/marven/). Use Node 22; pnpm fails on Node 20.

## Do not break

- **Audio.** `assets/audio/*.wav` are bit-exact loops of the original recordings. Never compress, trim, normalise or convert them: the owner treats the exact sound as the method itself. `tests/content.test.ts` checks the bytes. The player repeats the same samples without a gap.
- **Saved data.** State lives only in the phone's localStorage. Any change to `state/model.ts` must still read old data through `normalizeState`; add a test for it.
- **Library order.** Programs are addressed by position (`money-12`). Append to a list, never reorder or delete.
- **API key.** The owner's Claude key is typed on the phone and stays there (`lib/ai/key.ts`). Never put a key in the repository, a workflow, a log or a backup. The repository and the site are public.
- **Safety.** Keep `needsSupport` + `SupportCard` wherever people type about themselves, and the support rule in `lib/ai/prompts.ts`. No medical promises.

## Product rules

- **Easy first.** Three places (Today, Practice, Me) and one quick-action button. One question per screen, one main button. New things go inside these places; do not add tabs or dashboards.
- **The day is three steps, one per law:** morning — create, day — allow (release), evening — attract. `lib/guide.ts` decides which is open. When it is done, the app says "enough for now". No streaks, no guilt.
- **Release before desire.** An "I want it, but…" always leads to a block and MetaTrack first.
- **Strongest block first**, one thought per block.
- In the interface the audio is only ever called **MetaTrack** (Version 1 · 2025, Version 2 · 2.0).
- Interface text is English, warm and plain: a guide, not a guru. The AI guide answers in the language the person writes in.
- Everything must work without AI and offline. AI only makes it easier.

## Where things are

- `constants/methods.ts` — the three laws and every practice as data; `app/method/[methodId].tsx` renders any of them. A new practice is usually only a new entry here.
- `lib/guide.ts` — the proactive logic. `lib/ai/` — Claude: prompts, schemas, calls. `lib/player/` — audio (`.web.tsx` is the one in use).
- `state/model.ts` — data model and transitions. `components/ui.tsx` — shared building blocks; use them before writing new styles.
- `constants/programs/` — about 1,700 statements by life sphere, translated from the owner's table.
- `docs/product/11-methodology.md` — what the method says and where it lives in the app. `docs/product/12-audit.md` — what is worth doing next.
- `docs/product/01`–`10`, `plan.md` and the 2026-07 plan describe the first version. Where they disagree with this file or the code, they are out of date.
