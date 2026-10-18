# Acadear branding update
- [x] Import the supplied project while preserving its existing experience.
- [x] Replace the brand name, logo, and favicon.
- [x] Update certificate branding using the supplied reference.
- [x] Verify the home page and certificate preview (22 routing tests passed; both pages rendered without browser errors).

## Personalized certificate writer
- [x] Add course and learner achievement inputs with editable generated text.
- [x] Connect generation to AI Gateway with input validation and visible failures.
- [x] Verify generation with real input and run validation tests.

## Phone installation, navigation, and downloads
- [x] Keep “For You” beside Opportunities without wrapping or crowding the header.
- [x] Add Acadear phone installation with a manifest, mobile prompt, and preview-safe service worker.
- [x] Start Lovable Cloud and verify the database connection without importing previous user data.
- [x] Add branded certificate PDF downloads and verify an actual downloaded file.

## Startup login correction
- [x] Prevent signed-in startup actions from reopening login; four session-action tests pass, and the signed-out return path is browser-verified.
- [ ] Verify the startup action in the learner's live signed-in session — blocked because preview session minting could not match the requesting account; learner must sign in in the preview.

## Student onboarding and public profiles
- [ ] Add validated personal, academic, skills and interest details with private contact storage.
- [ ] Add first-signup onboarding and editable profiles while preserving sign-in destinations.
- [ ] Show real student profiles in community discovery and individual profile pages.
- [ ] Verify saving, public visibility, contact privacy and desktop/mobile layouts.