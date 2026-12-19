"""LAMF knowledge base (DISC-674) – source file. Generates knowledge.html.

Who it is for: the call centre and any new joiner. While speaking to a customer they open this page,
type the question the way the customer asked it, and get the answer at once – plus the page where the
detail lives (PRD, BRD, calculator) when they need to read further.

Two parts on one page:
  1. the ASSISTANT – a question box that matches what is typed against this file (assets/kb.js);
  2. the whole knowledge base below it, category by category, so it can also simply be read.

The assistant is deliberately NOT a language model: every answer below is written and reviewed here,
so it can never invent a figure. What it does handle is how people really type – spelling mistakes
("widrawl", "proccessing fee"), short forms ("roi", "pf", "max amt"), and a question asked the wrong
way round. That is done in assets/kb.js: spelling distance, synonyms and word-by-word scoring.

ADDING OR CHANGING AN ANSWER – edit KB below and rebuild:
    python3 lamf-journey/tools/build_pages.py

    dict(
      cat  = 'Eligibility & limit',          # the category it is listed under (order follows CATS)
      q    = 'How is the credit limit worked out?',   # the question as the page shows it
      alt  = ['how much loan', 'maximum loan', 'limit calculation'],   # other ways people ask it
      a    = '<p>…</p>',                     # the answer, HTML
      src  = [('PRD Sl. No 16', 'SCCL_LAMF_LOS_PRD.html')],   # where the detail lives (optional)
      tbc  = True,                           # optional: marks the answer as still to be confirmed
    )

RULE: never write a figure here that is not in the PRD, a BRD or the journey. Where the number is not
confirmed yet, say so with tbc=True – an open answer is better than a wrong one on a customer call.
"""

CATS = [
    ('Product basics', 'What LAMF is, who can take it, what it costs in one line.'),
    ('Eligibility & limit', 'Who qualifies, which funds count, how the credit limit is worked out.'),
    ('Interest, tenure & repayment', 'The rate, how interest is charged, the tenure and the due date.'),
    ('Charges', 'Processing fee, lien marking, lien removal, stamp duty and GST.'),
    ('The journey, step by step', 'What the customer sees, screen by screen, and what each step needs.'),
    ('OTP rules', 'Every OTP in the journey: validity, resend and the blocks.'),
    ('KYC & verification', 'PAN, Aadhaar through DigiLocker, the live photo and the bank account.'),
    ('Pledging the funds', 'MF Central, the registrar OTP, lien marking and what can fail.'),
    ('After the loan is live', 'Withdrawal, repayment, statuses, foreclosure and de-pledge.'),
    ('Rejection, waiver & charges payment', 'Dropping off, who approves a waiver and how the charges are paid.'),
    ('What the customer may ask', 'The questions that come on a call, answered in plain words.'),
    ('When something goes wrong', 'The errors on the journey and what to tell the customer.'),
]

PRD = ('LOS PRD', 'SCCL_LAMF_LOS_PRD.html')
WBRD = ('Waiver BRD', 'brd-waive-off-scenarios.html')
DBRD = ('DRAFT LAN Rejection BRD', 'brd-draft-lan-rejection.html')
CALC = ('Calculator', 'calculator.html')
COMMS = ('Customer communications', 'communications.html')
JOURNEY = ('LOS journey', 'screens.html')

