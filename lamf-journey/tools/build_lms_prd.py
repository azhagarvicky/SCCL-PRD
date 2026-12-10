# Builds LMS_PRD.html – the LMS Product Requirements Document, in the same format as the LOS PRD (build_prd.py, DISC-536):
# Module → Sl. No (one row per screen) → field-by-field specification with screenshots, Screen Content, Data Points and Status.
# Written from the owner's UAT screenshots of the LMS; the screenshots are taken from the LMS prototype (sample data only) by
# tools/lms_prd_shots.js → prd-assets/lms/*.png. Run: python3 tools/build_lms_prd.py (build_pages.py also runs it).
# Status: YTS / WIP / Completed – a row becomes Completed only when the owner confirms it (DISC-086); a Completed row is frozen.
import os, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPDATED = datetime.datetime.now().strftime('%d-%m-%Y %H:%M')


# ---- helpers (same as the LOS PRD) ----------------------------------------------------------------------------------------
def spec(**kw):
    order = ['Field Name', 'Field Type', 'Minimum Character', 'Maximum Character', 'Value Type', 'Input Value format',
             'Prefilled Value', 'Action', 'Condition', 'Validation', 'Note']
    rows = []
    for label in order:
        key = label.replace(' ', '_')
        if kw.get(key):
            v = kw[key]
            if isinstance(v, list):
                v = '<ul>' + ''.join(f'<li>{x}</li>' for x in v) + '</ul>'
            rows.append(f'<p><b>{label}:</b> {v}</p>')
    return '<div class="spec">' + ''.join(rows) + '</div>'


def screen_content(items):
    rows = ''.join(f'<li><b>{k}:</b> {v}</li>' for k, v in items)
    return f'<div class="spec"><p><b>Screen Content:</b></p><ul class="content-list">{rows}</ul></div>'


def data_points(html_):
    out = []
    for seg in html_.split('<br>'):
        m = re.match(r'^([^:<]{1,60}):(?:\s+(.*))?$', seg, re.S)
        out.append(f'<b>{m.group(1)}:</b> {m.group(2) or ""}' if m else seg)
    return '<br>'.join(out)


def pend(*ids):
    js = ("var t=document.getElementById('{p}');if(t){{t.scrollIntoView({{behavior:'smooth',block:'center'}});"
          "t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}}return false")
    return ' '.join(f'<a class="pend-ref" href="#{p}" onclick="{js.format(p=p)}" title="Open pending clarification {p}">Pending · {p}</a>' for p in ids)


def img(src):
    return f'<img src="prd-assets/lms/{src}.png" alt="">'


def states(*pairs):
    return ''.join(f'<figure class="state">{img(src)}<figcaption>{cap}</figcaption></figure>' for src, cap in pairs)


YTS, WIP, DONE = 'YTS', 'WIP', 'Completed'
OK = WIP
TAG = {YTS: 'yts', WIP: 'wip', DONE: 'ok'}
RED = ' When an error is shown for this field, its border turns red.'
TS = 'DD-MMM-YYYY; HH:MM:SS'

