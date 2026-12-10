"""Learning module (DISC-603) – source file.

A training area for the team: Home page → “Learning Module” → LOS or LMS → either the Overall journey video
or the module-wise list; each module opens its own player page (learning/<slug>.html), so every video has its
own link that can be shared and pointed at from the PRD.

Add a video by filling `src` for that module – paste the link exactly as the share dialog gives it, the build
turns it into the embed form (DISC-604):
  * Google Drive            → "https://drive.google.com/file/d/XXXXXXXX/view?usp=sharing"
                              (the file must be shared as “Anyone with the link – Viewer”, or the player asks
                               the viewer to sign in to a Google account that can open it)
  * YouTube (unlisted)      → "https://www.youtube.com/watch?v=XXXXXXXX"  or a youtu.be link
  * OneDrive / SharePoint   → the Embed code's iframe src (it carries action=embedview); the viewer has to be
                              signed in to the SCCL Microsoft account, and some tenants block embedding on an
                              outside site – try one video first
  * a file in the repo      → "learning-video/los-overall.mp4"; only for short clips – GitHub Pages refuses a
                              file over 100 MB and every device that clones the repo downloads it
An empty `src` shows the “video to be added” placeholder, which is where every module is today.

Each module: (slug, title, minutes, description, src). `minutes` is the planned length – "" until recorded.
"""

# (key, label, colour-class, overall module, [modules])
LEARN = [
    ("los", "LOS – Customer Online Journey", "lrn-los",
     ("los-overall", "Overall journey", "",
      "The whole customer journey end to end, from the landing page to the loan being submitted – "
      "watch this first to see how the pieces fit together.", ""),
     [
      ("los-01", "Landing page & mobile number", "",
       "The LAMF landing page, what the customer sees before applying, and entering the MF linked mobile number.", ""),
      ("los-02", "Mobile number OTP", "",
       "The OTP sent to the MF linked mobile number, the resend rules and the error messages.", ""),
      ("los-03", "PAN details", "",
       "Entering the PAN, the name as per PAN and the date of birth, and what the LOS validates.", ""),
      ("los-04", "MF Central consent & redirection", "",
       "The consent page, Check Credit Limit, the redirection pop up, and the “PAN and mobile not linked” case.", ""),
      ("los-05", "MF Central portfolio fetch", "",
       "The MF Central pages – OTP, selecting the AMCs, the portfolio fetch and the discovery complete screen.", ""),
      ("los-06", "Back to the LOS – offer generation", "",
       "Returning from MF Central: fetching the portfolio, analysing it, the BRE and generating the loan offers.", ""),
      ("los-07", "Curated offers", "",
       "The product card, credit limit, interest rate and processing fee, How is it calculated, Refresh portfolio "
       "and the drop-off view.", ""),
      ("los-08", "Mutual fund selection", "",
       "Location access, choosing the funds to pledge, editing the loan amount and the fund-wise amounts.", ""),
      ("los-09", "Loan application summary", "",
       "The application details – loan amount, pledge value, tenure, disbursement and repayment type, charges "
       "and the due date – for both the Multiple disbursement and the Credit line product.", ""),
      ("los-10", "KYC verification", "",
       "Email verification, PAN verification and Aadhaar verification with DigiLocker through Digio.", ""),
      ("los-11", "Photo verification & bank details", "",
       "The live photo check, and the bank account – entered manually or fetched with a UPI ID "
       "(enter the UPI ID, scan the QR or pick a UPI app).", ""),
      ("los-12", "Customer details", "",
       "The personal, other and KYC address details the customer fills in before pledging.", ""),
      ("los-13", "Pledging of mutual funds", "",
       "Pledging the selected funds, the pledge OTP and what happens when a pledge fails.", ""),
      ("los-14", "Agreement & E-Mandate", "",
       "The sanction letter, e-signing the loan agreement and setting up the e-mandate through NPCI.", ""),
      ("los-15", "Application submitted & Your loans", "",
       "The submitted screen, what reaches the LMS, and the Your loans dashboard the customer lands on.", ""),
     ]),
    ("lms", "LMS – Loan Management System", "lrn-lms",
     ("lms-overall", "Overall journey", "",
      "The whole LMS end to end – how a loan moves from the LOS into the LMS and through to disbursement.", ""),
     [
      ("lms-01", "Login", "",
       "Signing in to the LMS with the mail ID and OTP, and the roles a user can have.", ""),
      ("lms-02", "Dashboard", "",
       "The KPIs, risk snapshot, utilisation, collections and the top holdings and LSPs.", ""),
      ("lms-03", "Products", "",
       "Creating a product as a Maker, the terms, charges and collateral policy, and the Checker approval "
       "that makes it live on the SCCL LOS.", ""),
      ("lms-04", "Loans", "",
       "The Active, Inactive, Draft, Submitted, Closed and Rejected lists, and the loan account page with "
       "its Overview, KYC, Documents and Audit tabs.", ""),
      ("lms-05", "Collaterals", "",
       "The pledged mutual fund holdings, the LTV and how the collateral value is tracked.", ""),
      ("lms-06", "Clients", "",
       "The client record created from the LOS and what each field holds.", ""),
      ("lms-07", "Approvals", "",
       "My Pending Approvals and All Approvals – product creation, loan account opening and the other "
       "change types, and the Maker / Checker rule.", ""),
      ("lms-08", "Disbursement Management", "",
       "The withdrawal request, the OPS and Treasury approvals, and the disbursement statuses.", ""),
      ("lms-09", "Reports", "",
       "The reports the LMS provides and who uses them.", ""),
      ("lms-10", "Settings", "",
       "Users, roles and the other settings of the LMS.", ""),
     ]),
]


def all_modules():
    """Every module as (system key, system label, slug, title, minutes, desc, src, is_overall)."""
    out = []
    for key, label, _cls, overall, mods in LEARN:
        out.append((key, label) + overall + (True,))
        for m in mods:
            out.append((key, label) + m + (False,))
    return out


def find(slug):
    for row in all_modules():
        if row[2] == slug:
            return row
    return None
