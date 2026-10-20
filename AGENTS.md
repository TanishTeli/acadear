<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Preserve the imported TanStack routes and shared platform components for branding-only work; this keeps the existing experience intact.
- Store uploaded branding and imported media as CDN asset pointers, except the locally resized favicon; this avoids repository binaries.
- Preserve the imported app's public connection configuration without importing private credentials; branding changes must not migrate user data.
- Certificate AI drafts use a validated server function and a request-scoped Responses SDK provider; drafts remain editable and never issue a genuine certificate.
- Phone installation uses a manifest and a generated worker with one production-only registrar; private pages and API responses are never cached.
- Certificate PDF exports capture the shared certificate only and prepare a Blob before a separate save action, preserving branding and mobile user activation.
- Certificate exports freeze full-size computed geometry before capture; PDF and PNG share one rasterization to avoid container-unit and offscreen blank captures.
- Quiz certificates have a unique canonical learner/quiz record; older duplicate IDs remain verifiable aliases so existing links are not destroyed.
- Certificate QR and sharing URLs use the public app origin, never the editor-preview host, so scans open the public certificate page.
- Certificate seal artwork is an imported CDN image rather than a procedural redraw, preserving the supplied artwork in every preview and PDF.
- Render the launch overlay in the root document shell with preloaded logo images, preventing content flashes before hydration; dismiss it after the images are ready.
- The imported app now uses Lovable Cloud for its existing student records; initialization copies schema only, never former accounts or data.
- Every sign-in-gated button uses the shared AuthAction control and pages wait for the session before showing a login link; signed-in learners must never be sent to login, and demo items must never claim to send real requests.
- UI session state (useAuth) reads the locally stored session and clears only on SIGNED_OUT — a failed network user check must never make a signed-in learner look signed out.
- Student onboarding uses authenticated server functions and an atomic profile/contact save; public profiles project only safe fields and contact details live in an owner-only table to prevent public disclosure.
- Login and onboarding navigation use the signed-in account's persisted profile completion through the shared destination resolver, never signup storage hints; completed setup links redirect away to prevent repeated onboarding.
- Team invitations are distinct from join requests and use authenticated, recipient-controlled RPCs with team-row locks; this preserves consent and serializes capacity checks across both joining paths.