# ---- PRD content ------------------------------------------------------------------------------------------------------------
MODULES = [
 {
  'title': 'Module 1 – Login',
  'screens': 'Login · Login – OTP · OTP mail',
  'rows': [
    {
      'sl': '1', 'shot': img('l01-login'),
      'func': 'LMS user entering the SCCL mail ID to log in',
      'desc': ('<p>The LMS opens on the Login page: the left half shows the product message, four feature lines and a preview of the LMS; '
               'the right half shows the Login card. Only the LMS users can log in – Maker (opsmaker@shriramcredit.in), Checker '
               '(opschecker@shriramcredit.in) and Admin (azhagarsamy.s@shriramcredit.in).</p>'
               + screen_content([
                   ('Heading', '“Experience the simplicity of managing secured lending”'),
                   ('Feature lines', '“Custom loan products with 30+ configurable parameters” · “Real-time collateral tracking with automated risk alerts and thresholds” · “Flexible digital, manual, and partner-assisted loan application workflows” · “Role-based access with audit-ready security and governance controls”'),
                   ('Card title', '“Login”'), ('Field label', '“Email ID”'), ('Placeholder', '“abc@shriramcredit.in”'), ('CTA', '“Send OTP”'),
                   ('Validation messages', '“Please enter your email ID.” · “Please enter a valid Shriram Credit email ID (@shriramcredit.in).” · “This email ID does not have access to the LMS.” ' + pend('LP-01')),
               ])),
      'data': f'Email ID: opsmaker@shriramcredit.in<br><br>Send OTP clicked on:<br>{TS}',
      'status': WIP,
      'fields': [
        (img('l01-mail'), spec(Field_Name='Email ID', Field_Type='Text Field', Maximum_Character='120 Char', Value_Type='User inputs',
            Input_Value_format='Mail ID ending with @shriramcredit.in (not case sensitive)',
            Action='User enters the SCCL mail ID.',
            Validation=['“Please enter your email ID.” – Send OTP clicked with the field empty',
                        '“Please enter a valid Shriram Credit email ID (@shriramcredit.in).” – not a valid @shriramcredit.in mail ID',
                        '“This email ID does not have access to the LMS.” – an SCCL mail ID that is not an LMS user ' + pend('LP-01')]) + '<p>' + RED + '</p>', OK),
        (states(('l01-err-empty', 'Empty mail ID'), ('l01-err-bad', 'Not an SCCL mail ID'), ('l01-err-none', 'SCCL mail ID without LMS access')),
         spec(Field_Name='Validation message', Field_Type='Text (red, below the field)', Action='Shown on Send OTP; cleared as soon as the user types again.'), OK),
        (img('l01-send'), spec(Field_Name='Send OTP', Field_Type='CTA (Button)',
            Action='Validates the mail ID; when valid, sends a 6-digit OTP to that mail ID and opens the Login – OTP screen.'), OK),
      ],
    },
    {
      'sl': '2', 'shot': img('l02-otp'),
      'func': 'LMS user entering the 6-digit OTP received on the mail ID',
      'desc': ('<p>The Login card changes to the OTP step and shows the mail ID the OTP was sent to.</p>'
               + screen_content([
                   ('Back', '← (returns to Login)'), ('Title', '“Login”'), ('Sent message', '“6-digit OTP has been sent to your Email Id” followed by the mail ID in quotes'),
                   ('OTP boxes', '6 single-digit boxes'), ('Resend line', '“Didn’t receive OTP?” with a 30-second timer (0:29 … 0:01), then “Resend OTP” ' + pend('LP-02')),
                   ('CTA', '“Submit”'), ('Validation messages', '“Please enter the 6-digit OTP.” · “Please enter the correct OTP.”'),
               ])),
      'data': f'OTP entered: 6 digit numeric<br><br>OTP verified:<ul><li>Yes</li><li>No</li></ul><br>Logged in on:<br>{TS}',
      'status': WIP,
      'fields': [
        (img('l02-back'), spec(Field_Name='← Back', Field_Type='Icon', Action='Returns to the Login screen.'), OK),
        (img('l02-boxes'), spec(Field_Name='OTP', Field_Type='6 single-digit boxes', Minimum_Character='6', Maximum_Character='6', Value_Type='User inputs',
            Input_Value_format='Numeric only',
            Action='Typing a digit moves to the next box; Backspace moves back; a pasted 6-digit OTP fills all boxes.'), OK),
        (img('l02-timer'), spec(Field_Name='Resend OTP', Field_Type='Timer, then link',
            Action='A 30-second timer runs; then “Resend OTP” sends a new OTP and restarts the timer. ' + pend('LP-02')), OK),
        (states(('l02-err-short', 'Fewer than 6 digits'), ('l02-err-wrong', 'Wrong OTP – boxes and digits turn red')),
         spec(Field_Name='Submit', Field_Type='CTA (Button)',
            Action='Verifies the OTP. Correct OTP → the user lands on the Dashboard.',
            Validation=['“Please enter the 6-digit OTP.” – fewer than 6 digits', '“Please enter the correct OTP.” – wrong OTP; the boxes turn red'],
            Note='Prototype OTP: 000000.'), OK),
      ],
    },
    {
      'sl': '3', 'shot': img('l03-mail'),
      'func': 'OTP mail received by the LMS user',
      'desc': ('<p>The system sends the OTP mail to the entered mail ID.</p>'
               + screen_content([('From', 'noreply@shriramcredit.in'), ('Band', '“E-Mail Verification”'), ('Body', 'the 6-digit OTP, a disclaimer and the © footer')])),
      'data': f'Mail sent to: the entered mail ID<br><br>Sent on:<br>{TS}',
      'status': WIP,
    },
  ],
 },
 {
  'title': 'Module 2 – Dashboard',
  'screens': 'Dashboard · Left menu · Profile pop-up',
  'rows': [
    {
      'sl': '4', 'shot': img('l04-dashboard'),
      'func': 'LMS user viewing the portfolio dashboard after login',
      'desc': ('<p>Every LMS user lands on the Dashboard after login. All values in the prototype are sample values.</p>'
               + screen_content([
                   ('Top bar', '“Last Updated: DD-MM-YYYY HH:MM:SS” (stays on top while scrolling)'),
                   ('Sections', '“Top level KPIs” · “Risk Snapshot” · “Utilization” · “Collections” (with “Coming Soon” cards) · “Top 10 Holdings” · “Top 10 LSPs”'),
               ])),
      'data': 'Dashboard data as on: Last Updated date and time',
      'status': WIP,
      'fields': [
        (img('l04-kpis'), spec(Field_Name='Top level KPIs', Field_Type='Cards with sparklines',
            Action='Each card shows the value, MTD and MoM change; hovering the sparkline shows the date and value.'), OK),
        (states(('l04-menu', 'Collapsed (default)'), ('l04-menu-wide', 'Expanded')), spec(Field_Name='Left menu', Field_Type='Navigation',
            Action='Dashboard, Products, Loans (Active, Inactive, Draft, Submitted, Closed, Rejected), Collaterals, Clients, Approvals, Disbursement Management, Reports, Settings. The arrow expands / collapses the menu; the open page is highlighted. A page not built yet opens the common Work in progress page.'), OK),
        (img('l04-profile'), spec(Field_Name='Profile pop-up', Field_Type='Pop-up',
            Action='The profile icon opens the user’s name and mail ID and “Logout”; each row is greyed on hover; Logout returns to the Login page.'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 3 – Products',
  'screens': 'Products list · Select security · Product details (Active / Inactive / In Review) · Update Access Policy',
  'rows': [
    {
      'sl': '5', 'shot': img('l05-products'),
      'func': 'LMS user viewing the list of loan products',
      'desc': ('<p>Menu Products opens the list of every loan product, newest first.</p>'
               + screen_content([('Title', '“Products”'), ('CTA', '“+ Create a new product”'),
                   ('Columns', '“Code” · “Loan Product” · “Status” · “Validity” · “Sanction Amount” · “Rate of Interest” · “Processing Fee”'),
                   ('Status values', '“Draft” (grey) · “In Review” (orange) · “Active” (green) · “Inactive” (red)'),
                   ('Pager', '“Showing 1 - 10 items” · “10 rows/page” · ‹ ›')])),
      'data': 'Code: LAMF20261103<br>Loan Product: TEST Product SCCL<br>Status: Draft / In Review / Active / Inactive<br>Validity: DD/MM/YYYY - DD/MM/YYYY<br>Sanction Amount: ₹min - ₹max<br>Rate of Interest: min% - max%<br>Processing Fee: min - max (₹ or %)',
      'status': WIP,
      'fields': [
        (img('l05-head'), spec(Field_Name='Product list columns', Field_Type='Table',
            Action='Code = LAMF + year (4 digits) + month (2 digits) + running number of the product in that month (2 digits, 3 after 99); Loan Product = the name entered (hover shows the full name); Validity = the dates chosen; Sanction Amount, Rate of Interest, Processing Fee = the min – max set in Terms (“-” until set).',
            Condition='A Draft row opens Create a Product at its step; an In Review / Active / Inactive row opens the product details page.'), OK),
        (states(('l05-new', 'Default'), ('l05-new-hover', 'Hover – light blue-grey background')), spec(Field_Name='+ Create a new product', Field_Type='CTA (Link)',
            Action='Opens the Select security pop-up.'), OK),
        (img('l05-pager'), spec(Field_Name='Pager', Field_Type='Pagination', Action='10 rows per page; ‹ › move between pages (disabled when there is no other page).'), OK),
      ],
    },
    {
      'sl': '6', 'shot': img('l06-security'),
      'func': 'LMS user choosing the security type of the new product',
      'desc': ('<p>The Select security pop-up opens over the Products list.</p>'
               + screen_content([('Title', '“Select security”'), ('Options', '“Loan Against Mutual Funds” (selected by default) · “Loan Against Shares”'), ('CTAs', '“Cancel” · “Confirm”'), ('Close', '⊗')])),
      'data': 'Security type:<ul><li>Loan Against Mutual Funds</li><li>Loan Against Shares</li></ul>',
      'status': WIP,
      'fields': [
        (img('l06-modal'), spec(Field_Name='Security type', Field_Type='Radio buttons', Prefilled_Value='Loan Against Mutual Funds',
            Action='Confirm with Loan Against Mutual Funds opens Create a Product (Module 4). Cancel / ⊗ / a click outside / Esc closes the pop-up.',
            Note='Loan Against Shares is not built yet in the prototype.'), OK),
      ],
    },
    {
      'sl': '7', 'shot': img('l07-active'),
      'func': 'LMS user viewing an Active product',
      'desc': ('<p>The product details page of an Active product.</p>'
               + screen_content([('Header', 'Product name, status pill “Active”, “Validity: DD/MM/YYYY - DD/MM/YYYY”, description'),
                   ('Tabs', '“Product Details” · “Documents”'),
                   ('Product Details card', '“Disbursement Type” · “Sanction Amount” · “Rate of Interest” · “Tenure” · “Processing Fee” · “Maximum Mandate Amount” · “Repayment Type” · “Repayment Frequency” · “Collection of PF” · “Access Policy”'),
                   ('KYC Requirements card', '“Bank” · “Personal Details” · “Phone” · “Email” · “PAN” · “Aadhaar” · “Photo”'),
                   ('Charges card', '“Renewal Charges” · “Bounce Charges” · “Penal Charges” · “Liquidation Charges” · “Prepayment Charges” · “Bank Mandate Swap Charges”'),
                   ('Documents tab', '“No preview documents available”'), ('Menu', '≡ → “Update Access Policy”')])),
      'data': 'All values as set in Create a Product (Module 4)',
      'status': WIP,
      'fields': [
        (img('l07-tabs'), spec(Field_Name='Product Details / Documents', Field_Type='Tabs', Prefilled_Value='Product Details',
            Action='Switches between the product details and its documents (“No preview documents available” when there are none).'), OK),
        (img('l07-menu'), spec(Field_Name='≡ Menu', Field_Type='Icon (menu)', Action='Opens “Update Access Policy”.',
            Condition='Clickable only for an Active product; grey and not clickable for Inactive and In Review. “Update Access Policy” is enabled for the OPS Checker (who enables the approved product for SCCL LOS); for an OPS Maker it is grey.'), OK),
        (states(('l16-policy-all', 'New product – every LSP off'), ('l16-policy-los', 'SCCL LOS switched on – listed first')),
         spec(Field_Name='Update Product Access Policy', Field_Type='Pop-up with toggles',
            Action='Lists the LSPs (Quicklend, Test, LARK, Liquify, SCCL LOS, Forward Wealth) with an access toggle each; a toggle saves at once; LSPs with access are listed first. Cancel / ⊗ closes.',
            Condition='Switched on by the OPS Checker after approving the product. SCCL LOS on → the product is offered on the LOS Curated offers page: Interest Rate and Tenure from the product, Credit Limit and Processing Fee calculated by the LOS (INT-L01).'), OK),
      ],
    },
    {
      'sl': '7.1', 'shot': img('l07-inactive'),
      'func': 'LMS user viewing an Inactive product',
      'desc': '<p>Same page as Sl. No 7 with the red “Inactive” pill; the ≡ menu is grey and cannot be clicked; no Reject / Approve bar.</p>',
      'data': 'Status: Inactive', 'status': WIP,
    },
    {
      'sl': '7.2', 'shot': img('l07-inreview'),
      'func': 'LMS user viewing a product In Review',
      'desc': '<p>Same page as Sl. No 7 with the orange “In Review” pill and the Reject / Approve bar at the bottom (only for In Review). For a new product the change request block is shown on top (Sl. No 14).</p>',
      'data': 'Status: In Review', 'status': WIP,
      'fields': [
        (img('l07-inreview-foot'), spec(Field_Name='Reject / Approve', Field_Type='CTA (Buttons)', Condition='Shown only for In Review; greyed for the user who raised the request (Sl. No 14); active for a Checker / Admin (Sl. No 15).'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 4 – Create a Product',
  'screens': 'Step 1 Product Details · 2 Disbursement Type · 3 Terms · 4 Charges · 5 Collections · 6 KYC',
  'rows': [
    {
      'sl': '8', 'shot': img('l08-step1'),
      'func': 'Maker entering the product name, description and validity',
      'desc': ('<p>Create a Product opens on step 1. The six steps are listed on the left; a finished step shows a blue tick and can be opened again.</p>'
               + screen_content([('Header', '“← Create a Product” and the draft status “Cannot Save Draft” / “Draft Saved”'),
                   ('Steps', '“Product Details” · “Disbursement Type” · “Terms” · “Charges” · “Collections” · “KYC”'),
                   ('Fields', '“Name of the Product” · “Description of the Product” (placeholder “Ex. Product Quicklend”) · “Valid From” · “Valid Till”'),
                   ('Link', '“Product Access Policy for LSPs” “Update”'), ('CTA', '“Next”'), ('Validation message', '“Product name is missing”')])),
      'data': 'Name of the Product: TEST Product SCCL<br>Description of the Product: This is Testing Creation<br>Valid From: DD/MM/YYYY<br>Valid Till: DD/MM/YYYY<br><br>Draft saved on:<br>' + TS,
      'status': WIP,
      'fields': [
        (img('l08-steps'), spec(Field_Name='Steps', Field_Type='Step list',
            Action='The open step has a blue border; a finished step shows a blue tick; finished steps and the next one can be clicked.'), OK),
        (states(('l08-nodraft', 'Before the first save'), ('l08-draft', 'After Next on step 1')), spec(Field_Name='Draft status', Field_Type='Text with cloud icon',
            Action='“Cannot Save Draft” until the product is first saved (and when a step has errors); “Draft Saved” after each saved step.'), OK),
        (img('l08-err-name'), spec(Field_Name='Name of the Product', Field_Type='Text Field', Maximum_Character='80 Char', Value_Type='User inputs',
            Input_Value_format='Letters, numbers and special characters',
            Validation=['“Product name is missing” – Next clicked with the name empty (shown next to the label)']), OK),
        ('', spec(Field_Name='Description of the Product', Field_Type='Text Field', Maximum_Character='200 Char', Value_Type='User inputs',
            Input_Value_format='Letters, numbers and special characters', Note='Not mandatory. Shown under the validity on the product page.'), OK),
        (img('l08-dates'), spec(Field_Name='Valid From / Valid Till', Field_Type='Date pickers', Input_Value_format='DD/MM/YYYY',
            Prefilled_Value='Valid From = today; Valid Till = today + 10 years'), OK),
        (states(('l08-policy', 'Link'), ('l08-policy-pop', 'Pop-up')), spec(Field_Name='Product Access Policy for LSPs – Update', Field_Type='Link → pop-up',
            Action='Opens Update Product Access Policy with every LSP off (same pop-up as Sl. No 7).'), OK),
        ('', spec(Field_Name='Next', Field_Type='CTA (Button)',
            Action='Saves the product as a Draft – the first time it gets the next product code – and opens step 2.',
            Note='← Create a Product returns to Products and keeps what was typed in a saved draft.'), OK),
      ],
    },
    {
      'sl': '9', 'shot': img('l09-step2'),
      'func': 'Maker choosing the disbursement type',
      'desc': ('<p>Step 2 – one disbursement type per product.</p>'
               + screen_content([('Options', '“Revolving Overdraft” (default) · “Single Disbursement” · “Multiple Disbursement”, each with (i)'),
                   ('Info pop-ups', '“Withdrawal limit is restored when paid back” · “Entire sanction amount is disbursed at once and withdrawal limit is not restored on repayment” · “Sanction amount is disbursed multiple times and withdrawal limit is not restored on repayment”')])),
      'data': 'Disbursement Type:<ul><li>Revolving Overdraft</li><li>Single Disbursement</li><li>Multiple Disbursement</li></ul>',
      'status': WIP,
      'fields': [
        (img('l09-radios'), spec(Field_Name='Disbursement Type', Field_Type='Radio buttons', Prefilled_Value='Revolving Overdraft'), OK),
        (states(('l09-info-ro', 'Revolving Overdraft'), ('l09-info-single', 'Single Disbursement'), ('l09-info-multi', 'Multiple Disbursement')),
         spec(Field_Name='(i)', Field_Type='Icon → info pop-up', Action='Opens the explanation of that type; a click outside or Esc closes it; it does not change the selection.'), OK),
      ],
    },
    {
      'sl': '10', 'shot': img('l10-terms'),
      'func': 'Maker entering the sanction amount, rate of interest, tenure and processing fee ranges',
      'desc': ('<p>Step 3 – every value is entered as a minimum and a maximum.</p>'
               + screen_content([('Rows', '“Sanction Amount” “Set minimum and maximum sanction amount” · “Rate of Interest” “Set minimum and maximum rate of interest” · “Tenure” “Set minimum and maximum tenure (in months)” · “Processing Fee” “Set the minimum and maximum PF”'),
                   ('Placeholders', '“Ex. 1Cr” · “Ex. 2Cr” · “Ex. 9.49” · “Ex. 10.59” · “Ex. 3 months” · “Ex. 36 months” · “Type months and press Enter” · “Type here”'),
                   ('Validation messages', '“Minimum sanction amount is missing” · “Minimum rate of interest is missing” · “Minimum tenure is missing” · “Minimum processing fee is missing” (“Maximum … is missing” and “Tenure is missing” ' + pend('LP-03') + ')')])),
      'data': 'Sanction Amount: ₹10,000 - ₹2,00,00,000<br>Rate of Interest: 11% - 11%<br>Tenure type: Range / Discrete<br>Tenure: 12 - 36 months, or 12, 24, 36<br>Processing Fee: ₹1,499 - 1%',
      'status': WIP,
      'fields': [
        (img('l10-row1'), spec(Field_Name='Sanction Amount – MIN / MAX', Field_Type='Number fields (₹)', Value_Type='User inputs', Input_Value_format='Numeric',
            Validation=['“Minimum sanction amount is missing” / “Maximum sanction amount is missing”']), OK),
        (img('l10-row2'), spec(Field_Name='Rate of Interest – MIN / MAX', Field_Type='Number fields (%)', Value_Type='User inputs', Input_Value_format='Numeric with decimals',
            Validation=['“Minimum rate of interest is missing” / “Maximum rate of interest is missing”']), OK),
        (states(('l10-tenure-open', 'Tenure type list'), ('l10-row3', 'Range – MIN / MAX months'), ('l10-discrete', 'Discrete – months as chips')),
         spec(Field_Name='Tenure', Field_Type='Drop-down + fields', Prefilled_Value='Range',
            Action='Range: MIN and MAX months – the LOS offers every month in between. Discrete: type a month and press Enter to add it as a chip (⊗ or Backspace removes; numbers only, no duplicates) – the LOS offers only these months.',
            Validation=['“Minimum tenure is missing” / “Maximum tenure is missing” (Range)', '“Tenure is missing” (Discrete, no month added) ' + pend('LP-03')]), OK),
        (img('l10-row4'), spec(Field_Name='Processing Fee – Min / Max', Field_Type='Drop-down (₹ / %) + number field', Prefilled_Value='₹',
            Validation=['“Minimum processing fee is missing” / “Maximum processing fee is missing”']), OK),
        (img('l10-terms-err'), spec(Field_Name='Next', Field_Type='CTA (Button)',
            Action='Moves to step 4 only when every box is filled; empty boxes get a red border and the message under their row.'), OK),
      ],
    },
    {
      'sl': '11', 'shot': img('l11-charges'),
      'func': 'Maker entering the charges',
      'desc': ('<p>Step 4 – every charge is mandatory; 0 is accepted.</p>'
               + screen_content([('Fields', '“Renewal Charges” (in INR, “Ex. 1000”) · “Bounce Charges” (in INR, “Ex. 100”) · “Bank Mandate Swap Charges” (in INR, “Ex. 1000”) · “Penal Charges” (% of defaulted amount, “Ex. 2”) · “Liquidation Charges” (% of sale value, “Ex. 2”) · “Prepayment Charges” (% of principal outstanding, “Ex. 2”)'),
                   ('Validation messages', '“Renewal charge is missing” · “Bounce charge is missing” · “Bank mandate swap is missing” · “Penal charge is missing” · “Liquidation charge is missing” · “Prepayment charge is missing”')])),
      'data': 'Renewal Charges: ₹999<br>Bounce Charges: ₹100<br>Bank Mandate Swap Charges: ₹250<br>Penal Charges: 36%<br>Liquidation Charges: 0%<br>Prepayment Charges: 0%',
      'status': WIP,
      'fields': [
        (states(('l11-charges-err', 'Next with empty fields'), ('l11-cannot', 'Draft status with errors')), spec(Field_Name='Charge fields', Field_Type='Number fields',
            Value_Type='User inputs', Input_Value_format='Numeric (₹ for the INR charges, % for the others)',
            Validation=['The field’s “… is missing” message under its label; the header shows “Cannot Save Draft”']), OK),
      ],
    },
    {
      'sl': '12', 'shot': img('l12-collections'),
      'func': 'Maker setting the mandate, repayment and processing fee collection',
      'desc': ('<p>Step 5.</p>'
               + screen_content([('Sections', '“Maximum amount for mandate” · “Repayment” (“Type”, “Frequency”) · “Processing Fee”'),
                   ('Options', '“Sanction Amount” / “Multiple of Loan Amount” / “Absolute Value” · “Fully Amortized” · “Balloon Type” · “Monthly” + “Date” · “1st Disbursement” / “1st Collection”'),
                   ('Validation messages', '“Maximum Mandate Amount is missing” · “Required Field” (Type) · “Required field” (Frequency)')])),
      'data': 'Maximum amount for mandate: Sanction Amount / N time(s) of Sanction amount / ₹ amount<br>Repayment Type: Fully Amortized, Balloon Type<br>Repayment Frequency: 5th, Monthly<br>Collection of PF: 1st Disbursement / 1st Collection',
      'status': WIP,
      'fields': [
        (states(('l12-collections-err', 'Next with empty fields'), ('l12-absolute', 'Absolute Value')), spec(Field_Name='Maximum amount for mandate', Field_Type='Drop-down + amount field',
            Prefilled_Value='Sanction Amount ' + pend('LP-04'),
            Action='Multiple of Loan Amount → “Enter the Amount” (Ex. 2X); Absolute Value → ₹ amount (Ex. ₹2,00,000).',
            Validation=['“Maximum Mandate Amount is missing”']), OK),
        (img('l12-filled'), spec(Field_Name='Repayment – Type', Field_Type='Check boxes', Action='Fully Amortized and / or Balloon Type (shown as “Interest Only” on the product page and in the LOS).',
            Validation=['“Required Field” – none ticked']), OK),
        (img('l12-days-open'), spec(Field_Name='Repayment – Frequency', Field_Type='Check box + day picker', Input_Value_format='1st – 28th ' + pend('LP-04'),
            Validation=['“Required field” – Monthly not ticked or no date chosen']), OK),
        ('', spec(Field_Name='Processing Fee', Field_Type='Radio buttons', Prefilled_Value='1st Disbursement', Action='When the processing fee is collected: 1st Disbursement or 1st Collection.'), OK),
      ],
    },
    {
      'sl': '13', 'shot': img('l13-kyc'),
      'func': 'Maker choosing the KYC requirements and submitting the product',
      'desc': ('<p>Step 6 – the last step; the button reads Submit.</p>'
               + screen_content([('Options', '“PAN” · “Aadhaar” (ticked, cannot be changed) · “Liveness”'), ('CTA', '“Submit”'), ('Toast', '“Product creation successful”')])),
      'data': f'Liveness required:<ul><li>Yes</li><li>No</li></ul><br>Submitted on:<br>{TS}',
      'status': WIP,
      'fields': [
        (img('l13-kyc-list'), spec(Field_Name='KYC requirements', Field_Type='Check boxes', Prefilled_Value='PAN and Aadhaar ticked and locked'), OK),
        (states(('l13-toast', 'Toast'), ('l13-products-inreview', 'Products list after Submit')), spec(Field_Name='Submit', Field_Type='CTA (Button)',
            Action='Shows “Product creation successful”, sets the product In Review, raises a “Product creation” change request (Request ID) for approval and returns to Products.'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 5 – Approvals',
  'screens': 'Change request on the product page (maker) · Approvals list · Checker approval',
  'rows': [
    {
      'sl': '14', 'shot': img('l14-maker-view'),
      'func': 'Maker viewing the product sent for approval',
      'desc': ('<p>A submitted product shows its change request on top. The maker cannot approve their own request.</p>'
               + screen_content([('Change block', '“Change: Product Creation” · “Request ID: <10 letters>” · “Initiated By: <name>” · “Initiated On: DD/MM/YYYY”'),
                   ('Bar', '“Reject” · “Approve” (greyed) · “Maker cannot check”')])),
      'data': 'Request ID: tnBtVbQKpQvU<br>Initiated By: Ops Maker<br>Initiated On: DD/MM/YYYY',
      'status': WIP,
      'fields': [
        (img('l14-change'), spec(Field_Name='Change: Product Creation', Field_Type='Text block', Action='Request ID, who raised it and when.'), OK),
        (img('l14-maker-foot'), spec(Field_Name='Reject / Approve', Field_Type='CTA (Buttons)', Condition='Greyed for the user who raised the request, with the yellow bar “Maker cannot check”.'), OK),
      ],
    },
    {
      'sl': '15', 'shot': img('l15-all'),
      'func': 'Checker / Admin viewing the change requests waiting for approval',
      'desc': ('<p>Menu Approvals.</p>'
               + screen_content([('Tabs', '“My Pending Approvals” · “All Approvals”'), ('Empty', '“No actions pending for your approval”'),
                   ('Columns', '“Date of Change” · “Change Type” · “Details” (Product / ID chips) · “Permitted Roles” (Ops_L2, Ops_L3, Admin, UpdateProductCreationTasks) · “Initiated By”')])),
      'data': 'Date of Change: DD/MM/YYYY<br>Change Type: Product creation<br>Product: TEST Product SCCL<br>ID: LAMF20261103<br>Initiated By: Ops Maker',
      'status': WIP,
      'fields': [
        (states(('l15-pending-empty', 'Maker – nothing to approve'), ('l15-pending', 'Checker – request waiting')), spec(Field_Name='My Pending Approvals', Field_Type='Tab',
            Condition='Lists the requests the logged-in Checker / Admin can approve – never their own; a Maker sees “No actions pending for your approval”.'), OK),
        (img('l15-filter'), spec(Field_Name='Change Type filter', Field_Type='Filter list (check boxes)', Prefilled_Value='All ticked',
            Action='All, Product creation, Loan account opening, Loan lodgement, Disbursement, Foreclosure, Physical loan agreement, Physical mandate, Upsert asset ltv bulk, Upsert asset ltv, Pledging, Pledge release, Liquidation, Loan roi change, Loan email change, Loan mobile change, Update correspondence address, Loan transaction review, Collateral sale price confirmation. Unticking hides that type; All ticks / clears every type.',
            Note='Permitted Roles filter icon: clickable, opens the Work in progress page until its list is shared ' + pend('LP-05')), OK),
        ('', spec(Field_Name='Product creation', Field_Type='Link', Action='Opens the request – the product page with the change block (Sl. No 16).'), OK),
      ],
    },
    {
      'sl': '16', 'shot': img('l16-checker'),
      'func': 'Checker approving the new product',
      'desc': ('<p>The checker opens the request from Approvals (or the product page) and approves it.</p>'
               + screen_content([('Upload', '“Upload a file” · “Drop files here or click” · “PDF, PNG or JPG. Max 5MB”'), ('Note', '“Add a note”'),
                   ('CTAs', '“Reject” · “Approve”'), ('Validation message', '“Note is required”'),
                   ('Confirmation pop-up', '“This action is irreversible. Are you sure you want to proceed?” · “No” · “Yes”'), ('Toast', '“Approved successfully”')])),
      'data': f'Note: Test Approved<br>File: PDF / PNG / JPG (optional)<br>Approved by: Ops Checker<br>Approved on:<br>{TS}<br><br>Status after approval: Active',
      'status': WIP,
      'fields': [
        (img('l16-upload-note'), spec(Field_Name='Upload a file', Field_Type='File drop / click', Input_Value_format='PDF, PNG or JPG; max 5 MB', Note='Not mandatory.'), OK),
        (img('l16-note-err'), spec(Field_Name='Add a note', Field_Type='Text Field', Maximum_Character='500 Char', Value_Type='User inputs',
            Validation=['“Note is required” – Approve / Reject clicked with the note empty']), OK),
        (img('l16-confirm'), spec(Field_Name='Confirmation pop-up', Field_Type='Pop-up', Action='No / ⊗ / Esc closes it; Yes completes the action.'), OK),
        (states(('l16-buttons', 'Reject / Approve'), ('l16-approved', 'After Approve → Yes')), spec(Field_Name='Approve', Field_Type='CTA (Button)',
            Action='Yes → the product becomes Active, the request leaves Approvals and Approvals shows “Approved successfully”.'), OK),
        ('', spec(Field_Name='Reject', Field_Type='CTA (Button)', Action='Same note check and confirmation. Result after Yes ' + pend('LP-06')), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 6 – Loans',
  'screens': 'Loans menu · Active loans (LSP filter, All / Shortfall / In Default) · Loan page: Overview (≡ actions) · Approvals · Disbursement & Repayments · Collateral (Overview / History / Download) · Collateral transaction · Transactions & Reports · KYC · Documents · Audit · Notes',
  'rows': [
    {
      'sl': '17', 'shot': img('l17-active'),
      'func': 'Ops user viewing the active loans',
      'desc': ('<p>Menu Loans → Active. “Loans” itself cannot be clicked – only its sub-items Active, Inactive, Draft, Submitted, Closed and Rejected; the open sub-item is navy.</p>'
               + screen_content([('Title', '“Active Loans”'), ('Filter', '“Select a value” – All · Quicklend · Test · LARK · Liquify · SCCL LOS · Forward Wealth'),
                   ('Chips', '“All” · “Shortfall” · “In Default”'),
                   ('Columns', '“LAN” · “Product Id” · “Risk” · “Risk Level” · “Client Name” · “Status” · “PAN” · “Sanction Amount” · “Rate of Interest” · “Start Date” · “End Date” · “Generated” · “LSP”'),
                   ('Empty', '“No shortfall application” (Shortfall) · In Default text ' + pend('LP-08')), ('Pager', '“Showing 1 - N items” · “10 rows/page”')])),
      'data': 'LAN: SCCLMF20261100043<br>Product Id: LAMF20261102<br>Risk: No Risk<br>Client Name: (sample)<br>PAN: (sample)<br>Sanction Amount: ₹2,00,000<br>Rate of Interest: 10.5%<br>Start / End Date: DD/MM/YYYY<br>LSP: SCCL LOS',
      'status': WIP,
      'fields': [
        (img('l17-menu'), spec(Field_Name='Loans menu', Field_Type='Menu group', Condition='“Loans” is a heading only (not clickable); the six sub-items open their lists.'), OK),
        (states(('l17-lsp', 'Closed'), ('l17-lsp-open', 'Open')), spec(Field_Name='LSP', Field_Type='Drop-down', Prefilled_Value='“Select a value” (all loans)',
            Action='All, Quicklend, Test, LARK, Liquify, SCCL LOS, Forward Wealth – lists only the loans of that LSP; All lists every loan.'), OK),
        (states(('l17-chips', 'All'), ('l17-shortfall', 'Shortfall – no loans')), spec(Field_Name='All / Shortfall / In Default', Field_Type='Chips',
            Prefilled_Value='All', Action='All – every active loan; Shortfall – loans in shortfall (URL ?tab=1); In Default – loans in default (?tab=2). Nothing to show → icon and “No shortfall application”.'), OK),
        (img('l17-head'), spec(Field_Name='Loans table', Field_Type='Table', Action='Scrolls sideways. Risk “No Risk” in green bold; Status pill “Active”; a long Client Name ends with “…”.'), OK),
        ('', spec(Field_Name='Loan row', Field_Type='Link (row)', Action='Opens the loan page (Sl. No 18).'), OK),
      ],
    },
    {
      'sl': '18', 'shot': img('l18-loan'),
      'func': 'Ops user viewing one loan',
      'desc': ('<p>Opened by clicking a loan in the list. The title row and the tabs stay at the top while the page scrolls. Tabs open in the same page (URL ?tab=0 Overview, 1 Approvals, 2 Disbursement & Repayments, 3 Collateral, 4 Transactions & Reports, 5 KYC, 6 Documents, 7 Audit, 8 Notes – Sl. No 19 – 27); the other tabs and the ≡ actions are separate screens.</p>'
               + screen_content([('Title', '“LAN Number: {LAN}” · “Active” pill · “No Risk” · “View status” · “Go to Simulator”'),
                   ('Tabs', '“Overview” · “Approvals” · “Disbursement & Repayments” · “Collateral” · “Transactions & Reports” · “KYC” · “Documents” · “Audit” · “Notes” · “Communication”'),
                   ('Loan Details', '“LSP” · “Sanctioned Amount” · “Drawing Power” · “Disbursed Amount” · “Repaid Amount” · “Principal Outstanding” · “Available for Disbursement” · “Utilized Drawing Power” · “Repayments” · “Deduction Date” · “Repayment Type” · “Disbursement Type” · “Rate of Interest” · “Processing Fee” · “Tenure” · “Product Name” · “Application Start Date” · “Application Submitted Date” · “Loan Start Date” · “Loan End Date”'),
                   ('Collection Details', '“Interest” · “Principal” · “Charges”, each “Collected:” · “Due:” · “Overdue:”'),
                   ('Client Details', '“Client Name” · “PAN” · “Email Id” · “Contact Number” · “Credit Score”'),
                   ('KFS Details', '“Renewal Charges” · “Bounce Charges” · “Penal Charges (P.A)” · “Liquidation Charges” · “Prepayment Charges/Foreclosure” · “Bank Mandate Swap Charges” · “Lien Marking Charges” · “Lien Removal Charges” · “Stamp Duty”'),
                   ('Tooltip', '“Fee: ₹{fee} | GST: ₹{GST}”'),
                   ('≡ menu', '“Disbursal” · “Repayment” · “Soft Freeze” · “Hard Freeze” · “Unfreeze” · “De-Pledge Assets” · “Liquidate Assets” · “Change ROI” · “Foreclose” · “Waive-off” · “Add Credit Note”')])),
      'data': 'LAN: SCCLMF20261100043<br>LSP: SCCL LOS<br>Sanctioned Amount: ₹12,00,000<br>Processing Fee: ₹11,328 (Fee ₹9,600 + GST ₹1,728)<br>Tenure: 48 months<br>Rate of Interest: 10.5%<br>Deduction Date: 5th, Monthly<br>Dates: DD/MM/YYYY<br>Client: (sample)',
      'status': WIP,
      'fields': [
        (img('l18-head'), spec(Field_Name='Title row', Field_Type='Header', Action='← goes back to the loans list; “View status” and “Go to Simulator” are links ' + pend('LP-10')), OK),
        (img('l18-tabs'), spec(Field_Name='Tabs', Field_Type='Tabs', Prefilled_Value='Overview', Action='Overview is open; the other tabs are separate screens (to be shared).'), OK),
        (states(('l18-menu-closed', 'Closed'), ('l18-menu', 'Open')), spec(Field_Name='≡ Loan actions', Field_Type='Menu',
            Action='Disbursal, Repayment, Soft Freeze, Hard Freeze, Unfreeze, De-Pledge Assets, Liquidate Assets, Change ROI, Foreclose, Waive-off, Add Credit Note – each opens its own flow.',
            Condition='Unfreeze is grey (not clickable) while the loan is not frozen ' + pend('LP-10')), OK),
        (img('l18-loan-card'), spec(Field_Name='Loan Details', Field_Type='Card (read only)',
            Condition='“Repayments: On time” and “Utilized Drawing Power” (with the warning-triangle level icon) in green; Product Name (the product this loan was created with) is a link – clicking it opens that product’s page (Sl. No 7: name, status, validity, Product Details / Documents) in a new browser tab; the loan page stays open.'), OK),
        (states(('l18-pf', 'Processing Fee'), ('l18-tip', 'Hover on ⓘ')), spec(Field_Name='ⓘ Fee / GST', Field_Type='Tooltip',
            Action='Hover on ⓘ shows “Fee: ₹… | GST: ₹…” (GST 18%). Same on Renewal, Bounce, Bank Mandate Swap, Lien Marking, Lien Removal Charges and Stamp Duty.'), OK),
        (img('l18-coll'), spec(Field_Name='Collection Details', Field_Type='Card (read only)', Action='Collected / Due / Overdue for Interest, Principal and Charges.', Note='Charges Collected shows a minus value in UAT ' + pend('LP-10')), OK),
        (img('l18-client'), spec(Field_Name='Client Details', Field_Type='Card (read only)', Action='Client Name (capitals) is a link to the client page; Credit Score in green.'), OK),
        (img('l18-kfs'), spec(Field_Name='KFS Details', Field_Type='Card (read only)', Action='Charges of the product with GST; “-” when not applicable.'), OK),
      ],
    },
    {
      'sl': '19', 'shot': img('l19-approvals'),
      'func': 'Ops user checking the approvals pending on this loan',
      'desc': ('<p>Loan page → Approvals tab (URL ?tab=1). Lists the change requests of this loan waiting for approval.</p>'
               + screen_content([('Empty', 'Icon · “No pending approvals for the application”')])),
      'data': 'Pending requests of this LAN (none in the sample)',
      'status': WIP,
      'fields': [
        (img('l19-approvals-empty'), spec(Field_Name='Approvals list', Field_Type='List', Condition='No pending request → icon and “No pending approvals for the application”. List layout with requests ' + pend('LP-11')), OK),
      ],
    },
    {
      'sl': '20', 'shot': img('l20-disb'),
      'func': 'Ops user checking the disbursements, repayment schedule and prepayments of the loan',
      'desc': ('<p>Loan page → Disbursement &amp; Repayments tab (URL ?tab=2) with three chips; Disbursement is open by default.</p>'
               + screen_content([('Chips', '“Disbursement” · “Repayment Schedule” · “Prepayment”'), ('Disbursement columns', '“Sr. No.” · “Date” · “Amount” · “UTR Number” · “Status”'),
                   ('Status', '“Initiated”'), ('Empty', '“No repayment schedule found” · “Customer has not made any prepayment”')])),
      'data': 'Sr. No.: 1<br>Date: - (until disbursed)<br>Amount: ₹3,00,000<br>UTR Number: SIM-UTR-XXXXXXXX<br>Status: Initiated',
      'status': WIP,
      'fields': [
        (states(('l20-chips', 'Disbursement'), ('l20-sched', 'Repayment Schedule'), ('l20-prepay', 'Prepayment')), spec(Field_Name='Disbursement / Repayment Schedule / Prepayment', Field_Type='Chips',
            Prefilled_Value='Disbursement', Action='The open chip has a blue border and blue text; the others are grey.'), OK),
        (img('l20-table'), spec(Field_Name='Disbursement table', Field_Type='Table (read only)',
            Action='One row per disbursement request: Date “-” until it is disbursed, Amount, UTR Number (SIM-UTR-… in UAT), Status pill “Initiated”.',
            Note='Other status values and when Date is filled ' + pend('LP-11')), OK),
        ('', spec(Field_Name='Repayment Schedule', Field_Type='Table', Condition='No schedule yet → icon and “No repayment schedule found”. Schedule layout ' + pend('LP-11')), OK),
        ('', spec(Field_Name='Prepayment', Field_Type='Table', Condition='No prepayment → icon and “Customer has not made any prepayment”.'), OK),
      ],
    },
    {
      'sl': '21', 'shot': img('l21-coll'),
      'func': 'Ops user checking the mutual fund units pledged for the loan',
      'desc': ('<p>Loan page → Collateral tab (URL ?tab=3) with the chips Overview (default) and History.</p>'
               + screen_content([('Chips', '“Overview” · “History”'), ('Summary', '“Total Value Pledged” · “Aggregate LTV”'), ('CTA', '“Download”'),
                   ('Columns', '“No.” · “Scheme Name” · “Type” · “LTV” · “Funding Percentage” · “ISIN Number” · “Folio No.” · “Market Value” · “Net Asset Value” “(As of DD-MM-YYYY HH:MM)” · “NAV at Pledge” · “Submitted Units” · “Pledged Units” · “Status” (“SUCCESS”)'),
                   ('History columns', '“Date” · “Transaction Type” · “Status” (“Success”) · “View Details”'), ('Download file', 'collateral_details_{LAN}.csv')])),
      'data': 'Total Value Pledged: ₹16,00,003.3256<br>Aggregate LTV: 75.000%<br>Type: Mutual funds<br>LTV: 75%<br>Funding Percentage: -<br>ISIN / Folio: (sample)<br>NAV: ₹4,185.8297 (As of DD-MM-YYYY HH:MM)',
      'status': WIP,
      'fields': [
        (img('l21-sum'), spec(Field_Name='Total Value Pledged / Aggregate LTV', Field_Type='Text', Value_Type='System generated',
            Action='Total market value of the pledged units (4 decimals) and the LTV (3 decimals). Drawing Power on the Overview = Total Value Pledged × LTV.'), OK),
        ('', spec(Field_Name='Download', Field_Type='CTA (Button)', Action='Downloads collateral_details_{LAN}.csv (opens in Excel) – one row per scheme with the columns Scheme Name, Exchange (“\'-”), Type, LTV (0.75), Funding Percentage (0.75), ISIN Number, Folio No., Market Value (7 decimals), Net Asset Value, NAV at Pledge, Submitted Units, Pledged Units, Status (SUCCESS). No “No.” column.',
            Note='In the file Funding Percentage is 0.75 while the screen shows “-”; the Exchange value has a leading apostrophe – as the live file ' + pend('LP-11')), OK),
        (img('l21-table'), spec(Field_Name='Collateral table', Field_Type='Table (read only)', Action='One row per pledged scheme; scrolls sideways. Market Value and NAV with 4 decimals (NAV with its date and time), NAV at Pledge with 3 decimals, Submitted / Pledged Units with 3 decimals, Status pill “SUCCESS” in green.'), OK),
        (img('l21-history'), spec(Field_Name='History', Field_Type='Chip + table', Action='One row per collateral transaction: Date (DD/MM/YYYY HH:MM AM/PM), Transaction Type (Pledge …), Status pill “Success”, “View Details” link → the transaction page (Sl. No 22).',
            Note='Other transaction types / statuses ' + pend('LP-11')), OK),
      ],
    },
    {
      'sl': '22', 'shot': img('l22-txn'),
      'func': 'Ops user viewing one collateral transaction',
      'desc': ('<p>Collateral → History → View Details. ← goes back to the loan’s Collateral History.</p>'
               + screen_content([('Title', '“DD/MM/YYYY, HH:MM:SS - Pledge” · “Success” pill'),
                   ('Columns', '“Identifier” · “Scheme Name” · “Asset Type” · “ISIN” · “Folio” · “Exchange” · “Units Requested” · “Units Confirmed” · “Status”')])),
      'data': 'Identifier: client mobile number (+91…)<br>Asset Type: Mutual funds<br>Exchange: -<br>Units Requested / Confirmed: 3 decimals<br>Status: Success',
      'status': WIP,
      'fields': [
        (img('l22-table'), spec(Field_Name='Transaction table', Field_Type='Table (read only)', Action='One row per scheme in the transaction; Identifier is the client’s registered mobile number.'), OK),
      ],
    },
    {
      'sl': '23', 'shot': img('l23-txn'),
      'func': 'Ops user checking the loan account postings, statements and month-to-date interest',
      'desc': ('<p>Loan page → Transactions &amp; Reports tab (URL ?tab=4) with the chips Transaction (default), Reports and MTD Interest.</p>'
               + screen_content([('Chips', '“Transaction” · “Reports” · “MTD Interest”'), ('Transaction', '“Part-A” · “Part-B”; columns “Date” · “Transaction Details” · “Debit” · “Credit” · “Balance” · “DR/CR”'),
                   ('Part-A postings', '“Loan Charges against PLEDGE” · “Opening Balance” · “Loan Schedule Approval Posting of One Time Charges against PROCESSING FEE” · “Loan Charges against STAMP DUTY” · “Loan Charges against COLLATERAL RELEASE”'),
                   ('Reports', '“Reports” (collapsible) · “Statement of Accounts” · “Foreclosure Statements” · “Holding Statements” · “Download”'),
                   ('MTD Interest', '“Date” · “Outstanding Amount” · “Interest Rate” · “Interest Amount”')])),
      'data': 'Date: DD-Mon-YYYY<br>PLEDGE ₹531 · PROCESSING FEE ₹10,443 · STAMP DUTY ₹236 · COLLATERAL RELEASE ₹118<br>Balance: ₹11,328 DR (= Processing Fee on the Overview)<br>MTD: ₹0 at 10.5%',
      'status': WIP,
      'fields': [
        (img('l23-chips'), spec(Field_Name='Transaction / Reports / MTD Interest', Field_Type='Chips', Prefilled_Value='Transaction', Action='The open chip has a blue border and blue text.'), OK),
        (img('l23-parta'), spec(Field_Name='Part-A', Field_Type='Table (read only)',
            Action='Charge postings in order with a running Balance and DR/CR. The posted charges add up to the Processing Fee shown on the Overview (₹11,328 = PLEDGE 531 + PROCESSING FEE 10,443 + STAMP DUTY 236 + COLLATERAL RELEASE 118).',
            Note='What Part-A and Part-B each hold; why COLLATERAL RELEASE is charged at sanction ' + pend('LP-12')), OK),
        (img('l23-partb'), spec(Field_Name='Part-B', Field_Type='Table (read only)', Condition='Only the column headings when there are no entries.'), OK),
        (states(('l23-reports', 'Open'), ('l23-reports-shut', 'Collapsed')), spec(Field_Name='Reports', Field_Type='Collapsible card',
            Action='^ collapses / opens the card. Statement of Accounts and Holding Statements – Download (blue). Foreclosure Statements – Download grey (not clickable) for this loan.',
            Note='File format of each statement and when Foreclosure Statements is enabled ' + pend('LP-12')), OK),
        (img('l23-mtd'), spec(Field_Name='MTD Interest', Field_Type='Table (read only)', Action='One row per day of the current month from the loan start date: Outstanding Amount, Interest Rate (loan ROI), Interest Amount.'), OK),
      ],
    },
    {
      'sl': '24', 'shot': img('l24-kyc'),
      'func': 'Ops user checking the KYC details captured in the application',
      'desc': ('<p>Loan page → KYC tab (URL ?tab=5).</p>'
               + screen_content([('Personal Details', '“Client Name” · “Client Id” · “Email Id” · “Contact Number” · “PAN” · “Date of Birth” · “Gender” · “Aadhaar Number” · “Purpose of Loan” · “Current Address” · “Permanent Address” · “Father\'s Name” · “Mother\'s Name” · “Qualification” · “Occupation” · “Nature of Business” · “Monthly Income” · “Financial Dependence” · “PAN and Aadhaar Name Match Score”'),
                   ('Declarations', '“Politically Exposed Person” · “FATCA (Tax Payer of India Only)”'),
                   ('Liveness Check - Photo', '“Aadhaar Face Match Score” · “Photo Liveness Score” · “OTP Validation Result” · “Location” ⓘ · “Completed At”'),
                   ('Bank Details', '“Bank Name” · “Account Holder Name” · “Account Number” · “IFSC Code” · “Account Type” · “Branch Name” · “E-Mandate ID” · “Start Date” · “End Date” · “Mandate Amount” · “Aadhaar Beneficiary Name Match Score”')])),
      'data': 'Client Id: A0000000NN<br>Aadhaar Number: xxxxxxxx + last 4 digits<br>Date of Birth: DD/MM/YYYY<br>Monthly Income: Up to Rs. 5 Lakhs …<br>Name Match Score: 100<br>PEP / FATCA: Yes / No<br>Liveness: 85 / 98.63 / SUCCESS<br>Completed At: DD-MM-YYYY HH:MM:SS<br>Mandate Amount: ₹24,00,000 (2 × sanction)<br>Mandate Start / End: DD-MM-YYYY',
      'status': WIP,
      'fields': [
        (img('l24-personal'), spec(Field_Name='Personal Details', Field_Type='Card (read only)',
            Action='Values from the LOS application. Client Name (capitals) links to the client page; Aadhaar is masked (last 4 digits only); a long address ends with “…” (full text on hover).'), OK),
        (img('l24-decl'), spec(Field_Name='Declarations', Field_Type='Card (read only)', Action='The customer’s answers to the PEP and FATCA declarations in LOS.'), OK),
        (states(('l24-liv', 'Liveness Check'), ('l24-loc', 'Hover on ⓘ')), spec(Field_Name='Liveness Check - Photo', Field_Type='Card (read only)',
            Action='Scores and result of the liveness / face match step in LOS, the customer’s location (state, PIN) and when it was completed.', Note='What the ⓘ on Location shows – prototype: latitude / longitude ' + pend('LP-13')), OK),
        (img('l24-bank'), spec(Field_Name='Bank Details', Field_Type='Card (read only)',
            Action='Bank account and e-mandate registered in LOS. Mandate Amount = 2 × Sanctioned Amount (product “Maximum Mandate Amount: 2 time(s) of Sanction amount”); mandate End Date = start + tenure.'), OK),
      ],
    },
    {
      'sl': '25', 'shot': img('l25-docs'),
      'func': 'Ops user viewing / downloading the documents of the loan',
      'desc': ('<p>Loan page → Documents tab (URL ?tab=6). One card per document collected in the LOS journey, 4 per row, in upload order.</p>'
               + screen_content([('Documents', '“profile.png” · “in.gov.uidai-ADHAR-….pdf” · “in.gov.pan-PANCR-….pdf” · “photo_verification.png” · “photo_verification.webm” · “sanction_letter.pdf” · “agreement.pdf”'),
                   ('Card', 'preview · file-type badge (PNG / PDF / video) · file name (cut with “…”) · “HH:MM DD/MM/YYYY” · 👁 view · ↓ download')])),
      'data': 'profile.png (Aadhaar photo)<br>e-Aadhaar PDF (DigiLocker)<br>PAN PDF (DigiLocker)<br>photo_verification.png / .webm (liveness)<br>sanction_letter.pdf<br>agreement.pdf (signed)<br>Time: HH:MM DD/MM/YYYY',
      'status': WIP,
      'fields': [
        (img('l25-card'), spec(Field_Name='Document card', Field_Type='Card', Action='Preview of the file (first page for a PDF, the image for a PNG); badge PNG green / PDF red / video red ▶; name and upload time.',
            Condition='The video card has no preview – its file name shows on grey (as UAT) ' + pend('LP-13')), OK),
        ('', spec(Field_Name='👁 View', Field_Type='Icon (link)', Action='Opens the file in a new browser tab.'), OK),
        ('', spec(Field_Name='↓ Download', Field_Type='Icon (link)', Action='Downloads the file with its name.'), OK),
      ],
    },
    {
      'sl': '26', 'shot': img('l26-audit'),
      'func': 'Ops user checking the audit trail of the loan',
      'desc': ('<p>Loan page → Audit tab (URL ?tab=7). One line per event, newest first; ▶ opens the event details.</p>'
               + screen_content([('Events', '“Bounce charge is set to ₹100.00” · “Stamp duty charge is set to ₹200.00” · “Foreclosure charge is set to 0%” · “Lien removal charge charge is set to ₹100.00” · “Liquidation charge is set to 0%” · “Schedule is set to Every Month on the 5th” · “Installment type is set to INTEREST ONLY” · “Roi is set to 10.5%” · “Disbursement type is set to REVOLVING” · “PF collection type is set to FIRST DISBURSEMENT” · “Draft created”'),
                   ('Details', '“Approved by -” · “Initiated by "{LSP}" at "{DDth Month YYYY, HH:MM:SS}" - "-"”'), ('Pager', '“40” · “rows/page”')])),
      'data': 'Date: DD/MM/YYYY, HH:MM:SS<br>Initiated by: SCCL LOS (the LSP)<br>Initiated at: 26th November 2026, 21:30:42<br>Approved by: -',
      'status': WIP,
      'fields': [
        (states(('l26-closed', 'Closed'), ('l26-open', 'Opened (▼)')), spec(Field_Name='Audit event', Field_Type='Expandable row',
            Action='▶ / the text opens the details (▼, the line gets a border): “Approved by …” and “Initiated by "{LSP}" at "{date}" - "-"”; click again to close.',
            Note='“Lien removal charge charge” – the word is repeated in UAT; other event types (disbursal, freeze …) ' + pend('LP-14')), OK),
        ('', spec(Field_Name='Pager', Field_Type='Drop-down + arrows', Prefilled_Value='40 rows/page', Condition='Arrows grey when everything fits on one page.'), OK),
      ],
    },
    {
      'sl': '27', 'shot': img('l27-notes'),
      'func': 'Ops user adding a note to the loan',
      'desc': ('<p>Loan page → Notes tab (URL ?tab=8).</p>' + screen_content([('Note box', '“Type here”'), ('CTA', '“Add note”')])),
      'data': 'Note: free text',
      'status': WIP,
      'fields': [
        (img('l27-box'), spec(Field_Name='Note', Field_Type='Text area', Placeholder='Type here', Value_Type='User inputs', Maximum_Character=pend('LP-14')), OK),
        (states(('l27-box', 'Before'), ('l27-added', 'After Add note (prototype)')), spec(Field_Name='Add note', Field_Type='CTA (Button)',
            Action='Saves the note. Prototype: the note is listed below with the user and time, and the box is cleared; an empty note does nothing.',
            Note='Where saved notes are shown, the empty-note message and the character limit ' + pend('LP-14')), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 7 – Clients',
  'screens': 'Clients list · Client page (details, Loans, Bank Details, KYC Documents, ≡ menu)',
  'rows': [
    {
      'sl': '28', 'shot': img('l28-clients'),
      'func': 'Ops user finding a client',
      'desc': ('<p>Menu Clients. Every customer created through an LSP, with or without a loan.</p>'
               + screen_content([('Top', '“Showing 1 - 10 items” · “Create new client” · “Search for client”'), ('Columns', '“Client ID” · “First Name” · “Last Name” · “PAN”'),
                   ('Pager', '“Showing 1 - 10 items” · “10” · “rows/page” · ‹ ›')])),
      'data': 'Client ID: first letter of the first name + 9 digits (e.g. R000000043)<br>First / Last Name: as captured (Last Name can be empty)<br>PAN',
      'status': WIP,
      'fields': [
        (img('l28-top'), spec(Field_Name='Search for client', Field_Type='Text Field', Placeholder='Search for client', Action='Prototype: filters by Client ID, name or PAN while typing ' + pend('LP-15')), OK),
        ('', spec(Field_Name='Create new client', Field_Type='CTA (Button)', Action='Opens client creation ' + pend('LP-15')), OK),
        (states(('l28-pager', 'Page 1 (‹ grey)'), ('l28-pager2', 'Last page (› grey)')), spec(Field_Name='Pager', Field_Type='Arrows', Prefilled_Value='10 rows/page',
            Action='‹ / › move between pages; grey on the first / last page.'), OK),
        ('', spec(Field_Name='Client row', Field_Type='Link (row)', Action='Opens the client page (Sl. No 29).'), OK),
      ],
    },
    {
      'sl': '29', 'shot': img('l29-client'),
      'func': 'Ops user viewing one client',
      'desc': ('<p>Opened from the Clients list or the Client Name link on a loan. ← returns to the list.</p>'
               + screen_content([('Header', 'photo (empty avatar when there is none) · client name · ≡'), ('≡ menu', '“Product configuration” · “Funding configuration”'),
                   ('Details', '“Client Name” · “Client Id” · “Email Id” · “Contact Number” · “PAN” · “Date of Birth” · “Aadhaar Number” · “Father\'s Name” · “Mother\'s Name” · “Credit Score”'),
                   ('Tabs', '“Loans” · “Bank Details” · “KYC Documents”'),
                   ('Loans', '“No. of active loans” · “Total Sanctioned Amount” · “Total Outstanding Amount”; columns “LAN” · “Product Id” · “Status” · “Sanction Amount” · “Rate of Interest” · “Date Granted”'),
                   ('Bank Details', '“S.no” · “Bank Name” · “Account Holder Name” · “Account Number” · “IFSC” · “Branch Name”'),
                   ('Empty', '“No loan details found” · “No bank details found” · “No KYC Documents available”')])),
      'data': 'Values not captured show “-”<br>Status: Draft / Active (link)<br>Date Granted: DD/MM/YYYY HH:MM:SS (“-” for a draft)<br>KYC Documents grouped by LAN',
      'status': WIP,
      'fields': [
        (states(('l29-empty-loans', 'No loan'), ('l29-loans', 'With loans')), spec(Field_Name='Loans', Field_Type='Tab + table',
            Action='Summary and one row per loan application of the client (Draft and Active), newest LAN first. Status (blue) opens the loan – Active → loan page (Sl. No 18); Draft → draft loan (not built yet).',
            Note='UAT counts Draft rows in “No. of active loans”; which amounts make up Total Sanctioned / Outstanding ' + pend('LP-15')), OK),
        (states(('l29-empty-bank', 'No bank'), ('l29-bank', 'With bank')), spec(Field_Name='Bank Details', Field_Type='Tab + table', Action='One row per bank account added in LOS.'), OK),
        (states(('l29-empty-kyc', 'No documents'), ('l29-kyc', 'With documents')), spec(Field_Name='KYC Documents', Field_Type='Tab + cards',
            Action='Grouped by LAN: photo_verification.png / .webm, profile.png, the e-Aadhaar and PAN PDFs and their “preview_…” copies; same cards (👁 / ↓) as the loan Documents tab. The original Aadhaar / PAN PDFs show no preview in UAT (file name on grey).'), OK),
        (img('l29-menu'), spec(Field_Name='≡ menu', Field_Type='Menu', Action='Product configuration, Funding configuration – each opens its own screen ' + pend('LP-15')), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 8 – Reports',
  'screens': 'MIS Reports · Collateral Actions',
  'rows': [
    {
      'sl': '30', 'shot': img('l30-mis'),
      'func': 'Ops user downloading the daily MIS reports',
      'desc': ('<p>Menu Reports → MIS Reports (URL ?tab=0).</p>'
               + screen_content([('Tabs', '“MIS Reports” · “Collateral Actions”'), ('Top', '“Select a date” (date, today by default) · “Download all reports”'),
                   ('Columns', '“Report Name” · “Generated Date and Time” · “Action” (⤓ “Download”)'),
                   ('Reports', '“Shortfalls” · “Active clients” · “Daily security pledge & de-pledge” · “Collateral list” · “Daily loan accounts activated” · “SMA” · “Daily mandate executions” · “Active mandates” · “Daily collection” · “Daily liquidation” · “Daily disbursements” · “Daily loan closure” · “Active loans” · “Days past due(DPD)”')])),
      'data': 'Date: DD/MM/YYYY<br>Generated Date and Time: “-” until generated<br>14 reports',
      'status': WIP,
      'fields': [
        (img('l30-date'), spec(Field_Name='Select a date', Field_Type='Date picker', Prefilled_Value='Today', Action='The reports of the selected date are listed.'), OK),
        ('', spec(Field_Name='Download / Download all reports', Field_Type='Link / CTA', Action='Downloads one report / all reports of the date ' + pend('LP-16')), OK),
      ],
    },
    {
      'sl': '31', 'shot': img('l31-coll'),
      'func': 'Ops user generating the liquidation / release report of pledged shares',
      'desc': ('<p>Reports → Collateral Actions (URL ?tab=1).</p>'
               + screen_content([('Options', '“Liquidation of shares” · “Release of shares”'), ('CTA', '“Generate Report”'), ('Columns', '“Sr No.” · “Report Type” · “Date” · “Status” · “Error” · “Action”'), ('Empty', '“0”')])),
      'data': 'Report Type: Liquidation of shares / Release of shares',
      'status': WIP,
      'fields': [
        (img('l31-bar'), spec(Field_Name='Liquidation of shares / Release of shares', Field_Type='Radio buttons', Prefilled_Value='Liquidation of shares'), OK),
        ('', spec(Field_Name='Generate Report', Field_Type='CTA (Button)', Action='Generates the report of the selected type ' + pend('LP-16'),
            Note='With no report the table shows only “0” under the headings (as UAT).'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 9 – Settings',
  'screens': 'User Management · Create a new user · LSP Management',
  'rows': [
    {
      'sl': '32', 'shot': img('l32-users'),
      'func': 'Admin managing the LMS users',
      'desc': ('<p>Menu Settings → User Management. A second menu on the left: “User Management” · “LSP Management”.</p>'
               + screen_content([('Top', '“Showing 1 - 10 users” · “Search” · “+ Add a new user”'), ('Columns', '“Created At” · “Name” · “Email Id” · “Roles” · “Action” (✎)'),
                   ('Roles', '“Ops_L1” · “Ops_L2” · “Ops_L3” · “Accounts_L1” · “Accounts_L3” · “Admin”'), ('Pager', '“10” · “rows/page” · ‹ ›')])),
      'data': 'Created At: DD/MM/YYYY, HH:MM<br>Name<br>Email Id (@shriramcredit.in)<br>Roles (chips)',
      'status': WIP,
      'fields': [
        (img('l32-top'), spec(Field_Name='Search', Field_Type='Text Field', Placeholder='Search', Action='Prototype: filters by name, mail ID or role ' + pend('LP-16')), OK),
        ('', spec(Field_Name='✎ Edit', Field_Type='Icon', Action='Opens the user for editing ' + pend('LP-16')), OK),
        ('', spec(Field_Name='LSP Management', Field_Type='Menu', Action='Opens LSP Management ' + pend('LP-16')), OK),
      ],
    },
    {
      'sl': '33', 'shot': img('l33-new'),
      'func': 'Admin adding a new LMS user',
      'desc': ('<p>“+ Add a new user” opens the pop-up.</p>'
               + screen_content([('Title', '“Create a new user” · ⊗'), ('Fields', '“First Name*” (Ex. John) · “Last Name” (Ex. Doe) · “Mobile Number*” (XXXXXXXXXX) · “Email ID*” (abc@gmail.com) · “Role*” (Select Roles...)'),
                   ('CTA', '“Submit”'), ('Messages (prototype)', '“First Name is required” · “Mobile Number is required” · “Enter a valid 10-digit mobile number” · “Email ID is required” · “Enter a valid email ID” · “Role is required” · “User created successfully”')])),
      'data': 'First Name, Last Name<br>Mobile Number: 10 digits<br>Email ID<br>Role: one or more',
      'status': WIP,
      'fields': [
        (img('l33-err'), spec(Field_Name='First Name / Mobile Number / Email ID', Field_Type='Text Fields', Mandatory='Yes (Last Name optional)', Maximum_Character='50 / 10 digits / 80',
            Validation=['Empty → “… is required”', 'Mobile not 10 digits starting 6 – 9 → “Enter a valid 10-digit mobile number”', 'Wrong mail format → “Enter a valid email ID”'],
            Note='Messages are prototype wording ' + pend('LP-16')), OK),
        (img('l33-roles'), spec(Field_Name='Role', Field_Type='Multi-select drop-down', Placeholder='Select Roles...', Action='Tick one or more roles; the box shows them comma-separated.', Note='Role list ' + pend('LP-16')), OK),
        ('', spec(Field_Name='Submit', Field_Type='CTA (Button)', Action='All valid → the pop-up closes, the user is added on top of the list and “User created successfully” shows (prototype).'), OK),
      ],
    },
  ],
 },
]

INT_COLUMNS = [('ID', 'Reference number'), ('Integration', 'Which system is affected'), ('Purpose', 'Why'), ('Trigger', 'When it happens'),
               ('Input', 'Data used'), ('Expected Output', 'What the other system shows'), ('Success Behaviour', 'What the user sees'), ('Failure Behaviour', 'If it fails')]
INTEGRATIONS = [
 ('INT-L01', 'LOS – Curated offers', 'Offer an LMS product to LOS customers', 'Product created by the OPS Maker, approved by the OPS Checker, then the OPS Checker switches on “SCCL LOS” in Update Product Access Policy (Sl. No 7); the product must be within its validity (Valid From – Valid Till) – an expired product or one not mapped to SCCL LOS shows no card on Curated Offers',
  'Product terms (rate, tenure, PF)', 'An offer card for the product on the Curated offers page: Interest Rate (minimum rate) and Tenure in Months from the product (one tenure → that value, e.g. 12; several → min – max, e.g. 12 - 36); Credit Limit and Processing Fee calculated by the LOS',
  'The customer can start an application on that product', pend('LP-07')),
 ('INT-L02', 'LOS – Application summary', 'Apply the product rules to the application', 'Customer starts the application from that offer',
  'Tenure (Range / Discrete), Repayment Type, Disbursement Type', 'Tenure: one tenure (e.g. only 12) → shown as the value; several → drop-down with every month min–max (Range) or exactly the set months (Discrete, e.g. 12 / 24 / 36), while the Curated Offers card shows min – max (e.g. 12 - 36); Repayment Type drop-down when both types are allowed; Revolving shown as “Line of Credit”',
  'Customer picks tenure / repayment type', pend('LP-07')),
 ('INT-L03', 'LMS – Clients (from LOS)', 'Create the customer as an LMS client', 'The customer’s mutual fund portfolio is fetched from MF Central (LOS 09 Fetching, LOS PRD Sl. No 13) – after PAN verification the LOS only keeps the PAN details and sends nothing to the LMS',
  'PAN page details: Name as per PAN, DOB, PAN Number', 'New client on top of Clients (Sl. No 28): Client ID = first letter of the name + 9 digits, First Name / Last Name (name split at the first space), PAN; client page (Sl. No 29) shows Client Name, Client Id, PAN, Date of Birth – Email, Contact Number, Aadhaar, Father’s / Mother’s Name, Credit Score “-”; Loans / Bank Details / KYC Documents empty',
  'Ops users see the customer in Clients', 'Other details pushed later in the journey ' + pend('LP-17')),
 ('INT-L04', 'LMS – Loans → Draft (from LOS)', 'Create the loan application (LAN) in the LMS as a DRAFT', 'LOS customer clicks Continue on 14) Loan Application Summary (→ 16.1 KYC Verification). The LAN itself is created in the LOS when Start Application is clicked on a Curated Offers product card and kept in the LOS until then',
  'LAN, product (code, name, rate, repayment / disbursement type, deduction date, PF collection type, charges), client (Name, Client Id, PAN, DOB), contact number, credit score',
  'New row on top of Loans → Draft (LAN, Product Id, Client Name, Status Draft, PAN, Rate of Interest, Generated, LSP SCCL LOS). Draft loan page: Overview – LSP, Deduction Date, Repayment Type, Disbursement Type, Rate of Interest, Product Name, Application Start Date, Client Details and KFS Details (charges with GST); KYC (Personal Details, Bank Details) – Client Name, Client Id, PAN, Date of Birth only; View status – Basic details Pending, KYC details In Progress (date and time), Pledging of funds / Agreement signing / Mandate setup Pending; Audit – 17 entries (charges, schedule, installment type, ROI, disbursement type, PF collection type, Draft created) initiated by “SCCL LOS”; Disbursement & Repayments, Collateral, Transactions & Reports, Documents, Notes, Communication – nothing pushed; ≡ menu – “Loan is not "ACTIVE"”',
  'Ops users see the application in Loans → Draft while the customer does KYC. Email verification on LOS 16.3 / 16.4 sends nothing to the LMS; after Aadhaar verification with DigiLocker the fetched document is stored in the LMS Documents tab (document to be shared by the owner)', 'Email Id on the Overview at this stage and the empty-state texts of the empty tabs ' + pend('LP-18')),
]

PENDING = [
 ('LP-01', 'Module 1', 'Sl. No 1 – exact message when an SCCL mail ID that is not an LMS user tries to log in (prototype: “This email ID does not have access to the LMS.”).'),
 ('LP-02', 'Module 1', 'Sl. No 2 – Resend OTP: timer length, number of resends, OTP validity and wrong-OTP limit.'),
 ('LP-03', 'Module 4', 'Sl. No 10 – wording of “Maximum … is missing” and “Tenure is missing”; message when MIN is more than MAX.'),
 ('LP-04', 'Module 4', 'Sl. No 12 – default of “Maximum amount for mandate”; days offered in the Date picker; are the Repayment check boxes empty for a new product?'),
 ('LP-05', 'Module 5', 'Sl. No 15 – Permitted Roles filter list; does an approved request stay in All Approvals (with a status)?'),
 ('LP-06', 'Module 5', 'Sl. No 16 – Reject: message after Yes and the product status after rejection.'),
 ('LP-07', 'LOS', 'INT-L01 / L02 – default tenure on the LOS Application summary (prototype: the maximum); Credit Limit and Processing Fee on the LMS product’s offer card.'),
 ('LP-08', 'Module 6', 'Sl. No 17 – empty text of the In Default chip (prototype: “No in default application”); Risk Level values; what “Generated” shows.'),
 ('LP-09', 'Module 6', 'Sl. No 18 – the other loan tabs (Approvals … Communication) and each ≡ action flow – screenshots to be shared.'),
 ('LP-10', 'Module 6', 'Sl. No 18 – what View status and Go to Simulator open; when Unfreeze is enabled; why Charges “Collected” shows a minus value (₹-11,328) and Due is twice the processing fee; Drawing Power decimals (₹12,00,003.0765 in UAT – the prototype now shows Total Value Pledged × LTV with 4 decimals).'),
 ('LP-11', 'Module 6', 'Sl. No 19 – 21 – Approvals list with requests; Disbursement status values and Date; Repayment Schedule layout; Collateral transaction types other than Pledge (release, liquidation …) and their statuses; why the download shows Funding Percentage 0.75 while the screen shows “-”.'),
 ('LP-12', 'Module 6', 'Sl. No 23 – what Part-A and Part-B each hold; why COLLATERAL RELEASE is charged at sanction; the Statement of Accounts / Holding Statements file format; when Foreclosure Statements is enabled.'),
 ('LP-13', 'Module 6', 'Sl. No 24 – 25 – what the ⓘ next to the liveness Location shows; the video card has no preview in UAT (shows its file name) – keep or fix?'),
 ('LP-14', 'Module 6', 'Sl. No 26 – 27 – other audit event types and who shows in “Approved by”; Notes: where an added note is shown, the message for an empty note, character limit.'),
 ('LP-15', 'Module 7', 'Sl. No 28 – 29 – Search for client (what it matches), Create new client screen; does “No. of active loans” really count Draft loans; which loans make up Total Sanctioned / Outstanding; the Product / Funding configuration screens.'),
 ('LP-16', 'Module 8 – 9', 'Sl. No 30 – 33 – the MIS report files and Download all; what Generate Report does and the Collateral Actions row states; User Management search, ✎ edit pop-up, LSP Management; the Create a new user messages, full role list and what happens after Submit.'),
 ('LP-17', 'LOS → LMS', 'INT-L03 – which further LOS details are pushed to the LMS client and at which step (mobile number, mail ID, Aadhaar, parents’ names, bank, KYC documents, loans).'),
 ('LP-18', 'LOS → LMS', 'INT-L04 – the UAT draft shows an Email Id on the Overview although the customer verifies the mail on KYC (after this push): is it from an earlier application? The prototype shows “-”. Also the texts shown on the empty Draft tabs (Collateral, Transactions & Reports, Documents) – the prototype uses placeholder texts.'),
]
COMPLETED = []
TO_IMPLEMENT = []
IMPLEMENTED = []


def info(title, rows):
    body = ''.join(f'<tr><th>{c}</th><td>{m}</td></tr>' for c, m in rows)
    return (f'<span class="info" tabindex="0" aria-label="{title}" onclick="event.preventDefault()">i'
            f'<span class="info-pop" role="tooltip"><b>{title}</b><table>{body}</table></span></span>')


def render():
    out = []
    for m in MODULES:
        out.append(f'<h2>{m["title"]}</h2><p class="screens">{m["screens"]}</p>')
        out.append('<table><thead><tr><th style="width:52px">SL.No</th><th style="width:330px">Screenshot</th>'
                   '<th style="width:190px">Functionality</th><th>Description</th><th style="width:190px">Data Points Required</th>'
                   '<th style="width:120px">Status</th></tr></thead><tbody>')
        for r in m['rows']:
            fields = r.get('fields', [])
            span = f' rowspan="{len(fields) + 1}"' if fields else ''
            out.append(f'<tr id="sl-{r["sl"]}"><td{span} class="sl">{r["sl"]}</td><td class="shot">{r["shot"]}</td>'
                       f'<td{span}>{r["func"]}</td><td>{r["desc"]}</td>'
                       f'<td{span} class="dp">{data_points(r["data"])}</td><td{span}><span class="tag {TAG[r["status"]]}">{r["status"]}</span></td></tr>')
            for shot, desc, st in fields:
                out.append(f'<tr><td class="shot">{shot}</td><td>{desc}</td></tr>')
        out.append('</tbody></table>')
    out.append(f'<h2>Integration Requirements{info("How to read the columns", INT_COLUMNS)}</h2><table class="int"><thead><tr>'
               '<th>ID</th><th>Integration</th><th>Purpose</th><th>Trigger</th><th>Input</th><th>Expected Output</th>'
               '<th>Success Behaviour</th><th>Failure Behaviour</th></tr></thead><tbody>')
    out += ['<tr>' + ''.join(f'<td>{c}</td>' for c in row) + '</tr>' for row in INTEGRATIONS]
    out.append('</tbody></table>')
    out.append(f'<h2>Pending Clarifications<span class="count wip">{len(PENDING)}</span></h2><table class="int"><thead><tr>'
               '<th style="width:70px">ID</th><th style="width:110px">Module</th><th>Clarification Required</th></tr></thead><tbody>')
    out += [f'<tr id="{i}"><td>{i}</td><td>{mo}</td><td>{q}</td></tr>' for i, mo, q in PENDING]
    out.append('</tbody></table>')
    out.append('<details class="done"><summary><span class="done-title">Completed Clarifications'
               f'<span class="count ok">{len(COMPLETED)}</span></span><span class="chev" aria-hidden="true"></span></summary>'
               '<table class="int"><tbody>' + (''.join(f'<tr id="{c[0]}"><td>{c[0]}</td><td>{c[1]}</td><td>{c[2]}</td><td>{c[3]}<span class="answered">Answered {c[4]}</span></td></tr>' for c in COMPLETED)
                                           or '<tr><td>None yet.</td></tr>') + '</tbody></table></details>')
    out.append(f'<h2>Pending Changes<span class="count impl">{len(TO_IMPLEMENT)}</span></h2><table class="int"><tbody>'
               + (''.join(f'<tr id="{t[0]}"><td>{t[0]}</td><td>{t[1]}</td><td>{t[2]}</td><td>{t[3]}<span class="raised">Raised {t[4]}</span></td></tr>' for t in TO_IMPLEMENT)
                  or '<tr><td>Nothing pending.</td></tr>') + '</tbody></table>')
    return '\n'.join(out)


HTML = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SCCL LAMF – LMS Product Requirements Document</title>
<link rel="stylesheet" href="assets/lamf.css">
<link rel="stylesheet" href="assets/prd.css">
</head>
<body class="prd">
<header class="prd-head">
  <a href="index.html" title="Home"><img src="assets/img/shriram-logo.png" alt="Shriram Credit"></a>
  <div>
    <h1>SCCL LAMF – LMS Product Requirements Document (PRD)</h1>
    <p>Loan Management System &nbsp;·&nbsp; Last updated: {UPDATED}</p>
  </div>
  <a class="prd-link" href="lms-screens.html">All screens →</a>
</header>
<main class="prd-body">
<p class="note">Written from the LMS UAT screenshots shared by the product owner; screenshots are taken from the LMS prototype (sample data only). Status:
<span class="tag yts">YTS</span> yet to start ·
<span class="tag wip">WIP</span> in progress – not final ·
<span class="tag ok">Completed</span> confirmed as done by the product owner.</p>
{render()}
</main>
<script src="assets/review.js"></script>
<script src="assets/colresize.js"></script>
</body>
</html>
"""

with open(os.path.join(ROOT, 'LMS_PRD.html'), 'w') as f:
    f.write(HTML)
print('LMS_PRD.html written')
