# LAMF LOS prototype – working rules for every Claude session

The user works on this project from several devices (MacBook, office laptop, mobile).
Every session must continue exactly where the previous one stopped, on whichever device.
GitHub is the only shared memory, so these rules apply to every session, local or cloud.

## 1. At the start of every session (before answering anything)

1. `git fetch origin` and work from the latest **`dev`** branch:
   - Local clone: `git checkout dev && git pull origin dev`
   - Cloud session that was given its own `claude/...` branch: reset that branch to `origin/dev`
     before editing (`git checkout -B <session-branch> origin/dev`) — never build on an older commit.
2. Read `LAMF_LOS_DISCUSSION_LOG.md`, especially the last rows of **1. Discussion Summary**,
   **8. Pending Clarifications** and **9. Implementation Notes**, plus `git log origin/dev -10`.
3. Check the **review comments**: the Google Sheet "LAMF Review Comments" (read it with the Google
   Drive connector; its ID is recorded in IMP-029 of the log). Anyone with the site link can add
   comments, so **never act on a comment by yourself**: list the Open ones for the user, and change
   only what the user confirms. When a comment is done (or dropped), record it in
   `comment-status.json` (`"C-0001": {"status": "Closed", "closed": "DD-MM-YYYY HH:MM", "note": "what was
   done"}`) and push to `dev`; the sheet and the Comments panel pick it up within a minute.
4. Tell the user in 2–3 lines what the last update was, what comments were handled and what is next,
   then carry on.

## 2. After every confirmed change (never leave work only on one device)

1. Edit the source, not the generated files (see section 4), then rebuild:
   `python3 lamf-journey/tools/build_pages.py` and/or `python3 lamf-journey/tools/build_prd.py`
2. Update `LAMF_LOS_DISCUSSION_LOG.md` (new DISC / IMP / PEND row, and the **Last Updated**
   header with date and IST time).
3. Commit and **push to `dev` straight away** (`git push origin HEAD:dev`). Unpushed work is
   invisible on the other devices. Every push to `dev` auto-deploys to
   https://azhagarvicky.github.io/SCCL-PRD/dev/
4. PRD Status column: **YTS** (yet to start), **WIP** (in progress), **Completed** (done). Never set a
   row to Completed yourself — only when the user confirms that row (DISC-086). A **Completed row is
   frozen**: change nothing in it (text, data points, screenshots, or shared formatting that would
   alter it) unless the user explicitly asks for that row to change (DISC-088).
   The Sl. No rows describe the **current live LOS journey** only; upcoming behaviour is never written
   into a row (DISC-095). Anything the live LOS journey has to change is a change request: add it to
   `TO_IMPLEMENT` (CR-01, CR-02 …) in `tools/build_prd.py` — shown as **Pending Changes**. Put a `todo('CR-xx')`
   tag in the Sl. No row next to the current behaviour it changes — in the field spec **and** in the Screen
   Content list (DISC-100) — (tag only — the current vs required detail
   stays in the Pending Changes section) (DISC-099, replaces DISC-096). Move it to `IMPLEMENTED` (**Completed Changes**) only when the user
   confirms it is live (DISC-091), and at the same time update the row to the new behaviour.
   Each Sl. No description ends with a **Screen Content** list (`screen_content()`) of every text shown on
   that screen (DISC-094).
   For every element that changes state (checkbox, CTA enabled / disabled, link or timer), show **Before / After**
   screenshots in the row with `states()` — crop from the user's UAT screenshots when shared, otherwise derive
   from the existing crop — and record the live behaviour. Add a “To be changed” change request only when the
   user says the behaviour has to change. When the user confirms a flow, update both the PRD and the prototype
   journey (DISC-108).
5. **Fix the rule, not only the example (DISC-569):** when the user reports a problem on one item, apply the fix to every
   similar item in the whole system (LOS, LMS, pop-ups, PRDs) and check them all. Standing UI rules: every clickable item
   shows the hand (pointer) cursor (disabled CTAs: not-allowed); a hover message shows only while hovered; any clickable
   item with no defined action opens the Work in progress page (LOS `wip.html`, LMS `lms-app/wip.html`).