KB = [
    # ---------------------------------------------------------------- Product basics
    dict(cat='Product basics', q='What is a Loan Against Mutual Funds (LAMF)?',
         alt=['what is lamf', 'what is this product', 'explain lamf', 'loan against mutual fund meaning', 'what is the product'],
         a='<p>A <b>secured loan against the mutual fund units the customer already holds</b>. The units are '
           '<b>pledged (lien marked), not sold</b> – they stay in the customer’s own folio, in their name, and keep '
           'earning returns. The customer draws money against them and repays; once the loan is closed the lien is removed.</p>'
           '<p>The whole journey is online and paperless, through the SCCL LAMF site, and the customer never visits a branch.</p>',
         src=[JOURNEY]),
    dict(cat='Product basics', q='Which products are offered?',
         alt=['what are the products', 'product types', 'how many products', 'credit line or term loan', 'types of loan'],
         a='<p>Two, both against the same pledged units:</p><ul>'
           '<li><b>Multiple disbursement</b> – the sanctioned limit is drawn in parts, as the customer needs it.</li>'
           '<li><b>Credit line (overdraft / revolving)</b> – a running limit: draw, repay, draw again; interest only on '
           'what is outstanding.</li></ul>'
           '<p>The customer sees the products that apply to them as cards on the <b>Curated offers</b> screen, with the '
           'credit limit, the interest rate, the processing fee and the tenure on each card.</p>',
         src=[PRD]),
    dict(cat='Product basics', q='Is it safe – do the units stay with the customer?',
         alt=['do i lose my units', 'are units sold', 'who holds the units', 'is it safe', 'will you sell my funds'],
         a='<p>The units stay in the customer’s folio with the AMC. Only a <b>lien is marked</b> through MF Central and the '
           'registrar (CAMS / KFintech). The customer keeps the ownership, the returns and the dividends; what they cannot do '
           'is redeem or switch the pledged units while the loan is open.</p>'),
    dict(cat='Product basics', q='How long does the whole journey take?',
         alt=['how much time', 'how long to get the loan', 'turnaround time', 'tat', 'how fast'],
         a='<p>The customer journey is built to be completed in one sitting – the landing page promises '
           '<b>“Check your eligibility in 2 minutes”</b>, and the application itself runs on to the pledge, the e-Sign and '
           'the e-Mandate in the same session, provided the PAN, the MF Central OTP and the KYC all go through.</p>'
           '<p>The actual disbursement time after submission is handled in the LMS and is <b>to be confirmed</b> with Ops.</p>',
         tbc=True),

    # ---------------------------------------------------------------- Eligibility & limit
    dict(cat='Eligibility & limit', q='Who can apply – what is the age limit?',
         alt=['age limit', 'minimum age', 'maximum age', 'who is eligible', 'eligibility criteria', 'can a senior citizen apply'],
         a='<p>The applicant must be <b>between 18 and 70 years of age</b>. The LOS checks it from the date of birth on the '
           'PAN screen; if the customer is outside that band every product card on the Curated offers screen shows the red line '
           '<b>“Applicant must be between 18 to 70 years of age.”</b> and the CTA is disabled.</p>'
           '<p>The PAN must be an <b>individual PAN</b> – the 4th character has to be <b>P</b>. A company or HUF PAN is not accepted.</p>',
         src=[PRD]),
    dict(cat='Eligibility & limit', q='How is the credit limit worked out?',
         alt=['how is the limit calculated', 'how much loan can i get', 'credit limit calculation', 'how do you decide the amount',
              'eligible amount', 'how is eligibility calculated'],
         a='<p>Fund by fund, from the portfolio MF Central returns:</p><ol>'
           '<li>Every fund is matched against the <b>lender-approved list</b>. A fund that is not on it is <b>not eligible</b> and '
           'is left out of the limit (its value still shows in the total portfolio).</li>'
           '<li>Each eligible fund: <b>units × NAV = market value</b>.</li>'
           '<li>The <b>LTV of its category</b> is applied – <b>Equity 45%</b>, <b>Debt 75%</b>.</li>'
           '<li>The results are added up; that total is the <b>credit limit</b>.</li></ol>'
           '<p>The customer can see the same working on <b>How is it calculated</b> from the offers screen, with the All / '
           'Eligible / Non-eligible tabs. The Calculator page does the same sum for any portfolio.</p>',
         src=[CALC, PRD]),
    dict(cat='Eligibility & limit', q='What is LTV and what are the percentages?',
         alt=['ltv', 'loan to value', 'what percentage is given', 'equity ltv', 'debt ltv', '45 or 75'],
         a='<p>LTV – <b>loan to value</b> – is how much is lent against ₹100 of a fund:</p>'
           '<ul><li><b>Equity funds – 45%</b></li><li><b>Debt funds – 75%</b></li></ul>'
           '<p>Debt funds move slowly, so more can be lent against them; equity moves more, so the margin is wider. '
           'The difference is the cushion that protects the loan when markets fall.</p>',
         src=[CALC]),
    dict(cat='Eligibility & limit', q='What is the minimum credit limit?',
         alt=['minimum amount', 'minimum loan', 'min limit', 'lowest amount', 'smallest loan', 'minimum credit limit required'],
         a='<p><b>₹10,000.</b> If the portfolio does not give at least that, the Curated offers screen shows the red line '
           '<b>“Minimum ₹10,000 credit limit required”</b> on the card and the customer cannot go ahead – they can add or '
           'refresh the portfolio and try again.</p>',
         src=[PRD]),
    dict(cat='Eligibility & limit', q='What is the maximum loan amount?',
         alt=['maximum amount', 'max loan', 'upper limit', 'highest amount', 'maximum credit limit'],
         a='<p>The journey carries a ceiling of <b>₹2,00,00,000</b> on the credit limit. The figure the customer finally gets is '
           'always the lower of that ceiling and what their own portfolio supports.</p>'
           '<p>The maximum that applies <b>per product in the LMS</b> is set in the product master, so confirm the live cap with '
           'Ops before quoting it on a call.</p>',
         tbc=True),
    dict(cat='Eligibility & limit', q='Why is a fund shown as not eligible?',
         alt=['fund not eligible', 'why is my fund greyed', 'cannot pledge this fund', 'ineligible fund', 'excluded fund'],
         a='<p>Because that scheme is not on the <b>lender-approved list</b>. The value still counts in the customer’s total '
           'portfolio, but not in the credit limit, and the units are not pledged. Nothing happens to those units.</p>'
           '<p>The Curated offers screen shows the split – All portfolio, Eligible portfolio and Non-eligible portfolio – '
           'so the customer can be told exactly which schemes were left out.</p>'),
    dict(cat='Eligibility & limit', q='Can the customer choose which funds to pledge?',
         alt=['select funds', 'choose which fund', 'partial pledge', 'pledge only some funds', 'fund selection'],
         a='<p>Yes. On the <b>Mutual Fund Selection</b> screen the customer ticks the funds they want to pledge; the loan amount '
           'moves with the selection, and the amount can also be edited fund by fund. Only the ticked funds are lien marked.</p>',
         src=[PRD]),

    # ---------------------------------------------------------------- Interest, tenure & repayment
    dict(cat='Interest, tenure & repayment', q='What is the interest rate?',
         alt=['roi', 'rate of interest', 'what rate', 'interest percentage', 'how much interest'],
         a='<p>The offer card in the journey shows <b>11.00% p.a.</b> The landing page advertises rates <b>starting at 10.5% p.a.</b> '
           'The rate that actually applies comes from the LMS product and the customer’s own pricing (the Dynamic Pricing BRD uses the '
           'credit score among other things), so always quote the rate on that customer’s card, not a general figure.</p>',
         src=[PRD]),
    dict(cat='Interest, tenure & repayment', q='Is interest charged on the whole limit or only what is used?',
         alt=['interest on drawn amount', 'if i dont withdraw', 'do i pay interest on unused', 'interest calculation'],
         a='<p>Only on what is <b>actually withdrawn</b>, from the day it is withdrawn. An unused limit costs nothing in interest.</p>'
           '<p>The daily working is <b>ROUND(ROI ÷ 365, 6) × outstanding principal × number of days</b> (366 in a leap year when the '
           'product is set that way). The Calculator’s RPS tab shows it due by due, with the split for any withdrawal or repayment '
           'inside a month.</p>',
         src=[CALC]),
    dict(cat='Interest, tenure & repayment', q='What is the tenure?',
         alt=['tenure', 'loan period', 'how many months', 'duration', 'repayment period'],
         a='<p>The offer card shows <b>12 to 72 months</b> – the minimum and maximum of the LMS product. On the Loan Application '
           'Summary the customer picks the tenure; for the Credit line product the list offered is 12, 24, 36, 48, 60 and 72 months, '
           'with <b>36</b> pre-selected.</p>',
         src=[PRD]),
    dict(cat='Interest, tenure & repayment', q='When is the due date and what are the repayment types?',
         alt=['due date', 'emi date', 'when to pay', 'repayment type', 'interest only', 'emi or bullet'],
         a='<p>The due date in the journey is the <b>5th of every month</b>.</p>'
           '<ul><li><b>Interest only (balloon)</b> – interest every month, the principal at the end of the tenure.</li>'
           '<li><b>EMI (fully amortised)</b> – principal and interest together every month.</li></ul>'
           '<p>Which one applies is set on the product; the Calculator works out either.</p>',
         src=[CALC, PRD]),
    dict(cat='Interest, tenure & repayment', q='Can the customer prepay or foreclose?',
         alt=['prepayment', 'foreclosure', 'close the loan early', 'part payment', 'preclosure charges'],
         a='<p>Yes – a part payment can be made any time and it reduces the outstanding from that day, so the interest falls with it. '
           'A full repayment closes the loan (<b>ACTIVE → CLOSED</b>) and the lien is then removed.</p>'
           '<p>Whether a foreclosure or prepayment <b>charge</b> applies is a product setting in the LMS and is <b>to be confirmed</b> '
           'for this product – do not quote a figure on a call.</p>',
         tbc=True),

    # ---------------------------------------------------------------- Charges
    dict(cat='Charges', q='What is the processing fee?',
         alt=['pf', 'processing charges', 'fee', 'what are the charges', 'how much fee', 'fee slab'],
         a='<p>On the sanctioned credit limit, <b>exclusive of GST</b>:</p>'
           '<ul><li>below ₹1,50,000 – <b>₹1,499 flat</b></li>'
           '<li>₹1,50,000 to ₹10,00,000 – <b>1%</b></li>'
           '<li>above ₹10,00,000 up to ₹50,00,000 – <b>0.8%</b></li>'
           '<li>above ₹50,00,000 – <b>0.5%</b></li></ul>'
           '<p>This fee <b>already includes</b> Lien Marking ₹450, Lien Removal ₹100 and Stamp Duty ₹200 – together ₹750. '
           'When those three are charged separately (a drop-off case), the processing fee charged is the slab fee <b>less ₹750</b>.</p>',
         src=[WBRD, CALC]),
    dict(cat='Charges', q='What are the lien marking, lien removal and stamp duty charges?',
         alt=['lien marking charge', 'lien removal charge', 'stamp duty charge', 'pledge charges', 'charges after pledging'],
         a='<ul><li><b>Lien Marking – ₹450 + GST (₹531)</b> – once the units are pledged.</li>'
           '<li><b>Lien Removal – ₹100 + GST (₹118)</b> – once the units are pledged.</li>'
           '<li><b>Stamp Duty – ₹200 + GST (₹236)</b> – from the Sanction Letter onwards.</li></ul>'
           '<p>In a completed loan all three sit inside the processing fee. They are charged on their own only when the '
           'customer drops off part way, and each of them can be waived <b>in full only</b> – never in part.</p>',
         src=[WBRD]),
    dict(cat='Charges', q='Is GST extra?',
         alt=['gst', 'tax', 'is gst included', 'igst', '18%'],
         a='<p>Yes – every charge is <b>plus GST</b>. The amounts the customer is shown in the waiver and payment screens are '
           '<b>inclusive of GST</b> (₹450 shows as ₹531, ₹100 as ₹118, ₹200 as ₹236), and a waived amount includes its GST too.</p>',
         src=[WBRD]),
    dict(cat='Charges', q='When is the processing fee collected?',
         alt=['when is the fee charged', 'fee deduction', 'upfront fee', 'first disbursement fee'],
         a='<p>It is set on the LMS product – either at the <b>first disbursement</b> or at the <b>first collection</b>. '
           'The Loan Application Summary shows the charges to the customer before they e-Sign.</p>',
         src=[PRD]),

    # ---------------------------------------------------------------- The journey
    dict(cat='The journey, step by step', q='What are the steps of the journey?',
         alt=['steps', 'how many steps', 'process flow', 'journey steps', 'what is the process', 'how to apply'],
         a='<p>The landing page sets it out in eight steps:</p><ol>'
           '<li>Check eligibility, credit limit and interest rate</li><li>Select the mutual fund units to pledge</li>'
           '<li>Complete the KYC</li><li>Pledge the selected units</li><li>e-Sign the loan agreement</li>'
           '<li>The loan account is ready</li><li>Withdraw funds as needed</li><li>Repay and regain full control of the units</li></ol>'
           '<p>Inside the application the stepper shows four stages: <b>Selection of Mutual Fund → KYC Verification &amp; Bank details '
           '→ Pledging of Mutual Fund → Agreement &amp; E-Mandate</b>.</p>',
         src=[JOURNEY, PRD]),
    dict(cat='The journey, step by step', q='What is the first screen and what happens there?',
         alt=['first screen', 'landing page', 'where does it start', 'start of journey'],
         a='<p><b>01) LAMF Landing Page.</b> No API is called here – it is the entry point. Three CTAs all open the same '
           '<b>Enter your MF linked Mobile Number</b> pop-up: “Check your eligibility in 2 minutes”, “Start Your Application”, and '
           '“Login / Resume your application” (an existing customer signs in with the same mobile OTP). While the pop-up is open the '
           'page behind it does not scroll.</p>',
         src=[PRD]),
    dict(cat='The journey, step by step', q='Which mobile number must the customer enter?',
         alt=['which mobile number', 'mf linked mobile', 'registered number', 'mobile number screen', 'wrong mobile number'],
         a='<p>The <b>mobile number linked to the mutual fund folios</b> – that is the number MF Central knows. A 10-digit number is '
           'taken and the consent checkbox has to be ticked before <b>Continue</b> turns yellow.</p>'
           '<p>If the customer uses another number, MF Central will not find the portfolio against the PAN and mobile combination.</p>',
         src=[PRD]),
    dict(cat='The journey, step by step', q='What happens on the PAN screen?',
         alt=['pan screen', 'pan details', 'name as per pan', 'dob', 'pan validation'],
         a='<p>The customer enters the <b>Name as per PAN</b>, the <b>date of birth</b> and the <b>PAN number</b>; the mobile number '
           'is shown read-only. The PAN must be an individual PAN – the <b>4th character must be P</b> – and the age that follows '
           'from the date of birth must be 18 to 70.</p>',
         src=[PRD]),
    dict(cat='The journey, step by step', q='What happens on MF Central?',
         alt=['mf central', 'what is mf central', 'redirection', 'cams kfintech', 'portfolio fetch'],
         a='<p>After the consent screen (“Check Credit Limit”) the customer is taken to <b>MF Central</b>, the registrars’ own site. '
           'There they verify an OTP, select the AMCs and let the portfolio be fetched (the CAS document). They are then redirected '
           'back to the LOS, which analyses the portfolio, applies the LTV and generates the offers.</p>',
         src=[PRD]),
    dict(cat='The journey, step by step', q='What does the customer do after accepting the offer?',
         alt=['after offer', 'next step after offer', 'application summary', 'after curated offers'],
         a='<p>Select the funds to pledge → the <b>Loan Application Summary</b> (loan amount, pledge value, tenure, disbursement and '
           'repayment type, charges, due date) → <b>KYC</b> (email, PAN, Aadhaar through DigiLocker) → the live photo and the bank '
           'account → customer details → <b>pledge the units</b> with the MF Central OTP → the <b>Sanction Letter</b> → <b>e-Sign</b> '
           'the agreement → the <b>e-Mandate</b> through NPCI. The application is then submitted to the LMS.</p>',
         src=[PRD, JOURNEY]),

    # ---------------------------------------------------------------- OTP
    dict(cat='OTP rules', q='How long is an OTP valid and how many times can it be resent?',
         alt=['otp validity', 'otp expiry', 'resend otp', 'how many otp', 'otp not working', 'otp time'],
         a='<p>Every OTP in the LOS journey is <b>6 digits</b> and is valid for <b>30 seconds</b>.</p>'
           '<ul><li><b>Resend</b> becomes available after a 30-second timer.</li>'
           '<li><b>3 resends</b> back to back, then the customer is blocked for <b>15 minutes</b>.</li>'
           '<li><b>3 wrong attempts</b>, then the customer is blocked for <b>60 minutes</b>.</li></ul>'
           '<p>A correct OTP entered after 30 seconds fails with <b>“Invalid request id”</b> – it has expired, not been typed wrong.</p>',
         src=[PRD]),
    dict(cat='OTP rules', q='What do the OTP error messages mean?',
         alt=['invalid otp', 'invalid request id', 'maximum otp retry', 'otp error', 'otp message'],
         a='<ul><li><b>Invalid OTP</b> – the digits are wrong.</li>'
           '<li><b>Invalid request id</b> – the OTP was right but it had already expired (over 30 seconds).</li>'
           '<li><b>Maximum OTP retry limit reached. Please retry again after N minute(s).</b> – three wrong attempts; 60-minute block.</li>'
           '<li><b>Error: Maximum OTP resend limit reached. Please retry again after N minute(s).</b> – three resends; 15-minute block.</li></ul>',
         src=[PRD]),

    # ---------------------------------------------------------------- KYC
    dict(cat='KYC & verification', q='What KYC does the customer have to complete?',
         alt=['kyc', 'what documents', 'documents required', 'aadhaar', 'digilocker', 'kyc steps'],
         a='<p>Nothing is uploaded or posted. In the journey:</p><ul>'
           '<li><b>Email</b> – verified with an OTP.</li><li><b>PAN</b> – verified against the name and date of birth.</li>'
           '<li><b>Aadhaar</b> – read from <b>DigiLocker through Digio</b>, so the customer logs in to DigiLocker and shares the fields; '
           'SCCL never sees the DigiLocker password or the Aadhaar OTP.</li>'
           '<li><b>Live photo</b> – a liveness and face-match check.</li>'
           '<li><b>Bank account</b> – validated by a <b>penny drop</b>; it can be typed in or fetched from a UPI ID.</li></ul>',
         src=[PRD]),
    dict(cat='KYC & verification', q='Where does the credit score come from?',
         alt=['credit score', 'cibil', 'experian', 'digitap', 'bureau', 'score check'],
         a='<p>The score is collected through <b>Digitap</b>, which fetches it from <b>Experian</b>. It is pulled once the mobile OTP '
           'is verified and the customer has ticked the Experian consent on the OTP screen. The customer-facing pop-up shows '
           '“Powered by experian”, which is right – the score is Experian’s, Digitap is only how it is fetched.</p>'
           '<p>Without that consent the score cannot be pulled.</p>'),
    dict(cat='KYC & verification', q='Why is the bank account needed and how is it checked?',
         alt=['bank account', 'penny drop', 'account validation', 'upi', 'which bank account'],
         a='<p>It is the account the money is disbursed to and the e-Mandate is set on. It is validated by a <b>penny drop</b> – a '
           'rupee-level credit that confirms the account exists and the name matches. The customer can type the account and IFSC, or '
           'fetch them from a <b>UPI ID</b> (enter the UPI ID, scan the QR, or pick a UPI app).</p>',
         src=[PRD]),

    # ---------------------------------------------------------------- Pledge
    dict(cat='Pledging the funds', q='How are the units pledged?',
         alt=['pledge', 'lien marking', 'how is lien marked', 'pledge process', 'pledge otp'],
         a='<p>On the <b>Pledging of Mutual Fund</b> step the LOS sends the selected funds to MF Central. The <b>registrar '
           '(CAMS / KFintech) sends an OTP to the mobile number registered against the folio</b>; entering it marks the lien. '
           'The customer gets a confirmation from the registrar as well as from SCCL.</p>',
         src=[PRD]),
    dict(cat='Pledging the funds', q='What if the pledge fails?',
         alt=['pledge failed', 'lien failed', 'pledge error', 'units not pledged', 'pledge unsuccessful'],
         a='<p>The journey shows the pledge failure screen and the customer is told the units could not be pledged. They can try the '
           'pledge again. Nothing is charged for a failed pledge, and no lien is marked.</p>'
           '<p>If it keeps failing, note the LAN and the time and raise it with Ops – the MF Central lien response is in the server log '
           'and can be traced from the LOS API page.</p>',
         src=[COMMS]),
    dict(cat='Pledging the funds', q='When is the lien removed (de-pledge)?',
         alt=['de-pledge', 'depledge', 'lien removal', 'when are units released', 'unpledge'],
         a='<p>Only for a <b>REJECTED</b> or a <b>CLOSED</b> LAN. So:</p>'
           '<ul><li>a loan repaid and closed – the lien is removed;</li>'
           '<li>a pledged application that the customer abandons – Ops must <b>reject</b> it first, then the units can be de-pledged.</li></ul>'
           '<p>There is no de-pledge from a DRAFT or an ACTIVE loan.</p>',
         src=[DBRD, WBRD]),

    # ---------------------------------------------------------------- After the loan
    dict(cat='After the loan is live', q='What are the LAN statuses?',
         alt=['lan status', 'draft submitted active closed', 'statuses', 'what is draft', 'what is inactive', 'rejected'],
         a='<ul><li><b>DRAFT</b> – the application is created but not submitted.</li>'
           '<li><b>INACTIVE</b> – a DRAFT that was <b>not pledged within 30 days</b> of the LAN generated date; automatic.</li>'
           '<li><b>SUBMITTED</b> – the customer has finished the journey; with Ops.</li>'
           '<li><b>ACTIVE</b> – the loan account is opened and the limit is live.</li>'
           '<li><b>REJECTED</b> – rejected by Ops (now possible from DRAFT too, when the units are pledged).</li>'
           '<li><b>CLOSED</b> – only from ACTIVE: foreclosure, tenure completion or invocation. A LAN is never closed from DRAFT.</li></ul>',
         src=[DBRD]),
    dict(cat='After the loan is live', q='How does the customer withdraw money?',
         alt=['withdrawal', 'disbursement', 'how to get money', 'when will money come', 'drawdown'],
         a='<p>Once the loan account is ACTIVE the customer draws from the limit; the money goes to the bank account validated in the '
           'journey (the disbursement runs through the SCCL account with Axis Bank). With the Credit line product they can draw and '
           'repay repeatedly within the limit.</p>'),
    dict(cat='After the loan is live', q='How does the customer repay?',
         alt=['repayment', 'how to pay', 'emi payment', 'pay the loan', 'e-mandate'],
         a='<p>The monthly due is collected on the <b>5th</b> through the <b>e-Mandate (NPCI)</b> set up during the journey. A part '
           'payment or a full repayment can also be made separately; interest is always charged on the outstanding, so a payment '
           'lowers the interest from that day.</p>'),
    dict(cat='After the loan is live', q='What happens if the market falls?',
         alt=['market falls', 'nav drops', 'margin call', 'top up', 'shortfall', 'value drops'],
         a='<p>The LTV margin (55% on equity, 25% on debt) is the cushion for exactly that. What SCCL does when the cover falls '
           'below the required level – the top-up or part-payment call, and the timeline – is a <b>policy point still to be confirmed</b>. '
           'Do not commit a rule on a call; take the customer’s number and let Ops confirm.</p>',
         tbc=True),

    dict(cat='After the loan is live', q='How long does an application stay open – the 30-day rule',
         alt=['30 days', 'thirty days', 'draft expiry', 'application validity', 'how long is the offer valid',
              'when does it expire', 'draft expires', 'inactive after how many days'],
         a='<p>A <b>DRAFT that was never pledged</b> moves to <b>INACTIVE automatically 30 days</b> after the LAN generated '
           'date – no one has to do anything, and nothing is payable.</p>'
           '<p>A <b>DRAFT whose units are pledged does not expire</b>, because the lien is live. It stays DRAFT until Ops '
           '<b>reject</b> it – after the 30 days when the customer has not submitted, or earlier if the customer asks for the '
           'lien to be removed. The charges and their waiver then follow the Waiver BRD.</p>',
         src=[DBRD, WBRD]),

    # ---------------------------------------------------------------- Rejection & waiver
    dict(cat='Rejection, waiver & charges payment', q='The customer dropped off part way – what is payable?',
         alt=['drop off', 'customer stopped', 'incomplete application', 'what charges apply', 'left in between'],
         a='<p>It depends on how far they got:</p><ul>'
           '<li><b>Before pledging</b> – nothing is payable; the DRAFT simply goes INACTIVE after 30 days.</li>'
           '<li><b>After pledging</b> – Lien Marking ₹531 and Lien Removal ₹118 (both inclusive of GST).</li>'
           '<li><b>After the Sanction Letter</b> – Stamp Duty ₹236 as well.</li>'
           '<li><b>After the loan account is opened</b> – the processing fee comes in too.</li></ul>'
           '<p>The Waiver BRD sets this out scenario by scenario (Scenario 1 to Scenario 7).</p>',
         src=[WBRD]),
    dict(cat='Rejection, waiver & charges payment', q='Who approves a waiver of the charges?',
         alt=['waiver approval', 'who approves', 'approval chain', 'waive off', 'ops l1 l2 accounts',
              'who can reject', 'rejection approval limit', 'approval matrix', '5 lakh limit', 'maker checker'],
         a='<p><b>OPS L1 (maker) → OPS L2 or L3 (checker) → Accounts L1, L2 or L3 (final approval when charges are waived).</b> '
           'A note is mandatory at every step and the whole trail is kept in the Audit tab.</p>'
           '<p>For a DRAFT rejection the level depends on the amount: <b>below ₹5 lakh – OPS L1 only; ₹5 lakh and above – OPS L2 or L3</b>.</p>',
         src=[WBRD, DBRD]),
    dict(cat='Rejection, waiver & charges payment', q='What types of waive-off are there?',
         alt=['types of waiver', 'partial waiver', 'full waive off', 'no waive off'],
         a='<p><b>No waive-off</b>, <b>Partial waive-off</b> and <b>Full waive-off</b>. The LMS decides which it is from the amount '
           'left payable. Lien Marking, Lien Removal and Stamp Duty can be waived <b>in full only</b>; the processing fee can be '
           'waived in part. A waived amount always includes its GST.</p>',
         src=[WBRD]),
    dict(cat='Rejection, waiver & charges payment', q='How does the customer pay the charges?',
         alt=['payment link', 'how to pay charges', 'receipt', 'charges payment', 'pay pending charges'],
         a='<p>A <b>payment link</b> is sent with the rejection SMS and mail. The customer pays, Accounts confirms the payment, a '
           '<b>receipt</b> is generated, and only then are the units de-pledged. A failed payment changes nothing and the link can be '
           'resent; an excess or duplicate payment is refunded. For a full waive-off there is no payment and the de-pledge is straight away.</p>',
         src=[WBRD]),

    # ---------------------------------------------------------------- Customer questions
    dict(cat='What the customer may ask', q='Can the customer still redeem or switch the pledged units?',
         alt=['can i sell', 'redeem pledged units', 'switch funds', 'sip on pledged fund', 'can i withdraw units',
              'sip', 'new sip units', 'can i continue sip', 'lock in'],
         a='<p>No – the pledged units are locked by the lien until the loan is closed and the lien removed. Units in the same folio '
           'that were <b>not</b> pledged are untouched and can be redeemed as usual, and any SIP into the scheme continues; the new '
           'units are not under lien unless they are pledged.</p>'),
    dict(cat='What the customer may ask', q='Does the customer keep the returns and dividends?',
         alt=['dividend', 'returns on pledged units', 'do i keep earning', 'growth continues'],
         a='<p>Yes. A lien only stops the units being redeemed or switched. The units stay in the customer’s name and keep earning '
           'exactly as before.</p>'),
    dict(cat='What the customer may ask', q='Is there any paperwork or branch visit?',
         alt=['paperwork', 'branch visit', 'physical documents', 'signature', 'courier'],
         a='<p>None. The whole journey is online – KYC through DigiLocker, the agreement by e-Sign and the repayment by e-Mandate.</p>'),
    dict(cat='What the customer may ask', q='Can a customer who was rejected apply again?',
         alt=['reapply', 'apply again', 'after rejection', 'new application'],
         a='<p>Yes. After a rejection, when the customer logs in again the Curated offers screen shows a <b>fresh product card</b> so '
           'they start a new application rather than continuing the rejected one.</p>',
         src=[DBRD]),
    dict(cat='What the customer may ask', q='Can the customer resume an application left half way?',
         alt=['resume application', 'continue later', 'login again', 'where did i stop'],
         a='<p>Yes – <b>Login / Resume your application</b> on the landing page, with the same MF-linked mobile number and an OTP. '
           'The application continues from where it stopped, as long as it has not gone INACTIVE or been rejected.</p>'),

    # ---------------------------------------------------------------- Troubleshooting
    dict(cat='When something goes wrong', q='MF Central says no data for the PAN and mobile combination',
         alt=['no data available', 'portfolio not found', 'pan and mobile not linked', 'no funds found', 'mf central no data'],
         a='<p>MF Central looks up the portfolio by <b>PAN + the mobile number registered in the folios</b>. If the customer used a '
           'different number, or the folios carry another number, nothing comes back. Ask them to try the number registered with the '
           'AMC / registrar, or to get the folio contact details updated first.</p>',
         src=[PRD]),
    dict(cat='When something goes wrong', q='The customer did not receive the OTP',
         alt=['otp not received', 'no otp', 'sms not coming', 'otp delay'],
         a='<p>Wait for the 30-second timer and use <b>Resend</b> – three resends are allowed, then a 15-minute block. Check that the '
           'number is the MF-linked one and that DND or a poor network is not holding the SMS. For the pledge OTP the sender is the '
           '<b>registrar</b>, not SCCL, and it goes to the folio’s registered number.</p>'),
    dict(cat='When something goes wrong', q='The e-Sign or the e-Mandate failed',
         alt=['esign failed', 'e-mandate failed', 'nach failed', 'agreement not signed', 'mandate error'],
         a='<p>Both are third-party steps – e-Sign through <b>Digio</b> and the e-Mandate through <b>NPCI</b>. The customer can retry '
           'from the same screen. If it keeps failing, note the LAN, the step and the time; the call and its response are in the '
           'server log and Ops can trace them.</p>'),
    dict(cat='When something goes wrong', q='The customer says the credit limit is too low',
         alt=['limit is low', 'less amount', 'why so little', 'expected more'],
         a='<p>Walk them through <b>How is it calculated</b>: the non-eligible schemes are left out, and the eligible ones carry '
           '45% (equity) or 75% (debt). If they have bought more units since, <b>Refresh portfolio</b> pulls a fresh CAS from MF Central '
           'and the limit is worked out again.</p>',
         src=[CALC]),
]


