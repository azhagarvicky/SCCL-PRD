# Flowchart notes – waiting for the owner's "deploy"

The owner gives flowchart / LOS ↔ LMS information in small parts. Each part is noted here **and applied at once** to the
flowcharts, the journey (prototype) and the PRDs wherever it reflects (owner, 29-11-2026) – but **pushed to `dev` only when the
owner says “deploy”** (every dev push publishes the site). Until then the work is committed on the session branch.

| Note | Applied in source | Deployed to dev |
|---|---|---|
| N-01 | Yes (DISC-562) | Yes – 29-11-2026 (DISC-564) |
| N-02 | Yes (DISC-562) | Yes – 29-11-2026 (DISC-564) |
| N-03 Curated Offers card has no KFS document row | Yes (DISC-563) | Yes – 29-11-2026 (DISC-564) |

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

## N-02 · 29-11-2026 · LMS product → LOS Curated Offers card
- LMS: OPS Maker creates the product → OPS Checker approves it.
- After approval, the **checker** has an option to enable the product to be **linked / displayed in SCCL LOS**.
- When enabled, the product card is shown on LOS **12) Curated Offers** (card as in the owner's UAT screenshot of 29-11-2026:
  Credit Limit · Interest Rate · Processing Fee · Tenure in Months · Start Application).
  - **From the LMS product** (what the user set up in the LMS): **Interest Rate** and **Tenure in Months** (min – max, e.g. 12 – 36).
  - **Calculated** in the LOS (BRE / portfolio): **Credit Limit** and **Processing Fee**.
- Purpose: map every LOS ↔ LMS connection – which LOS part depends on which LMS part, and what changes in the LOS when something is changed in the LMS.
- Already in the prototype / LMS PRD: INT-L01 (product “SCCL LOS” switched on in Update Product Access Policy → offer card), INT-L02 (tenure / repayment type rules on 14) Summary).
  Check on deploy: INT-L01 says the switch is in Update Product Access Policy – owner says the **checker** enables it after approval → confirm who does it and where, and that the card's rate / tenure come from the product.
- Flowchart change to make on deploy: LMS flowchart (Checker approves → Checker enables “display in SCCL LOS”) and full journey
  (arrow LMS product → LOS 12 Curated Offers: rate + tenure from the LMS; credit limit + PF calculated in LOS).

## LOS ↔ LMS connections noted so far
| # | LMS side | LOS side | What flows |
|---|---|---|---|
| 1 | Product created (Maker) → approved + “display in SCCL LOS” enabled (Checker) | 12) Curated Offers card | Interest rate, tenure (min – max) from the product; credit limit + PF calculated in LOS (N-02) |
| 2 | Clients → new client (Client ID) | 04) PAN details kept → pushed when 12) Curated Offers opens | Name, DOB, PAN; Client ID = first letter + 9 digits; client page shows only these for now (N-01) |
| 3 | Loans → Draft (LAN DRAFT) | Start Application on 12 creates the LAN (LOS only) → Continue on 14 pushes it | Overview (terms, product, client, KFS charges), KYC (Name, Client Id, PAN, DOB), Audit (17 entries); other tabs empty (DISC-574) |

Correction (DISC-574): the client (row 2) is pushed when the portfolio is fetched from MF Central (09), not when 12 opens.
