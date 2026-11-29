# Flowchart notes – waiting for the owner's "deploy"

The owner gives flowchart information in small parts. Each part is noted here and **not** built or pushed to `dev`
until the owner says to deploy; then all notes are applied together in one dev push (and logged as DISC rows).
This file is kept on the session branch only (pushing to `dev` would publish the site).

## N-01 · 29-11-2026 · LOS → LMS client creation (PAN details)
- 04) PAN details: the customer enters Name as per PAN, DOB and PAN. If PAN is verified → 05) MF Central consent page.
- At this point the LOS **does not push** anything to the LMS – it only **keeps** the three details.
- The customer goes to MF Central; after MF Central succeeds the customer reaches **12) Curated Offers**.
- Then, from the PAN details (PAN + DOB + Name), the system **creates the Client ID** in the LMS.
  Format as in the owner's screenshot: first letter of the first name + 9 digits (e.g. a name starting with “A” → A000000062).
- In the LMS, clicking the Client ID shows **only these basic details for now**: Client ID, Name, DOB, PAN.
  The rest of the client details will be added later (owner will say when / which).
- Prototype check: already built this way (lamf.js `pushClientToLms()` on 12 / 12.2; LMS PRD INT-L03). Nothing to change there.
- Flowchart change to make on deploy:
  - 04 / “PAN verified?” Yes → note “details kept in LOS – not sent to the LMS yet”.
  - At 12) Curated Offers → a step “Client ID created in the LMS (Name, DOB, PAN)”, shown clearly as a push to the LMS
    (LOS flowchart and full LAMF journey; LMS flowchart: client created from LOS → client page shows the 3 details).