def build(ROOT, LOGO, CONTACT, html, json, os):
    """Writes knowledge.html. Called from build_pages.py with the helpers it already has."""
    import re
    strip = lambda h: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', h)).strip()

    data, groups = [], {c: [] for c, _ in CATS}
    for i, e in enumerate(KB):
        links = e.get('src') or []
        data.append({'i': i, 'cat': e['cat'], 'q': e['q'], 'alt': e.get('alt', []),
                     'text': strip(e['a']), 'a': e['a'], 'tbc': bool(e.get('tbc')),
                     'src': [{'l': l, 'h': h} for l, h in links]})
        srcs = ''.join(f'<a class="kb-src" href="{h}">{html.escape(l)} \u2197</a>' for l, h in links)
        groups[e['cat']].append(
            f'<details class="kb-item" id="q{i}"><summary>{html.escape(e["q"])}'
            + ('<span class="kb-tbc">to be confirmed</span>' if e.get('tbc') else '')
            + f'</summary><div class="kb-ans">{e["a"]}'
            + (f'<p class="kb-srcs">{srcs}</p>' if srcs else '') + '</div></details>')

    secs, nav = [], []
    for n, (cat, blurb) in enumerate(CATS, 1):
        items = groups[cat]
        if not items:
            continue
        cid = 'c%d' % n
        nav.append(f'<a class="kb-navchip" href="#{cid}">{html.escape(cat)} <i>{len(items)}</i></a>')
        secs.append(f'<section class="kb-sec" id="{cid}"><h2>{html.escape(cat)}</h2>'
                    f'<p class="kb-blurb">{html.escape(blurb)}</p>{"".join(items)}</section>')

    # the questions offered under the box before anything is typed
    chips = ['How is the credit limit worked out?', 'What is the processing fee?', 'What is the minimum credit limit?',
             'What are the steps of the journey?', 'How long is an OTP valid and how many times can it be resent?',
             'Who can apply – what is the age limit?', 'What is LTV and what are the percentages?',
             'Which products are offered?']
    chip_html = ''.join('<button type="button" class="kb-chip">%s</button>' % html.escape(c) for c in chips)

    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="kb-wrap">'
        '<p class="home-kicker">Shriram Credit \u00b7 Loan Against Mutual Funds</p>'
        '<h1>LAMF knowledge base</h1>'
        '<p class="kb-sub">For the team on a call. Type the question the way the customer asked it \u2013 '
        'spelling mistakes and short forms are fine \u2013 and the answer comes up with the page where the detail lives. '
        'Everything below is written from the PRD, the BRDs and the live journey; where something is not settled yet it '
        'says <b>to be confirmed</b> instead of guessing.</p>'
        '<div class="kb-ask">'
        '<div class="kb-box"><span class="kb-ico">\u2315</span>'
        '<input type="search" id="kb-q" autocomplete="off" placeholder="Ask anything \u2013 what is the minimum amount, how is the limit calculated, otp rules\u2026" '
        'aria-label="Ask the knowledge base">'
        '<button type="button" id="kb-go">Ask</button></div>'
        '<div class="kb-sugg" id="kb-sugg" hidden></div>'
        f'<div class="kb-chips" id="kb-chips">{chip_html}</div>'
        '<div class="kb-out" id="kb-out"></div>'
        '</div>'
        f'<nav class="kb-nav">{"".join(nav)}</nav>'
        + ''.join(secs) +
        '<p class="kb-foot">Can\u2019t find it, or an answer is out of date? Tell the owner \u2013 the question is added here so the '
        'next person on the call has it. Nothing on this page is generated by a language model: every answer is written and '
        'reviewed in <code>tools/knowledge.py</code>.</p>'
        '</main>'
        '<script>window.KB = ' + json.dumps(data) + ';</script>'
        '<script src="assets/kb.js"></script>')

    page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>LAMF \u2013 Knowledge base</title>\n'
            '<link rel="stylesheet" href="assets/lamf.css">\n</head>\n'
            '<body class="page-screens page-kb">' + body + CONTACT +
            '<script src="assets/review.js"></script>\n</body>\n</html>\n')
    with open(os.path.join(ROOT, 'knowledge.html'), 'w') as f:
        f.write(page)
    print('knowledge.html written (%d answers in %d categories)'
          % (len(KB), len([c for c, _ in CATS if groups[c]])))
