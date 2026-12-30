# Audit, December 2026

## Fixed in the web release

- Several blocks created at once got the same id (Secondary Gains), so releasing one released all. Old data is repaired on load.
- "Repeat MetaTrack" opened an unknown block and lost the result; "Create next block" threw away an unsaved result.
- The app showed invented blocks and journal entries as if they were the person's own.
- Evening Release put weaker blocks first; the method says strongest first.
- Practices were read-only descriptions. All of them are now guided, one question per screen.
- The daily plan was never saved or completed. It is replaced by the three steps of the day.
- Seventeen things to tap on the first screen. Now one main action.
- 1,700 statements in endless lists. Now one card at a time, with the place remembered.
- Icons were missing on the web; the app icon was the Expo template.
- Saving errors were silent; there was no backup.

## Worth doing next, in this order

1. **Reminders.** The method insists on them. iOS web push works for an installed app; it needs a small sender (GitHub Actions cron, like speech-app, or a Cloudflare Worker) and a place to keep the subscription.
2. **Sync or automatic backup.** Data lives on one phone. A private Gist is the smallest step.
3. **Remaining Gene Keys** once the owner sends the documents, plus choosing one's own keys.
4. **Weekly review** by the guide: what repeated, what softened, one suggestion.
5. **Read the translations.** About 1,700 lines were translated from Russian in one pass; a Russian version of the library is worth considering.
6. **Expo SDK upgrade.** SDK 54 is behind; the expo-router patch in `patches/` has to be checked again when upgrading.