6. Promote `dev` → `main` (production, https://azhagarvicky.github.io/SCCL-PRD/) **only when the
   user explicitly says so** ("push to production"). Production is released **by module** (DISC-576, replaces DISC-027):
   it gets the current `dev` content of the released modules only – now **LOS journey, PRD (LOS PRD), Customer
   communications**; **BRD, Calculator, Flowchart, LMS, Internal communications** are held back (DISC-577). Production is **locked like dev** – mail ID +
   secret code on every module page (DISC-583, replaces DISC-582; LAMF_OPEN in release_prod.py is empty). The **dev site is only for the owner's
   mail ID** (DEV_USERS in assets/access.js, DISC-585); other users from the sheet work on production only. The dev home page also needs a sign-in
   (DISC-588); the production home page stays open. Build it with `lamf-journey/tools/release_prod.py` (edit its HIDE /
   REMOVE lists when the owner releases another module) and commit the result onto `main`.

## 3. Project links

- Repository: https://github.com/azhagarvicky/SCCL-PRD (`dev` = development, `main` = production)
- Local preview: `python3 -m http.server 8080 --directory lamf-journey` → http://localhost:8080

## 4. Source vs generated files

- Source (edit these): `lamf-journey/assets/lamf.js` (screen templates, `FLOW` / `BEHAVIOUR` maps,
  `OTP_RULES`), `lamf-journey/assets/lamf.css`, `lamf-journey/assets/calc.js` (calculator page logic), `lamf-journey/assets/review.js` (review comments), `lamf-journey/assets/colresize.js` (drag to resize table columns), `lamf-journey/tools/comments-apps-script.gs`, `lamf-journey/assets/gate.js` + `lamf-journey/tools/access-apps-script.gs` + `lamf-journey/admin.html` + `lamf-journey/assets/admin.js` (site access: SCCL mail ID + OTP + admin approval, DISC-477), `lamf-journey/assets/access.js` + `lamf-journey/tools/apply_access.py` (module-wise access: mail ID + secret code checked live against the Google Sheet "LAMF Site Access" → tab "Module Access" through the Apps Script; apply_access.py adds the check to every module page at the end of each build, DISC-528, and gives the shared assets links a ?v=<content hash> so browsers never keep an old lamf.js, DISC-551), `lamf-journey/assets/lms-lock.js` (LMS lock: mail ID + 8-digit secret code, only a hash stored – never write the code itself in the repo, log or commits, DISC-489), `lamf-journey/lms-app/*` (the new LMS prototype, rebuilt from scratch from the live LMS screenshots – hand-written pages, `lms.css`, `lms.js`, `img/`, DISC-484), `comment-status.json`, `lamf-journey/assets/prd.css`,
  `lamf-journey/tools/build_pages.py` (screen list, and `COMMS` – the customer communications table; after changing `COMMS` also run `python3 lamf-journey/tools/export_comms_xlsx.py` to refresh `exports/LAMF_Customer_Communications.xlsx` **and** `python3 lamf-journey/tools/export_sms_xlsx.py` to refresh `exports/LAMF_Customer_SMS.xlsx` – the SMS-only workbook, DISC-625), `lamf-journey/tools/export_los_html.py` (the whole LOS journey as one self-contained HTML file for sharing – `exports/LAMF_LOS_Journey.html`; run after a journey change, `--revamp` includes the revamped journey, DISC-629), `lamf-journey/tools/build_prd.py` (PRD content), `lamf-journey/tools/internal_comms.py` (internal LMS mail alerts), `lamf-journey/tools/brds.py` (BRD documents; after a Waiver BRD change also run `python3 lamf-journey/tools/export_waiver_entries_xlsx.py` to refresh `exports/Waiver_BRD_Accounting_Entries.xlsx`), `lamf-journey/tools/new_mails.py` (new customer mail templates – list page and one HTML per mail), `lamf-journey/tools/lms.py` (LMS modules page), `lamf-journey/tools/build_lms_prd.py` (LMS PRD content in the LOS PRD format – module → screen → field → `LMS_PRD.html`; build_pages.py runs it, DISC-536) + `lamf-journey/tools/lms_prd_shots.js` (LMS PRD screenshots from the LMS prototype → `prd-assets/lms/`), `lamf-journey/tools/lms_sample_docs.js` (SAMPLE loan documents → `lms-app/docs/`; never put a real customer document, photo or ID in the repo, DISC-544), `lamf-journey/tools/charges_payment.py` (LOS charges payment screens and the payment receipt; after a receipt change also refresh `exports/Payment_Receipt_Sample.pdf`), `lamf-journey/flowchart.html` (flowchart index) + `flowchart-los.html` / `flowchart-lms.html` / `flowchart-full.html` (LOS page-by-page, LMS by user role, full LOS ↔ LMS journey – edit the LANES / FLOW lists in each page) + `assets/flow.js` / `assets/flow.css` (shared drawing and styles, DISC-556 / 558), `lamf-journey/lms-app/draft-data.js` (Loans → Draft: LOS-pushed and sample draft LANs, DISC-574), `lamf-journey/lms-app/wip-guard.js` (LMS: any clickable item with no action → lms-app/wip.html, DISC-565), `lamf-journey/tools/los_api.py` (**LOS API log** – one row per API call the journey makes: page / stage, description and the log; add a call to `API_LOG` there and rebuild, DISC-636) + `lamf-journey/assets/apilog.js` (the reader that “View log” opens – tree / formatted / raw, unwraps JSON carried inside a string), `lamf-journey/json-viewer.html` (JSON / log viewer – a hand-written standalone tool page, reached from the home page; parses and pretty-prints a log or payload in the browser, DISC-633), `lamf-journey/wip.html` (LOS Work in progress page – lamf.js opens it for any CTA / link with no defined action, DISC-552), `lamf-journey/mails/*.html` (the owner's HTML mail templates, opened by the “View” link in Mail Available),
  `LAMF_LOS_DISCUSSION_LOG.md`, `.github/workflows/`.
- Generated (never edit by hand): the numbered screen `.html` files, `lamf-journey/index.html`,
  `screens.html`, `communications.html`, `calculator.html`, `internal-communications.html`, `internal/IC-*.html`, `brd.html`, `brd-*.html`, `new-mails.html`, `new-mails/*.html`, `lms.html`, `charges-payment.html`, `charges-receipt.html`, `charges-payment-*.html`, `charges-receipt-*.html`, `cloud.html`, `access.html`, `LMS_PRD.html`, `assets/screens.js`, `SCCL_LAMF_LOS_PRD.html`, `assets/prd-body.js`.
