# Marven

A personal self-reflection app: notice a state, release the block with the MetaTrack audio, choose where attention goes. One user, on an iPhone, from the Home Screen icon. The address is in `scripts/invite.mjs`. It runs on Cloudflare's free plan and must stay at $0: over a limit it stops until the next day, it never bills.

Expo SDK 54 + Expo Router + React Native Web. Read the docs for that version, not the latest: https://docs.expo.dev/versions/v54.0.0/

## How a change reaches the phone

The owner usually works from the Claude app on the phone and cannot run anything locally.

1. Work on a branch, run `pnpm check` and `pnpm build:web`.
2. Open a pull request. `.github/workflows/check.yml` checks and builds it. It does not deploy.
3. When the owner says to ship it, merge into `main`. Cloudflare Workers Builds deploys `main` if the owner has connected the repository (Worker `marven` → Settings → Builds). If not, `pnpm run deploy` from the owner's Mac does it.
4. The installed app notices the new build when it comes to the front and shows "New version is ready. Update".

Then tell the owner, in their language and without jargon, what changed and where to tap to see it.

Commands: `pnpm install`, `pnpm check` (types + tests), `pnpm build:web`, `pnpm preview` (the whole app with a local database, http://localhost:8099). Use Node 22; pnpm fails on Node 20.

Only where `wrangler` is signed in: `pnpm run deploy` (checks, builds, migrates, publishes), `pnpm invite` (a one-time link for a new account), `pnpm invite <login>` (a one-time link for a new password), `pnpm upload-audio`. For the local preview add `--local` to `invite` and `upload-audio`. Never ask the owner for the password; if it is forgotten, make a link.

A change in `migrations/` is applied only by `pnpm run deploy`, so ship it from the Mac. Add a new file, never edit an old one.

## Do not break

- **Audio.** `assets/audio/*.wav` are bit-exact loops of the original recordings. Never compress, trim, normalise or convert them: the owner treats the exact sound as the method itself. `tests/content.test.ts` checks the bytes. The player repeats the same samples without a gap.
- **The audio is private.** It lives in Cloudflare KV and is served only by `/api/audio/*` to someone signed in. Never put it among the site's files; `scripts/build-web.mjs` stops if it finds a recording in `dist/`.
- **Saved data.** State lives on the phone (IndexedDB) and in the account (D1), one record per block, session, note and desire (`state/records.ts`, `state/store.ts`). The phone always works from its own copy and syncs when it can. Any change to `state/model.ts` must still read old data through `normalizeState`; add a test for it. Stored words that the code compares (feelings, body parts, statuses) stay English and are translated only when shown.
- **Library order.** Programs are addressed by position (`money-12`). Append to a list, never reorder or delete.
- **API key.** The owner's Claude key is typed on the phone and stays there (`lib/ai/key.ts`). Never put a key in the repository, a workflow, a log, a backup or the server.
- **Safety.** Keep `needsSupport` + `SupportCard` wherever people type about themselves, and the support rule in `lib/ai/prompts.ts`. No medical promises.

## Product rules

- **Easy first.** Three places (Today, Practice, Me) and one quick-action button. One question per screen, one main button. New things go inside these places; do not add tabs or dashboards.
- **The day is three steps, one per law:** morning — create, day — allow (release), evening — attract. `lib/guide.ts` decides which is open. When it is done, the app says "enough for now". No streaks, no guilt.
- **Release before desire.** An "I want it, but…" always leads to a block and MetaTrack first.
- **Strongest block first**, one thought per block.
- In the interface the audio is only ever called **MetaTrack** (Version 1 · 2025, Version 2 · 2.0).
- The interface is in English and Russian, warm and plain: a guide, not a guru. Write the English text in the code inside `t('…')` or `tn(…)` and add the Russian to `constants/ru.ts`; `tests/i18n.test.ts` fails if one is missing. Russian says "ты", avoids words that depend on gender, and uses the owner's own terms (Разворот, Мастерская, Вторичные выгоды).
- The AI guide answers in the language the person writes in.
- Everything must work without AI and offline. AI only makes it easier.

## Where things are

- `constants/methods.ts` — the three laws and every practice as data; `app/method/[methodId].tsx` renders any of them. A new practice is usually only a new entry here.
- `lib/guide.ts` — the proactive logic. `lib/ai/` — Claude: prompts, schemas, calls. `lib/player/` — audio (`.web.tsx` is the one in use).
- `worker/index.ts` — the server: sign-in, records, recordings. `migrations/` — its database.
- `state/model.ts` — data model and transitions. `components/ui.tsx` — shared building blocks; use them before writing new styles.
- `constants/programs/` — about 1,700 statements by life sphere, translated from the owner's table; `ru.ts` holds the original lines in the same order.
- `docs/product/11-methodology.md` — what the method says and where it lives in the app. `docs/product/12-audit.md` — what is worth doing next.
- `docs/product/01`–`10`, `plan.md` and the 2026-07 plan describe the first version. Where they disagree with this file or the code, they are out of date.
