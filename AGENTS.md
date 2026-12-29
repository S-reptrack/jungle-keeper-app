# AGENTS.md

## Rules

- Administrative edge actions use the shared JWT-and-database-role guard before any privileged read or paid service call, so client-side roles never authorize them.
- Billing return destinations use the shared exact-origin allowlist with the canonical site as fallback, so caller headers cannot redirect users to untrusted sites.
- Escape all stored free-text values before writing printable HTML, so exports cannot execute animal or health-record content.
- Retired auth-email and referral endpoints return 410 without side effects; historical referral tables remain inaccessible to application users.
- Edge diagnostics log operation names only, never user emails or payment-session URLs, to avoid persisting personal data in logs.

- Reptile photo storage paths start with the authenticated owner's ID; photo history uses `reptilePhotoPath` to comply with private storage policies.

- Prices and payment price identifiers live in one file only, `src/lib/pricing.ts`; every screen imports them from there (they were duplicated before and drifted apart).
- Calls to action that offer the paid plan point to the dedicated Premium page `/upgrade`, not to the settings tab (one clear place to compare plans and manage a subscription).
- Legal and payment disclosures shown on the Premium page must stay visible next to the purchase buttons (app-store rules require them before a purchase).
- Reproduction photos are one record per pair (`reproduction_photos`, matched through `src/lib/reproductionPhotos.ts`), never copied per animal, so both partners' albums always show the same pictures; a stored file is removed only when no record references it.
- Every photo sent to the `reptile-images` bucket goes through `prepareImageForUpload` (`src/lib/prepareImage.ts`) first, because phone originals exceed the bucket's size limit and the upload is then refused.
- App Store review requests use the official native InAppReview sheet only on the signed-in iOS home screen after one calendar month since signup and the earliest recorded animal; claim one attempt per account in device storage before calling Apple, so no rating gating, repeated prompts, or browser/native confusion occurs.
- The home "Aujourd'hui" panel and the multi-meal screen read one source, `useDailyTasks` with the rules in `src/lib/dailyTasks.ts`, so both always list the same animals as due.
- Texts for the today panel, multi-meal entry and terrariums live in `src/lib/dailyI18n.ts` (9 languages), following the `breederI18n.ts` pattern rather than the locale JSON files.
- Every new table holding user data is added to the `delete-account` table list and to `SHEETS` in `src/lib/exportExcel.ts`, so account deletion and the data download stay complete.
- Keep the document viewport-bound, allow grid children to shrink, and contain wide tables in local scroll wrappers; navigation and page controls must fit without horizontal document scrolling.
- Use `overflow-x: hidden` on the document and app root rather than `clip`, so horizontal offsets are clamped in iOS WebViews as well as desktop browsers.
- Screen text is never a bare French literal: use a `t()` key present in all 9 locale JSON files, or `tx("phrase française")` from `src/lib/uiText.ts` with its translations in `src/i18n/ui/<lang>.json`; `src/lib/uiText.test.ts` fails when a language misses an entry (untranslated screens were the cause of mixed-language pages).
- French texts kept in module-level tables or form schemas are wrapped in `txKey("…")` and passed through `tx(value)` where they are displayed or exported (form errors go through `FormMessage`), because `tx()` at load time would freeze the language.
- Dates shown to users take `uiLocale()` / `dateFnsLocale()` instead of a fixed `fr` locale, so they follow the chosen language.
- The start language is the user's saved choice, else the device language, else French (`src/i18n/initialLanguage.ts`); never guess it from the network location, which showed the wrong language to French users abroad.
- The iOS lock screen must always offer a way out: an unreadable keychain falls back to the legacy flag instead of locking, system prompts caused by Face ID itself are ignored, and after a failed attempt the user can sign out to remove the lock (a build once left every user stuck on it).
- The first-launch language screen is `FirstLaunchLanguageGate`, shown only in the installed app while no language was picked (`shouldAskLanguage`); every user-driven language change goes through `setUserLanguage` so the screen never returns.
- Photo files may be read when a row of the signed-in user references their exact path (storage policies in `0009_legacy_photo_access.sql`), because early history photos sit under the animal's ID rather than the owner's; new uploads still use `reptilePhotoPath`.
- Calendar days (meal, shed, birth dates…) are read with `parseDay` and written with `todayISO`/`toDayISO` from `src/lib/localDate.ts`, never `new Date("YYYY-MM-DD")` or `toISOString().split("T")[0]`, which shift the day by one outside the UTC time zone.
- Technical timestamps that drive tester inactivity (`created_at` on feedings, weight and health records, `updated_at` on new reptiles) are set by database triggers, never by the client, so activity cannot be faked.
- Android waiting-list signups are written only by the `android-signup` (validation, storage, owner notification) and `android-confirmation` edge functions; the e-mailed link's secret is stored only as a hash and confirms on a button press, so mail scanners confirm nothing; browsers get no insert right on `android_signups`, the form is hidden inside the installed apps (Apple refuses mentions of other platforms), and `delete-account` removes the entry by e-mail.
