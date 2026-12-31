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

## Fixed in the move to Cloudflare

- Anyone could open the site and download the recordings. Now there is a login, and the recordings come only from private storage after signing in.
- Notes lived on one phone. Now they are kept in the account and on the phone, and open offline.
- Explanations looked like input fields.
- The app speaks Russian and English, and the library uses the owner's original Russian lines.

## Worth doing next, in this order

1. **Reminders.** The method insists on them. iOS web push works for an installed app; the sender can be a cron trigger of the same Worker, with the subscription in D1.
2. **Remaining Gene Keys** once the owner sends the documents, plus choosing one's own keys.
3. **Weekly review** by the guide: what repeated, what softened, one suggestion.
4. **Read the translations.** The English library was translated from Russian in one pass, and the Russian interface was written in one pass. The owner should correct what sounds wrong.
5. **Expo SDK upgrade.** SDK 54 is behind; the expo-router patch in `patches/` has to be checked again when upgrading.
