# Acadear branding update
## Certificate corrections and sharing
- [ ] Enforce one certificate per learner per quiz and retain existing certificate links.
- [ ] Add name/ID verification with recipient names and download actions; show View certificate after quiz completion.
- [ ] Fix certificate wording, QR placement/direct link, and nonblank PDF/image exports; add sharing.
- [ ] Configure per-user LinkedIn posting, or clearly report any setup blocker.
- [ ] Verify quiz replay, certificate search and exported files on phone and desktop.
## Returning-user login
- [x] Use saved profile completion instead of stale signup markers; new students finish details once and returning students open Home.
- [x] Run regression tests — 35 tests passed; login and signed-out setup checked without runtime errors; build OK.
- [ ] Verify returning-login and first-time completion with a real signed-in session — blocked: requesting user's session cannot be minted; user must sign in in preview. Destination rules are covered by six regression tests.
## Home after onboarding and team invitations
- [x] Send first-time profile completion to home — destination test passed.
- [x] Add real leader-to-student invitations with recipient accept/decline and an Open to collaborate switch.
- [ ] Verify signed-in invitation send/accept and profile save end-to-end — blocked: preview session minting denied; requesting user must sign in in preview. Fourteen focused tests and twenty-two routing tests passed; public profile and phone layout checked.
## Exact certificate artwork and opening sequence
- [x] Use the supplied seal artwork without redrawing it and verify the certificate and PDF — downloaded and visually checked.
- [x] Show the animation from the first app frame without flashing page content; verify cold and repeat opens — initial HTML and reload checked; phone-controlled native screen cannot be removed.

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
- [x] Verify signed-in feature actions — previously verified across nine pages with the learner session and network-failure team checks.

## Student onboarding and public profiles
- [x] Add validated personal, academic, skills and interest details with private contact storage.
- [x] Add first-signup onboarding and editable profiles while preserving sign-in destinations.
- [x] Show real student profiles in community discovery and individual profile pages.
- [x] Verify saving, public visibility, contact privacy and desktop/mobile layouts — signup to Teams, public readback, owner edits and privacy toggle passed; 31 focused tests passed.
## Gender, email verification, app icon and certificate v2
- [x] Add required private gender field to student profiles.
- [x] Require email verification before sign-in (fake domains rejected).
- [x] Bigger home-screen icons and animated logo splash on app open.
- [x] Certificate redesign matching the supplied reference.
