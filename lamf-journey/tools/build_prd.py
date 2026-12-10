# Builds SCCL_LAMF_LOS_PRD.html in the format of the shared sample PRD
# (SL.No | Screenshot | Functionality | Description | Data Points Required | Status).
# Content lives in MODULES below — update it after every confirmed discussion, then run:
#   python3 tools/build_prd.py
import os, re, html, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPDATED = datetime.datetime.now().strftime('%d-%m-%Y %H:%M')

# ---- helpers used inside Description cells -------------------------------
def spec(**kw):
    """One field specification block, in the sample PRD's label: value style."""
    order = ['Field Name', 'Field Type', 'Minimum Character', 'Maximum Character',
             'Value Type', 'Input Value format', 'Prefilled Value', 'Action', 'Condition', 'Validation', 'Note']
    rows = []
    for label in order:
        key = label.replace(' ', '_')
        if key in kw and kw[key]:
            v = kw[key]
            if isinstance(v, list):
                v = '<ul>' + ''.join(f'<li>{x}</li>' for x in v) + '</ul>'
            rows.append(f'<p><b>{label}:</b> {v}</p>')
    return '<div class="spec">' + ''.join(rows) + '</div>'

def screen_content(items):
    """“Screen Content” block: every text shown on the screen, in one place (DISC-094)."""
    rows = ''.join(f'<li><b>{k}:</b> {v}</li>' for k, v in items)
    return f'<div class="spec"><p><b>Screen Content:</b></p><ul class="content-list">{rows}</ul></div>'

def drop_off(items):
    """“Drop off” block, below Screen Content: what happens when the customer leaves this page and comes back (DISC-122)."""
    rows = ''.join(f'<li><b>{k}:</b> {v}</li>' for k, v in items)
    return f'<div class="spec"><p><b>Drop off:</b></p><ul class="content-list">{rows}</ul></div>'

def data_points(html_):
    """Data Points Required: field name in bold, value in regular weight (DISC-087),
    e.g. <b>Mobile Number:</b> 10 digit numeric. Lines already starting in bold are kept."""
    out = []
    for seg in html_.split('<br>'):
        # a field name is followed by ": " (or ends the line); "HH:MM:SS" formats are left alone
        m = re.match(r'^([^:<]{1,60}):(?:\s+(.*))?$', seg, re.S)
        out.append(f'<b>{m.group(1)}:</b> {m.group(2) or ""}' if m else seg)
    return '<br>'.join(out)

def pend(*ids):
    """Amber badge that marks something as not yet decided and jumps to its
    Pending Clarifications row. Scrolls with JS (no hash change) because the
    cloud copy uses the URL hash for routing."""
    js = ("var t=document.getElementById('{p}');if(t){{t.scrollIntoView({{behavior:'smooth',block:'center'}});"
          "t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}}return false")
    return ' '.join(f'<a class="pend-ref" href="#{p}" onclick="{js.format(p=p)}" title="Open pending clarification {p}">'
                    f'Pending · {p}</a>' for p in ids)

# ---- Pending Changes / Completed Changes (DISC-091, renamed DISC-094) ----------
# Items defined in this PRD that are not yet built in the live LOS journey.
# (ID, Module, Where in the PRD, What has to be implemented, Raised on)
def change(now, new):
    """Current behaviour in the live LOS journey vs what it has to change to (DISC-092)."""
    return f'<div class="chg"><div><b>Current:</b> {now}</div><div><b>To be changed as:</b> {new}</div></div>'

TO_IMPLEMENT = [
 ('CR-01', 'Module 1', 'Sl. No 2 – Mobile Number field (Continue CTA with no mobile number)',
  change('“*Required”', '“Please enter your MF linked mobile number.” – displayed when the user clicks the Continue CTA without entering the mobile number'), '30-09-2026'),
 ('CR-02', 'Module 1', 'Sl. No 2 – Mobile Number field (less than 10 digits)',
  change('“*Invalid mobile number”', '“Mobile number must be 10 digits.” – displayed when the user clicks the Continue CTA with less than 10 digits, and on exit from the field'), '30-09-2026'),
 ('CR-03', 'Module 1', 'Sl. No 2 – Mobile Number field (first digit 0 to 5)',
  change('“Error: Invalid phone number” – displayed only when the user clicks the Continue CTA',
         '“Mobile number cannot start with 0, 1, 2, 3, 4 or 5. Please enter a valid mobile number.” – displayed as soon as the customer attempts a first digit of 0 to 5'), '30-09-2026'),
 ('CR-04', 'Module 1', 'Sl. No 2 – Mobile Number field (non numeric character)',
  change('No validation – the character simply cannot be entered',
         'The character still cannot be entered, and “Only numbers are allowed. Letters, spaces and special characters cannot be entered.” is displayed when the customer attempts a non numeric character'), '30-09-2026'),
 ('CR-05', 'Module 2', 'Sl. No 3 – Enter OTP field (non numeric character)',
  change('No validation – the character simply cannot be entered',
         'The character still cannot be entered, and “Only numbers are allowed. Letters, spaces and special characters cannot be entered.” is displayed when the customer attempts a non numeric character'), '30-09-2026'),
 ('CR-06', 'Module 2', 'Sl. No 3 – Enter OTP field (wrong OTP, 1st to 3rd back to back attempt)',
  change('“Invalid OTP” on the 1st, 2nd and 3rd back to back wrong attempt',
         '“The OTP you entered is incorrect. Please try again. You have 2 attempts left.” (1st wrong attempt) / “The OTP you entered is incorrect. Please try again. You have 1 attempt left.” (2nd) / “The OTP you entered is incorrect. You have no attempts left.” (3rd). The block message on the next attempt stays as it is today'), '30-09-2026'),
 ('CR-09', 'Module 2', 'Sl. No 3 – Enter OTP field (OTP submitted after 30 seconds)',
  change('“Invalid request id”',
         '“Your OTP has expired. Please click Resend OTP to get a new OTP.” – displayed when the customer submits the OTP more than 30 seconds after it was sent'), '30-09-2026'),
 ('CR-10', 'Module 3', 'Sl. No 4 – Name as per PAN, DOB and PAN Number (field left empty)',
  change('“*Required” for every empty field',
         'A message that names the field: “Please enter your name as per PAN.” / “Please enter your date of birth as per PAN.” / “Please enter your PAN Number.”'), '30-09-2026'),
 ('CR-11', 'Module 3', 'Sl. No 4 – PAN Number field (message for a character that does not fit its position)',
  change('Message shown next to the PAN Number label as the PAN is typed:<ul><li>“1st character must be a letter”</li><li>“2nd character must be a letter”</li><li>“3rd character must be a letter”</li><li>“4th character must be a letter”</li><li>“5th character must be a letter”</li><li>“6th character must be a number”</li><li>“7th character must be a number”</li><li>“8th character must be a number”</li><li>“9th character must be a letter”</li><li>“10th character must be a letter”</li></ul>',
         'Message for each position:<ul><li>“1st character must be a letter (A–Z).”</li><li>“2nd character must be a letter (A–Z).”</li><li>“3rd character must be a letter (A–Z).”</li><li>“The 4th character must be (P) – only individual PAN is allowed.” – see CR-18</li><li>“5th character must be a letter (A–Z).”</li><li>“6th character must be a number (0–9).”</li><li>“7th character must be a number (0–9).”</li><li>“8th character must be a number (0–9).”</li><li>“9th character must be a number (0–9).”</li><li>“10th character must be a letter (A–Z).”</li></ul>'), '01-10-2026'),
 ('CR-12', 'Module 3', 'Sl. No 4 – DOB field (typed date before 01-Jan-1920 or after today)',
  change('“*Invalid date” next to the DOB label',
         '“Please enter your date of birth exactly as on your PAN card.” (owner’s wording, DISC-134)'), '01-10-2026'),
 ('CR-13', 'Module 3', 'Sl. No 4 – Name as per PAN (name verification failure, name match below 60%)',
  change('One common message “PAN verification failed” for every verification failure – it does not say whether the name, DOB or PAN Number failed (DISC-126)',
         'Shown on this PAN Details page, next to the Name as per PAN label, only when the name check fails: “Please enter your name exactly as on your PAN card.” The match percentage (60%) is never shown to the customer (DISC-117, DISC-125)'), '01-10-2026'),
 ('CR-15', 'Module 3', 'Sl. No 4 – DOB (DOB does not match the PAN records)',
  change('One common message “PAN verification failed” for every verification failure – it does not say whether the name, DOB or PAN Number failed (DISC-126)',
         'Shown on this PAN Details page, next to the DOB label, only when the DOB check fails: “Please enter your date of birth exactly as on your PAN card.”'), '05-10-2026'),
 ('CR-16', 'Module 3', 'Sl. No 4 – PAN Number (fewer than 10 characters entered)',
  change('Live message not captured – the owner set the required wording (DISC-125)',
         'Message next to the PAN Number label when Continue is clicked: “Please enter your valid PAN Number.”'), '05-10-2026'),
 ('CR-17', 'Module 3', 'Sl. No 4 – PAN Number (PAN not available in the PAN records)',
  change('One common message “PAN verification failed” for every verification failure – it does not say whether the name, DOB or PAN Number failed (DISC-126)',
         'Shown on this PAN Details page, next to the PAN Number label, only when the PAN is not available: “Please enter your PAN Number exactly as on your PAN card.”'), '05-10-2026'),
 ('CR-18', 'Module 3', 'Sl. No 4 – PAN Number (4th character – individual PAN only)',
  change('Any letter is accepted in the 4th place (e.g. CBOCA8195B can be entered); a non-letter shows “4th character must be a letter”',
         'Only P is accepted in the 4th place (individual PAN only). Any other character is not entered and “The 4th character must be (P) – only individual PAN is allowed.” is shown at once next to the PAN Number label, so a non-individual PAN is stopped in the PAN Number field itself (DISC-137)'), '06-10-2026'),
 ('CR-19', 'Module 8', 'Sl. No 17.3 – Ongoing application pop up (application with a rejection request in LMS)',
  change('The customer with an ongoing application can always click Yes, Continue and carry on with that application',
         'Once OPS raises a rejection request for the application in LMS (Waiver BRD), the customer cannot continue that existing loan '
         'application – it stays stopped while the request is pending and after the LAN is REJECTED, and the LOS shows a message instead '
         '(wording to be confirmed). The customer can still start a fresh loan application. If the checker or Treasury declines the '
         'rejection request, the customer can continue the existing application again (DISC-465)'), '27-11-2026'),
]
# Moved here only when the owner confirms the item is live in the LOS journey:
# (ID, Module, Where in the PRD, What was implemented, Implemented on)
IMPLEMENTED = [
 ('CR-14', 'Module 3', 'Sl. No 4 – Name as per PAN (characters allowed)',
  'Alphabets (A–Z) and space only. Numbers and special characters cannot be entered; what is typed is captured in CAPITAL letters. Confirmed live by the owner (DISC-128)', '05-10-2026'),
]

def todo(*ids):
    """Blue tag “To be changed · CR-01” that jumps to its row in the Pending Changes list;
    once the item is in IMPLEMENTED it shows as a green “Changed · CR-01” tag (DISC-088, DISC-091, DISC-094)."""
    done = {i[0] for i in IMPLEMENTED}
    js = ("var t=document.getElementById('{p}');if(t){{var d=t.closest('details');if(d)d.open=true;"
          "t.scrollIntoView({{behavior:'smooth',block:'center'}});t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}}return false")
    return ' '.join(f'<a class="{"done-ref" if t in done else "todo-ref"}" href="#{t}" onclick="{js.format(p=t)}" '
                    f'title="{"Changed in the live LOS journey" if t in done else "Defined in the PRD, not yet changed in the live LOS journey"} – open {t}">'
                    f'{"Changed" if t in done else "To be changed"} · {t}</a>' for t in ids)

def img(src, w=None):   # w kept for call-site readability; sizing is handled by the stylesheet
    return f'<img src="prd-assets/{src}" alt="">'

def icon(src):   # small icons are shown at their own size, not stretched to the column width
    return f'<img class="icon" src="prd-assets/{src}" alt="">'

def states(*pairs):
    """Several screenshots of one element, each with a caption (e.g. before / after) (DISC-105)."""
    return ''.join(f'<figure class="state">{img(src)}<figcaption>{cap}</figcaption></figure>' for src, cap in pairs)

# Row status (DISC-086): YTS = yet to start, WIP = in progress, DONE = Completed.
# A row is moved to Completed only on the owner's explicit confirmation.
YTS = 'YTS'
WIP = 'WIP'
DONE = 'Completed'
OK = WIP   # field-level status inside a row (not displayed)
RED = ' When an error is shown for this field, its border turns red.'
TAG = {YTS: 'yts', WIP: 'wip', DONE: 'ok'}

# ---- PRD content ----------------------------------------------------------
MODULES = [
 {
  'title': 'Module 1 – Mobile Number Verification',
  'screens': 'Screen 01) LAMF Landing Page · Screen 02) Enter MF linked Mobile Number',
  'rows': [
    {
      'sl': '1',
      'shot': img('screen-01.png'),
      'func': 'User clicking the “Check your eligibility in 2 minutes” CTA or the “Start Your Application” CTA in landing page to start the journey',
      'desc': ('<p>The customer shall access the SCCL LAMF journey through the LAMF URL '
               '(https://uatlamf.shriramcredit.in/). On successful access, the system shall load and display the '
               'SCCL LAMF Landing Page, which serves as the entry point for initiating the LAMF application journey.</p>'
               + spec(Field_Name='Check your eligibility in 2 minutes', Field_Type='CTA (Button)',
                      Action='On click, the system shall open the “Enter your MF linked Mobile Number” pop up over the landing page, which is the first step of the LAMF journey.')
               + spec(Field_Name='Start Your Application', Field_Type='CTA (Button)',
                      Action='Placed below the 8-step “How to Apply” section. On click, the system shall perform the same action as the “Check your eligibility in 2 minutes” CTA and open the mobile number pop up.')),
      'data': '<b>Clicked CTA:</b><ul><li>Check your eligibility in 2 minutes</li><li>Start Your Application</li></ul><br><b>Clicked Timestamp:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': DONE,   # confirmed by the owner – do not change without the owner's instruction
    },
    {
      'sl': '2',
      'shot': img('screen-02.png'),
      'func': 'User entering the MF linked Mobile Number for the mobile number verification',
      'desc': ('<p>The system shall display the “Enter your MF linked Mobile Number” pop up over the landing page. '
               'While the pop up is open the background page shall remain frozen and shall not scroll; the pop up itself '
               'shall scroll only when its content does not fit the screen (for example when the customer has zoomed in).</p>'
               + screen_content([
                   ('Pop up title', '“Enter your MF linked Mobile Number”'),
                   ('Close icon', '(X) at the top right'),
                   ('Mobile Number field placeholder', '“9876543210”'),
                   ('Consent checkbox text', '“By proceeding, I agree to T&amp;C and Privacy Policy of Shriram Credit.” – T&amp;C and Privacy Policy are hyperlinks'),
                   ('CTA', '“Continue” – grey until the checkbox is ticked, then yellow'),
                   ('Validation messages', '<ul><li>“*Required” ' + todo('CR-01') + '</li><li>“*Invalid mobile number” ' + todo('CR-02') + '</li>'
                    '<li>“Error: Invalid phone number” ' + todo('CR-03') + '</li><li>No message for a non numeric character ' + todo('CR-04') + '</li></ul>'),
               ])),
      'data': '<b>Mobile Number:</b> 9597001623<br><br><b>Consent Accepted:</b><ul><li>Yes</li><li>No</li></ul><br><b>Submitted Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': DONE,   # confirmed by the owner – do not change without the owner's instruction
      'fields': [
        (img('f02-close.png', 160), spec(Field_Name='(X) Close Icon', Field_Type='Icon',
            Action='After clicking this, navigate user to landing page by closing this pop up'), OK),
        (img('f02-field.png', 360), spec(Field_Name='Mobile Number', Field_Type='Text Field',
            Minimum_Character='10 Char', Maximum_Character='10 Char', Value_Type='User inputs',
            Input_Value_format='Numeric only',
            Action='User has to enter the MF linked mobile number.',
            Condition='Only numbers can be entered. Alphabets, spaces and special characters cannot be entered, and no message is shown. ' + todo('CR-04'),
            # Current live LOS behaviour (DISC-095); the new wording is tracked only in Pending Changes
            Validation=[
              '“*Required” – displayed when user clicks Continue CTA without entering the mobile number ' + todo('CR-01'),
              '“*Invalid mobile number” – displayed when user clicks Continue CTA with less than 10 digits, and on exit from the field ' + todo('CR-02'),
              '“Error: Invalid phone number” – displayed when the mobile number starts with 0 to 5 and the user clicks Continue CTA ' + todo('CR-03'),
            ]), OK),
        (states(('f02-consent.png', 'Before – unticked (default)'), ('f02-consent-ticked.png', 'After – ticked')), spec(Field_Name='(Checkbox)', Field_Type='Check box',
            Action='User has to click the Checkbox. Once this checkbox is clicked then only the Continue CTA has to be enabled'), OK),
        (img('f02-tnc.png', 120), spec(Field_Name='T&amp;C', Field_Type='Hyperlink',
            Action='User has to click this hyperlink to view the Terms and Conditions. On click, the system shall redirect the user to https://www.shriramcredit.in/terms-and-conditions (opens in a new tab, so the details entered on this screen are kept).'), OK),
        (img('f02-privacy.png', 180), spec(Field_Name='Privacy Policy', Field_Type='Hyperlink',
            Action='User has to click this hyperlink to view the Privacy Policy. On click, the system shall redirect the user to https://www.shriramcredit.in/privacy-policy (opens in a new tab, so the details entered on this screen are kept).'), OK),
        (states(('f02-cta.png', 'Before – disabled (grey) until the checkbox is ticked'), ('f02-cta-enabled.png', 'After – enabled once the checkbox is ticked')), spec(Field_Name='Continue', Field_Type='CTA (Button)',
            Action='On click, the system shall validate all conditions of this screen. If every condition is met, the system shall trigger the OTP to the entered mobile number and navigate the customer to the OTP verification screen. If any condition fails, the customer shall not be allowed to proceed and the respective validation shall be displayed.',
            Condition='CTA is disabled (grey) and cannot be clicked until the consent checkbox is ticked, so no validation is shown for the checkbox. Once enabled, validation order: mobile number entered → first digit 6 to 9 → 10 digits.'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 2 – OTP Verification (MF linked Mobile Number)',
  'screens': 'Screen 03) Enter OTP for MF linked Mobile Number Verification',
  'rows': [
    {
      'sl': '3',
      'shot': img('screen-03.png'),
      'func': 'User entering the OTP received on the MF linked mobile number to complete the mobile number verification',
      'desc': ('<p>On successful submission of the mobile number, the system shall send a 6 digit OTP to the MF linked '
               'mobile number and display the “Enter OTP” pop up over the landing page. The mobile number shall be displayed '
               'in masked format (+91, first 2 digits, XXXX, last 4 digits).</p>'
               + screen_content([
                   ('Pop up title', '“Enter OTP”'),
                   ('Close icon', '(X) at the top right'),
                   ('Sent message', '“A 6-digit OTP has been sent by Shriram Credit to” followed by the masked mobile number and the “Edit” link'),
                   ('OTP boxes', '6 single digit boxes'),
                   ('Resend line', '“Didn’t Receive OTP?” with the countdown timer (0:30 to 0:01), then the “Resend OTP” link'),
                   ('Experian consent checkbox text (first OTP verification only)', '“I hereby consent to appoint Shriram Credit as my authorised representative to receive my credit information from Experian for the purpose of providing/ evaluating loan offers.”'),
                   ('CTA', '“Submit OTP” – grey until all 6 digits are entered and the consent is ticked (when the checkbox is displayed), then yellow'),
                   ('Validation messages', '<ul><li>“Invalid OTP” ' + todo('CR-06') + '</li>'
                    '<li>“Maximum OTP retry limit reached. Please retry again after N minute(s).” – N is the time left in the 60 minute block</li>'
                    '<li>“Error: Maximum OTP resend limit reached. Please retry again after N minute(s).” – N is the time left in the 15 minute block</li>'
                    '<li>“Invalid request id” – OTP submitted after 30 seconds ' + todo('CR-09') + '</li>'
                    '<li>No message for a non numeric character ' + todo('CR-05') + '</li></ul>'),
               ])),
      'data': ('<b>OTP Entered:</b> 6 digit numeric<br><br>'
               '<b>OTP Verified:</b><ul><li>Yes</li><li>No</li></ul><br>'
               '<b>OTP Verified Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Resend Count:</b> 0–3<br><br>'
               '<b>Wrong Attempt Count:</b> 0–3<br><br>'
               '<b>Blocked Start Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Blocked End Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Experian Consent:</b><ul><li>Yes</li><li>No</li></ul>'),
      'status': DONE,   # confirmed by the owner – do not change without the owner's instruction
      'fields': [
        (img('f03-close.png', 160), spec(Field_Name='(X) Close Icon', Field_Type='Icon',
            Action='After clicking this, close the pop up and navigate the user to the landing page'), OK),
        (img('f03-sent.png', 360), spec(Field_Name='Masked Mobile Number', Field_Type='Display text',
            Prefilled_Value='Mobile number entered on the previous screen, masked as +91 + first 2 digits + XXXX + last 4 digits',
            Action='Display only, not editable'), OK),
        (img('f03-edit.png', 120), spec(Field_Name='Edit', Field_Type='Icon with hyperlink',
            Action='On click, navigate the user to the previous screen (Enter your MF linked Mobile Number). The mobile number entered by the user shall be prefilled in the field.'), OK),
        (img('f03-otp.png', 360), spec(Field_Name='Enter OTP', Field_Type='6 single character boxes',
            Minimum_Character='6 Char', Maximum_Character='6 Char', Value_Type='User inputs',
            Input_Value_format='Numeric only',
            Action='User has to enter the 6 digit OTP received on the MF linked mobile number.',
            Condition='Only numbers can be entered, up to 6 digits. Alphabets, spaces and special characters cannot be entered, and no message is shown. ' + todo('CR-05'),
            # Current live LOS behaviour (DISC-096, DISC-103)
            Validation=[
              '“Invalid OTP” – displayed on each wrong OTP, for the 1st, 2nd and 3rd back to back wrong attempt. Wrong attempts are counted only while the pop up stays open: if the customer closes the pop up and then enters a wrong OTP again, it is counted as the 1st attempt ' + todo('CR-06'),
              '“Maximum OTP retry limit reached. Please retry again after N minute(s).” – after 3 back to back wrong OTP attempts in the same pop up the customer is blocked for 60 minutes; displayed on the next attempt. N is the time left in the 60 minute block (e.g. a customer returning after 10 minutes sees 50)',
              '“Invalid request id” – displayed when the customer submits the OTP more than 30 seconds after it was sent (the OTP is valid for 30 seconds) ' + todo('CR-09'),
            ]), OK),
        (states(('f03-resend.png', 'Before – timer running, Resend OTP disabled'), ('f03-resend-enabled.png', 'After – timer ends, Resend OTP enabled')), spec(Field_Name='Resend OTP', Field_Type='Timer with hyperlink CTA',
            Action='The timer shall start at 0:30 and run down to 0:01. At 0 the Resend OTP CTA shall be enabled. On click, the OTP shall be sent again and the timer shall restart.',
            Condition='The customer can click Resend OTP 3 times back to back (1st, 2nd and 3rd) in the same pop up. On the next click the customer is blocked from resending for 15 minutes.',
            Validation='“Error: Maximum OTP resend limit reached. Please retry again after N minute(s).” – displayed when the customer clicks Resend OTP after the 3rd back to back resend. N is the time left in the 15 minute block (e.g. a customer returning after 10 minutes sees 5)'), OK),
        (states(('f03-consent.png', 'Before – unticked (default)'), ('f03-consent-ticked.png', 'After – ticked')), spec(Field_Name='(Checkbox) Experian consent', Field_Type='Check box',
            Action='User has to tick this checkbox to appoint Shriram Credit as the authorised representative to receive the credit information from Experian for the purpose of providing / evaluating loan offers.',
            Condition='Displayed only when the customer verifies the OTP for the first time. For a customer who has already verified the OTP earlier, the checkbox is not displayed. When displayed, Submit OTP CTA shall be enabled only when this checkbox is ticked and all 6 OTP digits are entered, so no validation is shown for the checkbox.'), OK),
        (states(('f03-cta.png', 'Before – disabled (grey) until all 6 digits are entered'), ('f03-cta-enabled.png', 'After – enabled once all 6 digits are entered')), spec(Field_Name='Submit OTP', Field_Type='CTA (Button)',
            Action='On click, the system shall validate the entered OTP. If the OTP is correct, the system shall trigger the Experian API with the mobile number to retrieve the credit score and navigate the customer to the PAN Verification screen. If the OTP is wrong, the customer shall not be allowed to proceed and the respective validation shall be displayed.',
            Condition='CTA is disabled (grey) and cannot be clicked until all 6 OTP digits are entered and the Experian consent checkbox is ticked (for a customer who has already verified the OTP earlier, the checkbox is not displayed and only the 6 digits are needed), so no validation is shown for these. Once enabled, the wrong OTP and block validations are shown under the Enter OTP field.'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 3 – PAN Verification',
  'screens': 'Screen 04) Enter PAN Details',
  'rows': [
    {
      'sl': '4',
      'shot': img('screen-04.png'),
      'func': 'User entering the Name as per PAN, DOB and PAN Number to verify the PAN',
      'desc': ('<p>On successful OTP verification the system shall navigate the customer to the PAN Details page. '
               'The mobile number verified in Sl. No 2 and 3 is carried forward and displayed as a non editable field. '
               'The Experian credit information call is triggered in the background; the customer is not made to wait for the response.</p>'
               + screen_content([
                   ('Header', 'Shriram Credit logo (left) and the logout icon (right)'),
                   ('Page title', '“PAN Details”'),
                   ('Sub text', '“Please verify your PAN to get the best loan offers”'),
                   ('Field labels', '“Mobile Number”, “Name as per PAN”, “DOB”, “PAN Number”'),
                   ('Placeholders', 'DOB: “DD/MM/YYYY”; PAN Number: “ABCDE 1234 F”'),
                   ('CTA', '“Continue”'),
                   ('Validation messages', '<ul><li>“*Required” – any field left empty ' + todo('CR-10') + '</li>'
                    '<li>“*Invalid date” – DOB typed before 01-Jan-1920 or after today ' + todo('CR-12') + '</li>'
                    '<li>PAN Number with fewer than 10 characters ' + todo('CR-16') + '</li>'
                    '<li>PAN character that does not fit its position – “1st character must be a letter” … “10th character must be a letter” (one message per position) ' + todo('CR-11') + '</li>'
                    '<li>“PAN verification failed” – name match below 60%, DOB not matching the PAN records, or PAN Number not available ' + todo('CR-13', 'CR-15', 'CR-17') + '</li></ul>'),
               ])
               + drop_off([
                   ('When', 'The customer leaves the journey on this page before the PAN verification is completed (e.g. closes the browser or tab, or logs out)'),
                   ('On return', 'When the customer comes back and logs in again with the mobile number (Sl. No 2) and OTP (Sl. No 3), on OTP verification success the customer lands on this PAN Details page'),
               ])),
      'data': ('<b>Mobile Number:</b> 9597001623 (carried from Sl. No 2)<br><br>'
               '<b>Name as per PAN:</b> up to 150 characters<br><br>'
               '<b>DOB:</b><br>DD-MMM-YYYY<br><br>'
               '<b>PAN Number:</b> ABCDE1234F<br><br>'
               '<b>Submitted Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Experian API Triggered:</b><ul><li>Yes</li><li>No</li></ul><br>'
               '<b>Experian Response:</b> ' + pend('P-09')),
      'status': DONE,   # confirmed by the owner – do not change without the owner's instruction
      'fields': [
        (img('f04-logout.png'), spec(Field_Name='Logout', Field_Type='Icon (top navigation, right corner)',
            Action='On click, the customer is logged out and lands on the Landing page (Sl. No 1), as it is the exit page.'), OK),
        (img('f04-mobile.png'), spec(Field_Name='Mobile Number', Field_Type='Display field',
            Prefilled_Value='Mobile number verified in Sl. No 2 and 3', Action='Display only, not editable'), OK),
        (img('f04-name.png'), spec(Field_Name='Name as per PAN', Field_Type='Text Field',
            Minimum_Character='1 Char', Maximum_Character='150 Char', Value_Type='User inputs', Input_Value_format='Alphabets (A–Z) and space only ' + todo('CR-14'),
            Action='User has to enter the name exactly as printed on the PAN card.',
            Condition='Numbers and special characters cannot be entered. Whatever the user types is captured in CAPITAL letters (e.g. “azhagar samy” is captured as “AZHAGAR SAMY”).'+RED,
            Validation=['“*Required” – displayed when the user clicks Continue CTA without entering the name ' + todo('CR-10'),
                        'Name match with the PAN records below 60% – “PAN verification failed” is displayed when the user clicks Continue CTA ' + todo('CR-13')]), OK),
        (states(('f04-dob.png', 'Before – type the date, or click the calendar icon'), ('f04-dob-calendar.png', 'After – calendar opened from the icon (date selected)'), ('f04-dob-invalid.png', 'Typed date outside 01-Jan-1920 to today – “*Invalid date” next to the DOB label')),
         spec(Field_Name='DOB', Field_Type='Text Field with calendar icon',
            Minimum_Character='10 Char', Maximum_Character='10 Char', Value_Type='User inputs or selects', Input_Value_format='Numeric, DD/MM/YYYY',
            Action='User can type the date of birth, or click the calendar icon and select it from the calendar pop up.',
            Condition='The calendar allows dates from 01-Jan-1920 up to today only; a date outside this range cannot be selected. Any date can be typed; a typed date before 01-Jan-1920 or after today (e.g. 05/01/1900, year 1010 or 9090) is not accepted and the field border turns red. The age limit (18 to 70 years) is not checked on this page – it is validated on the Curated Offers page, so customers outside the limit are not blocked here and can be tracked (how many come in beyond the limit).'+RED,
            Validation=['“*Required” – displayed when the user clicks Continue CTA without entering the DOB ' + todo('CR-10'),
                        '“*Invalid date” – displayed next to the DOB label when the typed date is before 01-Jan-1920 or after today ' + todo('CR-12'),
                        'DOB not matching the DOB fetched from the PAN records – “PAN verification failed” is displayed when the user clicks Continue CTA ' + todo('CR-15')]), OK),
        (states(('f04-pan.png', 'Before – empty'), ('f04-pan-filled.png', 'After – PAN shown with spaces: ABCDE 1234 F'), ('f04-pan-error.png', 'Error – field border turns red')), spec(Field_Name='PAN Number', Field_Type='Text Field',
            Minimum_Character='10 Char', Maximum_Character='10 Char', Value_Type='User inputs',
            Input_Value_format='ABCDE1234F – characters 1 to 5 letters, 6 to 9 numbers, 10th a letter. Any letter is accepted in the 4th place ' + todo('CR-18'),
            Action='User has to enter the 10 character PAN.',
            Condition='The PAN is shown with spaces as ABCDE 1234 F (e.g. CBOPA 8195 B). A character that does not fit its position cannot be entered, and a message for that position is shown at once next to the PAN Number label:<ul><li>“1st character must be a letter”</li><li>“2nd character must be a letter”</li><li>“3rd character must be a letter”</li><li>“4th character must be a letter”</li><li>“5th character must be a letter”</li><li>“6th character must be a number”</li><li>“7th character must be a number”</li><li>“8th character must be a number”</li><li>“9th character must be a letter”</li><li>“10th character must be a letter”</li></ul>E.g. CBOPA8195B and CBOCA8195B can both be entered. ' + todo('CR-11', 'CR-18') + RED,
            Validation=['“*Required” – displayed when the user clicks Continue CTA without entering the PAN Number ' + todo('CR-10'),
                        'PAN Number with fewer than 10 characters – error displayed next to the PAN Number label when the user clicks Continue CTA ' + todo('CR-16'),
                        'PAN Number not available in the PAN records – “PAN verification failed” is displayed when the user clicks Continue CTA ' + todo('CR-17')]), OK),
        (img('f04-cta.png'), spec(Field_Name='Continue', Field_Type='CTA (Button)',
            Action='On click, the system shall validate all the fields on this page and then verify the PAN details in this order, each check running only when the previous one passes:<ol><li>PAN Number – must be available in the PAN records (100% match);</li><li>DOB – must match the DOB fetched from the PAN records (100% match);</li><li>Name as per PAN – must match the name in the PAN records by 60% or more.</li></ol>The customer’s age (18 to 70 years) is not checked here – see DOB. If everything passes, the customer is taken to the next page (LOS to MF Central consent). If any check fails, the customer is not allowed to proceed and “PAN verification failed” is displayed. ' + todo('CR-13', 'CR-15', 'CR-17'),
            Condition='Always enabled.'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 4 – Mutual Fund Portfolio Fetch (MF Central)',
  'screens': 'Screen 05) LOS to MF Central Redirection consent page · Screen 06) LOS to MF Central Redirection loading page · Screen 07.1) PAN and Mobile Number Combination No Data Available',
  'rows': [
    {
      'sl': '5',
      'shot': img('screen-05.png'),
      'func': 'User giving consent to fetch the mutual fund portfolio from MF Central and clicking the “Check Credit Limit” CTA',
      'desc': ('<p>On successful PAN verification (Sl. No 4) the system shall navigate the customer to the Credit Limit Against Mutual Fund page. '
               'The PAN Number verified in Sl. No 4 is carried forward and displayed as a non editable field. '
               'The customer gives consent to fetch the mutual fund portfolio from MF Central and clicks Check Credit Limit; the customer is then redirected to MF Central, where the portfolio for the entered PAN and mobile number is fetched to determine the eligible credit limit and the loan offers. '
               'The left side of the page shows the loan highlights and the “How it works” steps (display only). '
               'The top navigation (Credit Score and Profile icons) is described in Sl. No 6.</p>'
               + screen_content([
                   ('Header', 'Top navigation – Shriram Credit logo (left); Credit Score icon and Profile icon (right) – see Sl. No 6'),
                   ('Left panel', '“Interest rates starting from 10.5% p.a.*”; “Get a Loan up to 75% of your eligible Mutual Fund portfolio”; “Interest-only EMI payments”; “Disbursal in 2 hours post application”'),
                   ('How it works', '“How it works” – “Apply for loan within mins.” with 9 steps:<ol>'
                    '<li>Check your eligibility, credit limit, and interest rates.</li>'
                    '<li>Select mutual fund units to pledge.</li>'
                    '<li>Complete your KYC verification.</li>'
                    '<li>Pledge your selected mutual fund units.</li>'
                    '<li>Your loan amount is approved, Sanction Letter with Key Fact Statement (KFS) is issued.</li>'
                    '<li>e-Sign the loan agreement.</li>'
                    '<li>Your loan account is ready to use.</li>'
                    '<li>Withdraw funds as needed.</li>'
                    '<li>Repay the loan at your convenience and regain complete control of your mutual fund holdings.</li></ol>'),
                   ('Card title', '“Credit Limit Against Mutual Fund”'),
                   ('Sub text', '“Mutual fund will be fetched from MF Central to determine the eligible credit limit and best loan offers”'),
                   ('Field label', '“PAN Number”'),
                   ('Consent checkbox text', '“I authorize Shriram Credit to fetch my mutual fund portfolio holdings from MF Central to assess my eligibility and credit limit for a Loan Against Mutual Funds.”'),
                   ('CTA', '“Check Credit Limit” – grey until the consent is ticked, then yellow'),
                   ('Validation messages', 'None on this page – the CTA stays grey until the consent is ticked'),
               ])
               + drop_off([
                   ('When', 'The customer leaves the journey on this page before clicking Check Credit Limit (e.g. closes the browser or tab)'),
                   ('On return', 'When the customer comes back and logs in again with the mobile number (Sl. No 2) and OTP (Sl. No 3), on OTP verification success the customer lands on this page, with the PAN Number prefilled'),
               ])),
      'data': ('<b>PAN Number:</b> ABCDE1234F (carried from Sl. No 4)<br><br>'
               '<b>MF Central Consent:</b><ul><li>Yes</li><li>No</li></ul><br>'
               '<b>Consent Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Check Credit Limit Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (img('f05-pan.png'), spec(Field_Name='PAN Number', Field_Type='Display field',
            Prefilled_Value='PAN Number verified in Sl. No 4, shown with spaces as ABCDE 1234 F', Action='Display only, not editable'), OK),
        (states(('f05-consent.png', 'Before – unticked (default)'), ('f05-consent-ticked.png', 'After – ticked')),
         spec(Field_Name='(Checkbox) MF Central consent', Field_Type='Check box',
            Action='User has to tick this checkbox to authorize Shriram Credit to fetch the mutual fund portfolio holdings from MF Central to assess the eligibility and credit limit for a Loan Against Mutual Funds.',
            Condition='Unticked by default. Check Credit Limit CTA is enabled only when this checkbox is ticked, so no validation is shown for the checkbox.'), OK),
        (states(('f05-cta.png', 'Before – disabled (grey) until the consent is ticked'), ('f05-cta-enabled.png', 'After – enabled once the consent is ticked')),
         spec(Field_Name='Check Credit Limit', Field_Type='CTA (Button)',
            Action='On click, the system shall record the MF Central consent and open the MF Central redirection pop up (Sl. No 7); after the 5 second countdown the customer is redirected to MF Central to fetch the mutual fund portfolio for the entered PAN Number and mobile number.',
            Condition='CTA is disabled (grey) and cannot be clicked until the consent checkbox is ticked, so no validation is shown.'), OK),
      ],
    },
    {
      'sl': '7',
      'shot': img('f07-redirect.png'),
      'func': 'MF Central redirection pop up after clicking “Check Credit Limit” – countdown, then redirect to MF Central',
      'desc': ('<p>On clicking Check Credit Limit (Sl. No 5) the system shall open the MF Central redirection pop up over the page. '
               'The pop up counts down from 5 seconds to 1 second (“Redirecting to MF Central in 5 seconds” … “1 seconds”) while the progress bar fills; '
               'when the countdown ends, MF Central checks the PAN and mobile number combination: if data is available the customer is redirected to MF Central (Sl. No 8), otherwise the “isn’t linked to the PAN” page is shown (Sl. No 7.1). '
               'If the customer clicks the close icon, a confirmation pop up asks whether to cancel the portfolio fetch.</p>'
               + screen_content([
                   ('Logo', 'MF Central logo'),
                   ('Countdown', '“Redirecting to MF Central in N seconds” – N counts down 5, 4, 3, 2, 1; a yellow progress bar fills as it counts'),
                   ('Heading', '“Here’s what you need to do”'),
                   ('Steps', '<ol><li>Enter the 6-digit OTP received from MF Central on your mobile number.</li><li>Select all the AMCs and continue</li></ol>'),
                   ('Note', '“Note You’ll return to the process automatically after completing this step.”'),
                   ('Close icon', '(X) at the top right'),
                   ('Cancel confirmation pop up', '“Are you sure you want to cancel your mutual fund portfolio fetch?” with “No, don’t” and “Yes, cancel”'),
               ])),
      'data': ('<b>Redirection Pop up Shown Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Cancel Clicked:</b><ul><li>Yes, cancel</li><li>No, don’t</li></ul><br>'
               '<b>Cancel Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Redirected to MF Central Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (img('f07-countdown.png'), spec(Field_Name='Redirection countdown', Field_Type='Timer with progress bar',
            Action='Starts at 5 seconds and counts down to 1 second; when it ends the customer is redirected to the MF Central page automatically.',
            Condition='The countdown stops while the cancel confirmation pop up is open.'), OK),
        (icon('f07-close.png'), spec(Field_Name='(X) Close icon', Field_Type='Icon',
            Action='On click, the system shall open the cancel confirmation pop up.'), OK),
        (img('f07-cancel.png'), spec(Field_Name='Cancel confirmation pop up', Field_Type='Pop up',
            Action='Shows “Are you sure you want to cancel your mutual fund portfolio fetch?” with two CTAs: “No, don’t” and “Yes, cancel”.'), OK),
        (img('f07-no.png'), spec(Field_Name='No, don’t', Field_Type='CTA (text button)',
            Action='On click, the confirmation pop up closes and the redirection pop up continues, with the countdown starting again from 5 seconds.'), OK),
        (img('f07-yes.png'), spec(Field_Name='Yes, cancel', Field_Type='CTA (Button)',
            Action='On click, both pop ups close, the portfolio fetch is cancelled and the customer is back on the LOS to MF Central consent page (Sl. No 5).'), OK),
      ],
    },
    {
      'sl': '7.1',
      'shot': img('screen-09.png'),
      'func': 'PAN and mobile number not linked – MF Central has no data for the combination',
      'desc': ('<p>After the redirection countdown (Sl. No 7), when MF Central has no data for the PAN and mobile number combination, the customer is not taken to MF Central; '
               'a separate page is shown saying the mobile number is not linked to the PAN entered.</p>'
               + screen_content([
                   ('Header', 'Top navigation – see Sl. No 6'),
                   ('Illustration', 'Three cards with question marks'),
                   ('Message', '“The identifier below isn’t linked to the PAN you entered”'),
                   ('Mobile number', 'Phone icon with the masked mobile number (e.g. +919XXXX1623)'),
                   ('CTA', '“Refresh” with the refresh icon'),
               ])),
      'data': ('<b>Not Linked Page Shown Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Refresh Clicked:</b><ul><li>Yes</li><li>No</li></ul><br>'
               '<b>Refresh Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (img('f09-message.png'), spec(Field_Name='Not linked message', Field_Type='Display text',
            Action='“The identifier below isn’t linked to the PAN you entered” – display only.'), OK),
        (img('f09-mobile.png'), spec(Field_Name='Mobile number', Field_Type='Display field',
            Prefilled_Value='Mobile number verified in Sl. No 2 and 3, masked as +91 + first digit + XXXX + last 4 digits',
            Action='Display only, not editable'), OK),
        (icon('f09-refresh.png'), spec(Field_Name='Refresh', Field_Type='CTA',
            Action='On click, the MF Central fetch is tried again ' + pend('P-21')), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 5 – Mutual Fund Portfolio Fetching',
  'screens': 'MF Central pages (owned by MF Central – LOS has no access; issues raised to MF Central by mail): Screen 07.2) OTP · 07.3) Select AMCs · 07.4) Portfolio Fetching · 07.5) Portfolio Discovery Complete',
  'rows': [
    {
      'sl': '8',
      'shot': img('screen-08.png'),
      'func': 'User entering the 6-digit OTP received from MF Central and clicking “Authenticate with OTP”',
      'desc': ('<p>After the redirection countdown (Sl. No 7), when MF Central has data for the PAN and mobile number combination, the customer is taken to the MF Central page (outside the LOS). '
               'MF Central sends a 6-digit OTP to the mobile number; the customer enters it and clicks Authenticate with OTP to authorise sharing of the mutual fund portfolio for Loan Against Mutual Funds. <b>MF Central page:</b> this page is owned and run by MF Central, outside the LOS – the LOS redirects the customer to MF Central and MF Central redirects the customer back to the LOS when its process is complete. The LOS has no access to change it; any functional issue on this page is raised to MF Central by mail.</p>'
               + screen_content([
                   ('Logo', 'MF Central logo'),
                   ('Usecase card', '“Usecase: Loan Against Mutual Funds”; “By authenticating, you authorize requesting platform registered with SEBI/RBI to securely access your mutual fund portfolio data from MF Central for Loan Against Mutual Funds”'),
                   ('OTP label', '“Enter your 6-digit OTP”'),
                   ('OTP boxes', '6 boxes; the digits are masked as dots'),
                   ('CTA', '“Authenticate with OTP” – light until all 6 digits are entered, then dark'),
                   ('Security card', '“Secure Authentication for Portfolio Access”: We do not store your OTP or sensitive credentials; Data is end to end encrypted and securely shared only on authentication of OTP by Investor; Access is limited to Personal Finance Management only; Consent artifact is valid for one time data sharing; MF Central follows an every time consent model for sharing the data'),
               ])),
      'data': ('<b>MF Central OTP Authenticated Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>MF Central OTP Status:</b><ul><li>Success</li><li>Failure</li></ul>'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (img('f08-usecase.png'), spec(Field_Name='Usecase card', Field_Type='Display',
            Action='Shows the use case (Loan Against Mutual Funds) and the authorisation text – display only.'), OK),
        (states(('f08-otp.png', 'Before – empty'), ('f08-otp-filled.png', 'After – 6 digits entered, shown as dots')),
         spec(Field_Name='Enter your 6-digit OTP', Field_Type='OTP field (6 boxes)',
            Minimum_Character='6 Char', Maximum_Character='6 Char', Input_Value_format='Numeric, masked',
            Action='User has to enter the 6-digit OTP received from MF Central on the mobile number.',
            Validation='Wrong OTP handling is done by MF Central (not controlled by the LOS).'), OK),
        (states(('f08-auth.png', 'Before – light, until 6 digits are entered'), ('f08-auth-enabled.png', 'After – enabled once 6 digits are entered')),
         spec(Field_Name='Authenticate with OTP', Field_Type='CTA (Button)',
            Action='On click with the correct OTP, the customer moves to Select AMCs (Sl. No 9).',
            Condition='Enabled only when all 6 digits are entered.'), OK),
      ],
    },
    {
      'sl': '9',
      'shot': img('screen-10.png'),
      'func': 'User selecting the AMCs whose mutual funds are to be fetched and clicking “Continue to Portfolio Import”',
      'desc': ('<p>MF Central lists every AMC in which the customer holds mutual funds, with the market value of the holding. '
               'The customer selects the AMCs to share; only the funds of the selected AMCs are fetched – funds of AMCs that are not selected are not fetched. <b>MF Central page:</b> this page is owned and run by MF Central, outside the LOS – the LOS redirects the customer to MF Central and MF Central redirects the customer back to the LOS when its process is complete. The LOS has no access to change it; any functional issue on this page is raised to MF Central by mail.</p>'
               + screen_content([
                   ('Logo', 'MF Central logo'),
                   ('Usecase', '“Usecase: Loan Against Mutual Funds”'),
                   ('Title', '“Select AMCs for Loan Assessment”'),
                   ('Select all', '“Select All AMCs” checkbox'),
                   ('AMC list', 'One row per AMC: checkbox, AMC logo, AMC name (e.g. DSP Mutual Fund, HDFC Mutual Fund, PPFAS Mutual Fund, Shriram Mutual Fund) and “MARKET VALUE” (e.g. ₹20,008.48)'),
                   ('CTA', '“Continue to Portfolio Import” – grey until at least one AMC is selected'),
               ])),
      'data': ('<b>AMCs Listed:</b> names and market values shown<br><br>'
               '<b>AMCs Selected:</b> names of the selected AMCs<br><br>'
               '<b>Continue Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (states(('f10-selectall.png', 'Before – unticked'), ('f10-selectall-ticked.png', 'After – ticked')),
         spec(Field_Name='Select All AMCs', Field_Type='Check box',
            Action='Ticking selects every AMC in the list; unticking clears them all.',
            Condition='Ticked automatically when every AMC is selected one by one; unticked when any AMC is unselected.'), OK),
        (states(('f10-amc.png', 'Before – not selected'), ('f10-amc-ticked.png', 'After – selected (row highlighted)')),
         spec(Field_Name='AMC row', Field_Type='Check box with AMC logo, name and market value',
            Action='User ticks each AMC whose funds are to be fetched.',
            Condition='Only the selected AMCs’ funds are fetched; unselected AMCs’ funds are not fetched.'), OK),
        (states(('f10-cta.png', 'Before – disabled (grey) until an AMC is selected'), ('f10-cta-enabled.png', 'After – enabled')),
         spec(Field_Name='Continue to Portfolio Import', Field_Type='CTA (Button)',
            Action='On click, MF Central starts fetching the portfolio of the selected AMCs (Sl. No 10).',
            Condition='Disabled until at least one AMC is selected.'), OK),
      ],
    },
    {
      'sl': '10',
      'shot': img('screen-10-fetch.png'),
      'func': 'MF Central fetching the mutual fund portfolio of the selected AMCs',
      'desc': ('<p>After Continue to Portfolio Import, MF Central shows the Fetching Your Portfolio screen while it connects and fetches the portfolio of the selected AMCs. '
               'No action is needed from the customer; when the fetch is complete the Portfolio Discovery Complete screen is shown (Sl. No 11). <b>MF Central page:</b> this page is owned and run by MF Central, outside the LOS – the LOS redirects the customer to MF Central and MF Central redirects the customer back to the LOS when its process is complete. The LOS has no access to change it; any functional issue on this page is raised to MF Central by mail.</p>'
               + screen_content([
                   ('Logo', 'MF Central logo'),
                   ('Icon', 'Portfolio icon with an arrow'),
                   ('Title', '“Fetching Your Portfolio...”'),
                   ('Sub text', '“Connecting to MF Central and fetching your investment data”'),
                   ('Progress steps', '“Connecting to MF Central” (purple bar, loading icon) and “Fetching your portfolio” (green bar, shield icon)'),
                   ('Status line', '“Processing portfolio data” with three dots'),
                   ('Footer', '“256-bit encryption” · “ISO 27001 compliant”'),
               ])),
      'data': ('<b>Portfolio Fetch Started Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Portfolio Fetch Status:</b><ul><li>Success</li><li>Failure</li></ul>'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (img('f10-steps.png'), spec(Field_Name='Progress steps', Field_Type='Progress bars',
            Action='Shows the two steps – Connecting to MF Central, then Fetching your portfolio – as they progress; display only.',
            Condition='Failure handling is done by MF Central (not controlled by the LOS).'), OK),
        (img('f10-processing.png'), spec(Field_Name='Processing portfolio data', Field_Type='Status text',
            Action='Display only, shown while the data is processed. When the fetch completes the customer moves to Sl. No 11 automatically.'), OK),
      ],
    },
    {
      'sl': '11',
      'shot': img('screen-11.png'),
      'func': 'Portfolio Discovery Complete – MF Central confirms the fetch and redirects the customer back to the LOS',
      'desc': ('<p>When the portfolio is fetched, MF Central shows the Portfolio Discovery Complete screen and redirects the customer back to the LOS within 3 seconds '
               '(“Redirecting in 3s” counting down to 0s), to the Redirecting to Dashboard page in the LOS (Sl. No 12). <b>MF Central page:</b> this page is owned and run by MF Central, outside the LOS – the LOS redirects the customer to MF Central and MF Central redirects the customer back to the LOS when its process is complete. The LOS has no access to change it; any functional issue on this page is raised to MF Central by mail.</p>'
               + screen_content([
                   ('Logo', 'MF Central logo'),
                   ('Icon', 'Green tick'),
                   ('Title', '“Portfolio Discovery Complete!”'),
                   ('Message', '“Your mutual fund portfolio has been successfully fetched and will now be sent to the Requested Platform.”'),
                   ('Status', '“Data fetched successfully” – “All portfolio information secured”'),
                   ('Redirect', '“Redirecting in Ns” with an arrow – N counts down from 3 to 0'),
                   ('Footer', '“256-bit encryption” · “ISO 27001 compliant”'),
               ])),
      'data': ('<b>Portfolio Fetch Completed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Redirected to LOS Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (img('f12-status.png'), spec(Field_Name='Data fetched successfully', Field_Type='Status banner',
            Action='Confirms the portfolio was fetched – display only.'), OK),
        (img('f12-redirect.png'), spec(Field_Name='Redirecting in Ns', Field_Type='Timer',
            Action='Counts down from 3 seconds to 0; then the customer is redirected to the LOS – Redirecting to Dashboard (Sl. No 12).'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 6 – Mutual Fund Portfolio Processing',
  'screens': 'Screen 08) MF Central to LOS Redirecting Page · 09) Fetching Mutual Fund Portfolio · 10) Analysing Mutual Fund Portfolio · 11) Generating Loan Offers',
  'rows': [
    {
      'sl': '12',
      'shot': img('screen-13.png'),
      'func': 'Customer returns from MF Central to the LOS – Redirecting to Dashboard',
      'desc': ('<p>After MF Central redirects the customer back (Sl. No 11), the LOS shows the Redirecting to Dashboard screen. '
               'No action is needed from the customer; the Fetching Mutual Fund Portfolio screen opens automatically (Sl. No 13).</p>'
               + screen_content([
                   ('Header', 'Top navigation – see Sl. No 6'),
                   ('Message', '“Redirecting to Dashboard...”'),
               ])),
      'data': '<b>Returned to LOS Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
    },
    {
      'sl': '13',
      'shot': img('screen-14.png'),
      'func': 'LOS fetching the mutual fund portfolio received from MF Central',
      'desc': ('<p>The LOS shows a loader pop up over the Credit Limit Against Mutual Fund page while it fetches the mutual fund portfolio shared by MF Central. No action is needed from the customer; the next screen opens automatically (Sl. No 14).</p>'
               + screen_content([
                   ('Loader', 'Animated placeholder cards – only the loader pop up is shown; the page behind is blurred'),
                   ('Title', '“Fetching your mutual fund portfolio..”'),
                   ('Sub text', '“This might take a min, thanks for your patience”'),
               ])),
      'data': ('<b>Portfolio Received in LOS Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Portfolio Fetch Status:</b><ul><li>Success</li><li>Failure</li></ul>'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
    },
    {
      'sl': '14',
      'shot': img('screen-15.png'),
      'func': 'LOS analysing the mutual fund portfolio',
      'desc': ('<p>The LOS shows a loader pop up over the (blurred) Curated Offers page while it analyses the portfolio – eligible and non eligible funds and their values. No action is needed from the customer; the next screen opens automatically (Sl. No 15).</p>'
               + screen_content([
                   ('Loader', 'Animated placeholder cards – only the loader pop up is shown; the page behind is blurred'),
                   ('Title', '“Analyzing your mutual fund portfolio..”'),
                   ('Sub text', '“This might take a min, thanks for your patience”'),
               ])),
      'data': '<b>Portfolio Analysis Completed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
    },
    {
      'sl': '15',
      'shot': img('screen-16-gen.png'),
      'func': 'LOS generating the best loan offers',
      'desc': ('<p>The LOS shows a loader pop up over the (blurred) Curated Offers page while it generates the loan offers from the analysed portfolio. No action is needed from the customer; the next screen opens automatically (the Curated Offers page, Sl. No 16).</p>'
               + screen_content([
                   ('Loader', 'Animated placeholder cards – only the loader pop up is shown; the page behind is blurred'),
                   ('Title', '“Generating best loan offers for you”'),
                   ('Sub text', '“This might take a min, thanks for your patience”'),
               ])),
      'data': '<b>Loan Offers Generated Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
    },
  ],
 },
 {
  'title': 'Module 7 – Curated Offers',
  'screens': 'Screen 12) Curated Offers Page · 12.1.1 – 12.1.3) How is it calculated · 12.2) Refresh portfolio · 12.2) Curated offers page for drop off view',
  'rows': [
    {
      'sl': '16',
      'shot': img('screen-16.png'),
      'func': 'Customer viewing the credit limit and loan offer worked out from the mutual fund portfolio, and starting the application',
      'desc': ('<p>After the loan offers are generated (Sl. No 15), the customer lands on the Curated Offers page. '
               'It shows the credit limit worked out from the eligible mutual fund portfolio, the interest rate, processing fee and tenure, '
               'the total portfolio value and every mutual fund fetched from MF Central. Every time the customer lands on this page a green toast “Portfolio fetched successfully” is shown and disappears after 3 seconds. The customer clicks Start Application to continue to the mutual fund selection (location access Sl. No 17.1, then Sl. No 17). '
               'The 18 to 70 years age limit (from the DOB entered in Sl. No 4) is checked on this page. '
               'The offer card comes from the LMS: a product created by the OPS Maker, approved by the OPS Checker and then enabled for SCCL LOS by the OPS Checker (and within its validity – an expired or unmapped product shows no card) is shown as a card – Interest Rate and Tenure in Months (min – max) are taken from the LMS product; Credit Limit and Processing Fee are calculated by the LOS (LMS PRD INT-L01). '
               'The customer was created as a client in the LMS when the portfolio was fetched from MF Central (Sl. No 13): the verified PAN details of Sl. No 4 (Name as per PAN, DOB, PAN) with a Client ID (first letter of the first name + 9 digits) – until then the LOS only keeps them (LMS PRD INT-L03). '
               'Clicking Start Application on a product card creates the LAN (loan application number) in the LOS; it is kept in the LOS only and reaches the LMS as a DRAFT when Continue is clicked on the Application Summary (Sl. No 18, LMS PRD INT-L04). '
               'Written from the prototype screen – to be checked against UAT ' + pend('P-23') + '</p>'
               + screen_content([
                   ('Header', 'Top navigation – see Sl. No 6'),
                   ('Banner', 'Ticker – scrolls up through three messages one after another and repeats: “Borrow only what you need and pay interest only on the utilised amount”, “Avail a loan of up to 75% of your eligible Mutual Fund portfolio”, “Quick digital process with fast loan disbursal”'),
                   ('Title', '“Curated offers for you”'),
                   ('Sub text', '“Processing fee and monthly EMI shown are indicative. Final values will depend on the actual loan amount availed.”'),
                   ('Hover messages', 'Interest Rate: “The interest rate applicable to your loan. Interest is charged only on the amount you withdraw from your sanctioned credit limit.” · Processing Fee: “A one-time processing fee charged on your sanctioned loan limit at the time of loan disbursal. Taxes, if applicable, will be charged extra.” · Tenure in Months: “The repayment period applicable to your loan facility. The tenure shown is indicative and subject to the terms of your loan agreement.”'),
                   ('Product card', '“Credit Limit” with the amount (e.g. ₹ 6,19,13,200, underlined and clickable); “Interest Rate” (e.g. 10.50% p.a.), “Processing Fee” (e.g. ₹ 3,09,566), “Tenure in Months” (e.g. 12 - 72); CTA “Start Application”'),
                   ('Portfolio summary', '“Total Portfolio Value” (e.g. ₹ 12,04,62,749.99); “Last updated: DD-MM-YYYY HH:MM:SS” with “Refresh portfolio”'),
                   ('Mobile strip', 'Masked mobile number (e.g. +919XXXX1623), number of securities and total value (e.g. 13 Security • ₹ 12,04,62,749.99)'),
                   ('Fund cards', 'One card per mutual fund: AMC logo, fund name, “Folio No.”, “No. of Units”, “Current Value”'),
                   ('Validation messages', 'Red tag at the top of the product card: “Applicant must be between 18 to 70 years of age.” – when the customer’s age is outside 18 to 70; “Minimum ₹ 10,000 credit limit required” – when the credit limit is below ₹ 10,000'),
                   ('Success toast', '“Portfolio fetched successfully” – shown at the bottom of the page only when the portfolio has just been fetched from MF Central; “Portfolio refreshed successfully” when it has just been refreshed (Sl. No 16.2). Disappears automatically after 3 seconds and is not shown again on a reload or on coming back to this page'),
               ])
               + drop_off([
                   ('When', 'The customer leaves the journey on this page without clicking Start Application'),
                   ('On return', 'After logging in again with the mobile number (Sl. No 2) and OTP (Sl. No 3), the customer lands on the drop off view of this page (Sl. No 16.3) ' + pend('P-23')),
               ])),
      'data': ('<b>Credit Limit:</b> amount<br><br>'
               '<b>Interest Rate:</b> 10.5% p.a.<br><br>'
               '<b>Processing Fee:</b> amount (slab on the sanctioned limit, without GST)<br><br>'
               '<b>Tenure in Months:</b> 12 - 72<br><br>'
               '<b>Total Portfolio Value:</b> amount<br><br>'
               '<b>Number of Securities:</b> number<br><br>'
               '<b>Age Check:</b><ul><li>Within 18 to 70</li><li>Outside 18 to 70</li></ul><br>'
               '<b>Curated Offers Viewed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>Start Application Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (states(('f16-tk1.png', 'Message 1'), ('f16-tk2.png', 'Message 2'), ('f16-tk3.png', 'Message 3')),
         spec(Field_Name='Info banner (ticker)', Field_Type='Ticker – vertical scrolling text',
            Action='Display only. The banner holds three messages; each one scrolls up and is replaced by the next, then the ticker starts again from the first:<ol><li>“Borrow only what you need and pay interest only on the utilised amount”</li><li>“Avail a loan of up to 75% of your eligible Mutual Fund portfolio”</li><li>“Quick digital process with fast loan disbursal”</li></ol>',
            Condition='Shown on the Curated Offers page and its drop off view (Sl. No 16.3). How long each message stays on screen to be confirmed ' + pend('P-23')), OK),
        (img('f16-offer.png'), spec(Field_Name='Product card', Field_Type='Card',
            Action='Shows the loan offer: Credit Limit (clickable), Interest Rate, Processing Fee, Tenure in Months and the Start Application CTA (there is no KFS document row on the card – UAT 29-11-2026). Each element is described below.'), OK),
        (img('f16-cl.png'), spec(Field_Name='Credit Limit', Field_Type='Amount (hyperlink) – in the product card',
            Value_Type='₹ (X) – amount in Indian format, e.g. ₹ 5,19,98,881',
            Action='Shows the maximum credit limit worked out by the SCCL BRE from the fetched portfolio. The amount is clickable (the cursor turns into a hand on hover): on click, the customer is taken to the How is it calculated page with the All Portfolio tab selected (Sl. No 16.1).',
            Note='<b>SCCL BRE (owner, 06-12-2026):</b> the customer selects the AMCs in MF Central and the holdings of those AMCs are fetched. The BRE is then applied to the fetched portfolio:'
              '<ol><li>Each holding is checked against the SCCL list of funds approved for the LAMF journey and marked <b>eligible</b> or <b>non-eligible</b>.</li>'
              '<li>Each eligible holding gets the LTV % of its fund category.</li>'
              '<li><b>Credit limit = the sum of (current value &times; LTV %) of every eligible holding</b> – the same figure as “Credit Limit Available” on the How is it calculated page (Sl. No 16.1), where every step is set out.</li></ol>'
              'Example: an equity fund of ₹ 1,00,000 at 45% gives ₹ 45,000 and a debt fund of ₹ 1,00,000 at 75% gives ₹ 75,000, so the credit limit is ₹ 1,20,000. '
              '<b>LTV % (owner, 06-12-2026):</b> equity funds <b>45%</b>, debt funds <b>75%</b>. The category is set per fund by the BRE, not by the fund’s name – in the UAT portfolio the 45% funds are HSBC Small Cap, Nippon India Taiwan Equity, Whiteoak Large &amp; Mid Cap and Canara Robeco Large Cap, while Kotak Corporate Bond, SBI Savings, Edelweiss NIFTY PSU Bond, <b>Axis Quant</b> and the <b>ICICI Prudential Global Stable Equity (FOF)</b> are all at 75%. '
              'Where the list of approved funds and each fund’s category are maintained is to be confirmed ' + pend('P-25')), OK),
        (img('f16-tip-rate.png'), spec(Field_Name='Interest Rate', Field_Type='Display value with hover message – in the product card',
            Value_Type='(X)% p.a. – X is the <b>Rate of Interest</b> of the LMS product mapped to the SCCL LOS (e.g. 10.5, shown as 10.50% p.a.)',
            Action='Display only. On hover the cursor turns into a hand (as on Start Application) and (tap on mobile) the message is shown: “The interest rate applicable to your loan. Interest is charged only on the amount you withdraw from your sanctioned credit limit.”'), OK),
        (img('f16-tip-fee.png'), spec(Field_Name='Processing Fee', Field_Type='Display value with hover message – in the product card',
            Value_Type='₹ (X) – amount in Indian format, worked out on the sanctioned limit (shown without GST):'
              '<table class="mini"><tr><th>Sanctioned limit</th><th>Processing fee</th></tr>'
              '<tr><td>Below ₹ 1,50,000</td><td>₹ 1,499 (flat)</td></tr>'
              '<tr><td>₹ 1,50,000 to ₹ 10,00,000</td><td>1% of the credit limit</td></tr>'
              '<tr><td>Above ₹ 10,00,000 to ₹ 50,00,000</td><td>0.8% of the credit limit</td></tr>'
              '<tr><td>Above ₹ 50,00,000</td><td>0.5% of the credit limit</td></tr></table>'
              'It is worked out on the <b>credit limit shown on this card</b>, is <b>inclusive of Lien Marking, Lien Removal and Stamp Duty</b> and is <b>exclusive of GST</b>. '
              'Exactly ₹ 1,50,000 and exactly ₹ 10,00,000 fall in the 1% slab and exactly ₹ 50,00,000 in the 0.8% slab. '
              'e.g. credit limit ₹ 6,19,13,200 (above ₹ 50,00,000) → 0.5% = ₹ 3,09,566 (owner, 06-12-2026)',
            Action='Display only. On hover the cursor turns into a hand (as on Start Application) and (tap on mobile) the message is shown: “A one-time processing fee charged on your sanctioned loan limit at the time of loan disbursal, inclusive of Lien Marking, Lien Removal and Stamp Duty. Taxes, if applicable, will be charged extra.”'), OK),
        (img('f16-tip-tenure.png'), spec(Field_Name='Tenure in Months', Field_Type='Display value with hover message – in the product card',
            Value_Type='(X) – (Y): the <b>minimum and the maximum</b> of the tenure list of the LMS product mapped to the SCCL LOS (e.g. the product allows 12, 24, 36, 48, 60, 72 months → <b>12 - 72</b>); one value when the product has a single tenure',
            Action='Display only. On hover the cursor turns into a hand (as on Start Application) and (tap on mobile) the message is shown: “The repayment period applicable to your loan facility. The tenure shown is indicative and subject to the terms of your loan agreement.”'), OK),
        (states(('f16-start.png', 'Enabled – age within 18 to 70'), ('f16-offer-age.png', 'Disabled – age outside 18 to 70')),
         spec(Field_Name='Start Application', Field_Type='CTA (Button)',
            Action='On click, the customer continues to the mutual fund selection – location access (Sl. No 17.1), then the Mutual Fund Selection page (Sl. No 17).',
            Condition='When the customer’s age (from the DOB entered in Sl. No 4) is outside 18 to 70, the CTA is disabled and the age message is shown.'), OK),
        (img('f16-age.png'), spec(Field_Name='Age validation', Field_Type='Validation message',
            Validation='“Applicant must be between 18 to 70 years of age.” – shown on this page only, when the age is outside 18 to 70 (customers are not blocked at PAN verification, so they can be tracked), as a red tag at the top of the product card (owner, 29-11-2026); Start Application is disabled.'), OK),
        (img('f16-minlimit.png'), spec(Field_Name='Minimum credit limit', Field_Type='Validation message (red tag on the product card)',
            Validation='“Minimum ₹ 10,000 credit limit required” – when the credit limit worked out from the portfolio is below ₹ 10,000 (minimum credit limit ₹ 10,000, maximum ₹ 2,00,00,000), shown as a red tag at the top of the product card; the card has no Start Application CTA, so the customer cannot continue (UAT screenshot, 29-11-2026).'), OK),
        (img('f16-noproduct.png'), spec(Field_Name='No product card', Field_Type='Condition – product card not shown',
            Condition='A product card is shown only for an LMS product that is Active, mapped to SCCL LOS (Update Product Access Policy) and within its validity (Valid From – Valid Till). When the product has expired or is not mapped to SCCL LOS, no product card is shown – the page shows the title and the portfolio only, and there is no Start Application (UAT screenshot, 01-12-2026; LMS PRD INT-L01).'), OK),
        (img('f16-tpv.png'), spec(Field_Name='Total Portfolio Value', Field_Type='Display value',
            Action='Total current value of all the mutual funds fetched – display only.'), OK),
        (img('f16-lu.png'), spec(Field_Name='Last updated / Refresh portfolio', Field_Type='Display date and time + hyperlink',
            Action='Shows when the portfolio was last fetched. Refresh portfolio is a link: on hover the cursor turns into a hand; on click, the Refresh portfolio pop up opens (Sl. No 16.2).'), OK),
        (img('f16-strip.png'), spec(Field_Name='Mobile strip', Field_Type='Display',
            Action='Masked mobile number, number of securities and total value – display only.'), OK),
        (states(('f16-toast.png', 'After the portfolio is fetched'), ('f16-toast-refresh.png', 'After Refresh Portfolio')),
         spec(Field_Name='Portfolio success toast', Field_Type='Toast message (green, bottom of the page)',
            Action='“Portfolio fetched successfully” is shown only when the customer reaches this page straight after the portfolio has been fetched from MF Central (Sl. No 12 – 15). Right after Refresh Portfolio (Sl. No 16.2) the toast reads “Portfolio refreshed successfully”. It is shown once and then not again – reloading the page, coming back from How is it calculated (Sl. No 16.1) or logging in again shows no toast.',
            Condition='Disappears automatically after 3 seconds.'), OK),
        (img('f16-fund.png'), spec(Field_Name='Fund card', Field_Type='Display card (one per fund)',
            Action='AMC logo, fund name, Folio No., No. of Units and Current Value of each fund – display only.'), OK),
      ],
    },
    {
      'sl': '16.1',
      'shot': img('screen-16-1.png'),
      'func': 'Customer viewing how the credit limit is calculated – All, Eligible and Non-Eligible portfolio',
      'desc': ('<p>Opened by clicking the Credit Limit amount on the Curated Offers page (Sl. No 16). '
               'It explains the credit limit: total portfolio value, minus the non-eligible portfolio, gives the eligible portfolio and the credit limit available. '
               'Three tabs list the funds – All, Eligible Portfolio and Non-Eligible Portfolio; non-eligible funds carry a “Not Eligible” strip and a credit limit of ₹ 0.</p>'
               '<p><b>Calculation (owner, 08-12-2026).</b> Nothing on this page is a fixed figure – every value is worked out from the fetched portfolio. '
               'The owner shared the MF Central mock fund list on 08-12-2026; it holds one row per holding with <b>ISIN</b>, <b>Scheme Name</b>, <b>AMC</b>, '
               '<b>Fund Type</b> (Equity / Debt), <b>Eligible</b> (Y / N), <b>NAV</b>, <b>LTV %</b> and <b>No of Units</b>. '
               'The <b>fund name</b>, <b>Folio No.</b>, <b>Pledgeable Units</b> and the <b>NAV</b> are shown or used on this page; the NAV is not displayed but drives the calculation:</p>'
               '<ul><li><b>Current Value</b> (per fund) = Pledgeable Units &times; NAV</li>'
               '<li><b>Credit Limit</b> (per fund) = Current Value &times; the LTV % of that fund’s category (equity 45%, debt 75%) – a non-eligible fund has no LTV, so its credit limit is ₹ 0</li>'
               '<li><b>Total Portfolio Value</b> = the sum of every fund’s Current Value</li>'
               '<li><b>Eligible Portfolio Value</b> = the sum of the eligible funds’ Current Value</li>'
               '<li><b>Non-Eligible Portfolio Value</b> = the sum of the non-eligible funds’ Current Value</li>'
               '<li><b>Credit Limit Available</b> = the sum of every fund’s Credit Limit – the same amount as “Your maximum credit limit is” at the top of the page and the Credit Limit on the product card (Sl. No 16)</li></ul>'
               '<p><b>How the numbers are shown (owner, 08-12-2026) – the rule for the whole journey.</b> '
               '<b>Units</b> always carry <b>3 decimals</b> (67891.247). An <b>amount</b> – current value, market value, pledge value – always carries '
               '<b>2 decimals</b>, rounded. A <b>credit limit</b> or <b>Max Limit</b> carries <b>no decimals at all</b>, and the decimals are '
               '<b>dropped, not rounded</b>: ₹ 12,345.67 is shown as ₹ 12,345. The same rule is applied on the Curated Offers page (Sl. No 16), '
               'the Mutual Fund Selection page (Sl. No 17) and the Loan details pop up. The <b>Selected Units</b> figure is to be confirmed by the owner ' + pend('P-25') + '</p>'
               '<p><b>Prototype review aid.</b> On the <b>development site only</b>, every worked-out figure on this page and on the Curated Offers page carries a small <b>?</b>. '
               'Clicking it opens a panel with the inputs and where each one comes from, the formula, the arithmetic with the real numbers, the rounding applied and the result. '
               'It is a review aid for the UAT, is not part of the live screen, is not published on production, and is not shown in the screenshots in this document.</p>'
               + screen_content([
                   ('Header', 'Top navigation – see Sl. No 6'),
                   ('Back link', '“Loan Against Mutual Funds” with the back arrow'),
                   ('Credit limit', '“Your maximum credit limit is” with the amount and a coins image'),
                   ('Description', '“We determine your credit limit based on your eligible mutual fund portfolio and our lending policies. This is the maximum amount you can borrow.”'),
                   ('Calculation', '“Total Portfolio Value”, “Non-Eligible Portfolio Value” (minus), “Eligible Portfolio Value”, “Credit Limit Available”'),
                   ('Tabs', '“All”, “Eligible Portfolio”, “Non-Eligible Portfolio”'),
                   ('Mobile strip', 'Masked mobile number and number of securities in the selected tab'),
                   ('Fund cards', 'AMC logo, fund name, “Folio No.”, “Pledgeable Units”, “Current Value”, “Credit Limit”; “Not Eligible” strip on non-eligible funds'),
               ])),
      'data': ('<b>Tab Viewed:</b><ul><li>All</li><li>Eligible Portfolio</li><li>Non-Eligible Portfolio</li></ul><br>'
               '<b>How is it calculated Viewed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (img('f161-back.png'), spec(Field_Name='Loan Against Mutual Funds (back)', Field_Type='Back link',
            Action='On click, the customer returns to the Curated Offers page (Sl. No 16).'), OK),
        (img('f161-rows.png'), spec(Field_Name='Credit limit calculation', Field_Type='Display values',
            Action='Display only, all four worked out from the fund list. <b>Total Portfolio Value</b> = the sum of every fund’s Current Value. <b>Non-Eligible Portfolio Value</b> = the sum of the Current Value of the non-eligible funds, shown with a minus sign. <b>Eligible Portfolio Value</b> = the sum of the Current Value of the eligible funds (Total − Non-Eligible). <b>Credit Limit Available</b> = the sum of every fund’s Credit Limit, and the same amount is shown as “Your maximum credit limit is” at the top.'), OK),
        (states(('f161-tabs.png', 'All'), ('f161-tabs-el.png', 'Eligible Portfolio'), ('f161-tabs-ne.png', 'Non-Eligible Portfolio')),
         spec(Field_Name='Tabs', Field_Type='Tabs',
            Action='On click, the fund list shows all funds, only eligible funds (sorted by credit limit) or only non-eligible funds; the selected tab is highlighted.',
            Condition='All is selected by default.'), OK),
        (img('f161-card.png'), spec(Field_Name='Fund card', Field_Type='Display card',
            Action='Display only. <b>Fund name</b>, <b>Folio No.</b> and <b>Pledgeable Units</b> are fetched from MF Central, as is the <b>NAV</b> (used in the calculation, not shown). <b>Current Value</b> = Pledgeable Units &times; NAV. <b>Credit Limit</b> = Current Value &times; the LTV % of the fund’s category (equity 45%, debt 75%).'), OK),
        (img('f161-ne.png'), spec(Field_Name='Not Eligible fund', Field_Type='Display card with strip',
            Action='A fund that cannot be pledged shows the “Not Eligible” strip and Credit Limit ₹ 0.'), OK),
      ],
    },
    {
      'sl': '16.2',
      'shot': img('screen-16-2.png'),
      'func': 'Customer refreshing the linked mutual fund portfolio',
      'desc': ('<p>Opened by clicking Refresh portfolio on the Curated Offers page. The pop up asks the customer to refresh all linked portfolios to see the current value of the investments and continue. '
               'Refresh Portfolio takes the customer back to MF Central to fetch the portfolio again – the MF Central redirection pop up opens (Sl. No 7) and the MF Central steps run again, including the 6-digit MF Central OTP and selecting the AMCs (Sl. No 8 – 11); this is the same for every product; '
               'the journey then returns to the Curated Offers page with the new “Last updated” time and the toast “Portfolio refreshed successfully”. When the pop up is shown automatically is to be confirmed ' + pend('P-23') + '</p>'
               + screen_content([
                   ('Title', '“Refresh all linked portfolios to continue”'),
                   ('Text', '“Please refresh your portfolio to view the current value of your investments and continue with the application.”'),
                   ('Portfolio box', 'Masked mobile number, “Last refreshed Today” and “Refresh Portfolio”'),
                   ('Close icon', '(X) at the top right'),
               ])),
      'data': '<b>Refresh Portfolio Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
      'fields': [
        (img('f162-box.png'), spec(Field_Name='Refresh Portfolio', Field_Type='Hyperlink',
            Action='On click, the customer is taken back to MF Central to fetch the portfolio again: the MF Central redirection pop up opens (Sl. No 7) and the MF Central steps run again – the 6-digit MF Central OTP and selecting the AMCs are asked every time, for every product (Sl. No 8 – 11). The journey then returns to the Curated Offers page of the same product, where “Last updated” shows the date and time of this refresh and the green toast “Portfolio refreshed successfully” is shown for 3 seconds (Sl. No 16).'), OK),
        ('', spec(Field_Name='(X) Close icon', Field_Type='Icon',
            Action='On click, the pop up closes and the customer stays on the Curated Offers page.'), OK),
      ],
    },
    {
      'sl': '16.3',
      'shot': img('screen-16-3.png'),
      'func': 'Curated Offers page for a customer who dropped off and came back',
      'desc': ('<p>A customer who left on the Curated Offers page and logs in again sees the drop off view of the page: a progress strip on the product card and two CTAs, Discard and Continue, in place of Start Application. '
               'The rest of the page is the same as Sl. No 16.</p>'
               + screen_content([
                   ('Banner', 'Same ticker as Sl. No 16'),
                   ('Progress strip', '“1/4 Complete your application to get cash”'),
                   ('CTAs', '“Discard” and “Continue”'),
               ])),
      'data': ('<b>Drop off View Shown Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS<br><br>'
               '<b>CTA Clicked:</b><ul><li>Continue</li><li>Discard</li></ul>'),
      'status': WIP,
      'fields': [
        (img('f163-prog.png'), spec(Field_Name='Progress strip', Field_Type='Display text',
            Action='“1/4 Complete your application to get cash” – shows the application step the customer is on.'), OK),
        (img('f163-btns.png'), spec(Field_Name='Discard / Continue', Field_Type='CTAs',
            Action='Continue: the customer continues the application – location access (Sl. No 17.1), then the Mutual Fund Selection page (Sl. No 17). Discard: to be confirmed ' + pend('P-23')), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 8 – Mutual Fund Selection',
  'screens': 'Screen 13.1) Location access · 13.2) Mutual Fund Selection Page · 13.3) Location disabled · 13.4) Ongoing application pop up · 13.5) Loan amount edit · 13.6) Fund wise amount edit',
  'rows': [
    {
      'sl': '17',
      'shot': img('screen-17.png'),
      'func': 'Customer choosing the loan amount and the mutual funds to pledge',
      'desc': ('<p>After Start Application on the Curated Offers page (Sl. No 16) and location access (Sl. No 17.1), the customer lands on the Mutual Fund Selection page, step 1 of 4. '
               'The loan amount is set with the slider or typed (Sl. No 17.4); the LOS selects the funds needed to cover it. The customer can also tick or untick funds and edit the amount taken from each fund (Sl. No 17.5). '
               'Continue to apply opens the Loan Application Summary (Sl. No 18). '
               'Written from the prototype screen – to be checked against UAT ' + pend('P-24') + '</p>'
               + screen_content([
                   ('Header', 'Top navigation – see Sl. No 6'),
                   ('Stepper', '“1 Selection of Mutual Fund”, “2 KYC Verification &amp; Bank details”, “3 Pledging of Mutual Fund”, “4 Agreement &amp; E-Mandate” – step 1 active'),
                   ('Back link', '“Back”'),
                   ('Loan amount box', '“Loan Amount” with the amount and edit pencil; slider from “₹ 10,000” to the credit limit (e.g. ₹ 2,00,00,000)'),
                   ('Selection summary', '“Funds selected for pledging”; “Current market value of units selected for pledging” with the amount; “No. of funds selected” with the count'),
                   ('Select All', 'Checkbox “Select All”'),
                   ('Mobile strip', 'Masked mobile number, number of funds and total value (e.g. 9 Fund • ₹ 8,91,60,659.02)'),
                   ('Fund cards', 'Checkbox, AMC logo, fund name, “Folio No.”, “Selected Amount” with edit pencil, “No of Units”, “Current Value”, “Max Limit” (each with an (i) icon)'),
                   ('CTA', '“Continue to apply ₹ amount”'),
               ])
               + drop_off([
                   ('When', 'The customer leaves the journey on this page'),
                   ('On return', 'After logging in again, the ongoing application pop up is shown (Sl. No 17.3) ' + pend('P-24')),
               ])
               + '<p><b>What each value on a fund card means (owner, 06-12-2026):</b></p>'
               '<ul><li><b>Fund name</b> and <b>Folio No.</b> – as fetched from MF Central.</li>'
               '<li><b>No of Units</b> – the units the customer holds that are <b>eligible</b>; the BRE has already left out units that are pledged elsewhere.</li>'
               '<li><b>Current Value</b> = No of Units × NAV (net asset value).</li>'
               '<li><b>Max Limit</b> = Current Value × the LTV % of that fund\u2019s category (equity 45%, debt 75%) – the most that can be borrowed against that fund.</li>'
               '<li><b>Selected Amount</b> – what the customer chooses to borrow against that fund, up to its Max Limit. Editable on each card.</li>'
               '<li><b>Select All</b> – selects every fund in the list.</li>'
               '<li><b>No. of funds selected</b> – how many funds have an amount selected.</li>'
               '<li><b>Current market value of units selected for pledging</b> – the market value of the units that will actually be pledged. The prototype takes it as Selected Amount ÷ LTV % per fund, added up (₹ 65,000 at 75% → ₹ 86,666.67, as the UAT); the exact formula is to be given by the owner ' + pend('P-24') + '</li></ul>'),
      'data': ('<b>Loan Amount Selected:</b> amount<br><br>'
               '<b>Funds Selected:</b> fund name, folio no., selected amount, units – per fund<br><br>'
               '<b>Market Value of Units Selected:</b> amount<br><br>'
               '<b>No. of Funds Selected:</b> number<br><br>'
               '<b>Continue to apply Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (img('f17-stepper.png'), spec(Field_Name='Stepper', Field_Type='Display',
            Action='Shows the 4 application steps; the current step is highlighted and completed steps carry a tick – display only.'), OK),
        (img('f17-loan.png'), spec(Field_Name='Loan Amount', Field_Type='Slider + amount with edit pencil', Value_Type='Amount (₹)',
            Action='Moving the slider changes the loan amount; the funds to be pledged and the CTA amount are updated with it. On clicking the pencil, the amount can be typed (Sl. No 17.4).',
            Condition='Minimum ₹ 10,000; maximum is the credit limit from the Curated Offers page.'), OK),
        (icon('f17-selall.png'), spec(Field_Name='Select All', Field_Type='Checkbox',
            Action='Ticks or unticks every fund. Shown part-ticked (–) when only some funds are selected.'), OK),
        (img('f17-card.png'), spec(Field_Name='Fund card', Field_Type='Checkbox + display card',
            Action='Ticking a fund adds it for pledging; unticking removes it. Selected Amount is the amount taken against the fund and can be edited with the pencil (Sl. No 17.5). No of Units, Current Value and Max Limit are display only.'), OK),
        (img('f17-cta.png'), spec(Field_Name='Continue to apply', Field_Type='CTA (Button)',
            Action='Shows the selected loan amount. On click, the Loan Application Summary opens (Sl. No 18).',
            Condition='Disabled while the loan amount is being edited (Sl. No 17.4) or location access is not given (Sl. No 17.2).'), OK),
        ('', spec(Field_Name='Back', Field_Type='Link',
            Action='On click, the customer returns to the Curated Offers page (Sl. No 16).'), OK),
      ],
    },
    {
      'sl': '17.1',
      'shot': img('screen-17-1.png'),
      'func': 'Browser asking the customer for location access',
      'desc': ('<p>Start Application on the Curated Offers page (Sl. No 16) takes the customer to the <b>Mutual Fund Selection page</b> (Sl. No 17). '
               'The LOS first checks whether location access is already given: if it is, the page opens normally; if it is not, <b>this is the same page with the browser’s location pop up on top of it</b> – not a separate page. '
               'Allowing opens the Mutual Fund Selection page (Sl. No 17). Refusing shows the location disabled view (Sl. No 17.2), and the customer <b>cannot go further with the application</b> until access is given. '
               'Closing the pop up with the (X) counts as not allowed and also shows Sl. No 17.2 – the difference is that the browser will ask again, while a refusal is remembered. '
               'The pop up is the <b>browser’s own</b>, so its wording, layout and position follow the browser the customer is using – the LOS cannot change it. '
               'The two the business uses (UAT, 06-12-2026): <b>Chrome</b> stacks three full-width buttons – “Allow while visiting the site”, “Allow this time”, “Never allow”; '
               '<b>Edge</b> puts three buttons in a row – “Block”, “Just this Time”, “Allow”. The prototype shows whichever of the two matches the browser it is opened in.</p>'
               + screen_content([
                   ('Title', '“uatlamf.shriramcredit.in wants to”'),
                   ('Text', '“Know your location”'),
                   ('Buttons – Chrome', '“Allow while visiting the site”, “Allow this time”, “Never allow” (stacked)'),
                   ('Buttons – Edge', '“Block”, “Just this Time”, “Allow” (in a row)'),
                   ('Close icon', '(X) at the top right – closing it without choosing counts as <b>not allowed</b> (Sl. No 17.2)'),
               ])),
      'data': ('<b>Location Permission:</b><ul><li>Allowed</li><li>Allowed this time</li><li>Blocked</li></ul><br>'
               '<b>Customer Location:</b> latitude, longitude<br><br>'
               '<b>Location Captured Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (img('f171-perm.png'), spec(Field_Name='Location permission', Field_Type='Browser pop up',
            Action='Allowing (Chrome “Allow while visiting the site” / “Allow this time”, Edge “Allow” / “Just this Time”): the location is captured and the Mutual Fund Selection page opens (Sl. No 17). Refusing (Chrome “Never allow”, Edge “Block”) or closing with the (X): the location disabled view opens (Sl. No 17.2) and the application cannot go further. Once the customer has refused, Start Application goes straight to Sl. No 17.2 – the browser does not ask again.'), OK),
      ],
    },
    {
      'sl': '17.2',
      'shot': img('screen-17-2.png'),
      'func': 'Mutual Fund Selection page when location access is blocked',
      'desc': ('<p>When location access is not given – refused or the pop up closed – the Mutual Fund Selection page is shown <b>blurred behind a dark overlay</b> with a message asking for location access, and Continue to apply stays disabled. '
               'Clicking <b>Refresh</b> opens the ongoing application pop up (Sl. No 17.3).</p>'
               + screen_content([
                   ('Message', '“Kindly provide location access in order to proceed with the loan application.” with “Refresh”'),
                   ('CTA', '“Continue to apply ₹ amount” – disabled'),
               ])),
      'data': '<b>Location Blocked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
      'fields': [
        (img('f172-toast.png'), spec(Field_Name='Location message', Field_Type='Message with hyperlink',
            Action='On clicking Refresh, the ongoing application pop up is shown (Sl. No 17.3).'), OK),
        (img('f172-cta.png'), spec(Field_Name='Continue to apply', Field_Type='CTA (Button) – disabled',
            Condition='Stays disabled until location access is given.'), OK),
      ],
    },
    {
      'sl': '17.3',
      'shot': img('screen-17-3.png'),
      'func': 'Customer with an ongoing application choosing to continue it',
      'desc': ('<p>Shown over the blurred page after Refresh (Sl. No 17.2), and to a customer who already has an application in progress. '
               '<b>Yes, Continue</b> checks the location again: if access has since been given the Mutual Fund Selection page opens (Sl. No 17); if it is still refused the page stays blurred with the Refresh message (Sl. No 17.2); if the pop up had only been closed, the browser asks again (Sl. No 17.1). '
               '<b>No, Take me to the dashboard</b> returns to the Curated Offers page (Sl. No 16). '
               'When exactly this pop up is shown is to be confirmed ' + pend('P-24') + '</p>'
               + screen_content([
                   ('Text', '“You have an ongoing loan application, would you like to proceed further with it?”'),
                   ('CTAs', '“No, Take me to the dashboard” and “Yes, Continue” ' + todo('CR-19')),
               ])),
      'data': '<b>Ongoing Application Choice:</b><ul><li>Yes, Continue</li><li>No, Take me to the dashboard</li></ul>',
      'status': WIP,
      'fields': [
        (img('f173-modal.png'), spec(Field_Name='No, Take me to the dashboard / Yes, Continue', Field_Type='CTAs',
            Action='Yes, Continue: the Mutual Fund Selection page opens. No, Take me to the dashboard: the Curated Offers page opens. ' + todo('CR-19')), OK),
      ],
    },
    {
      'sl': '17.4',
      'shot': img('screen-17-4.png'),
      'func': 'Customer typing the loan amount',
      'desc': ('<p>On clicking the pencil next to the loan amount, the amount becomes an input box with an Update link. '
               'Continue to apply is disabled until the customer clicks Update; then the funds and the CTA amount are recalculated for the typed amount.</p>'
               + screen_content([
                   ('Loan amount box', '“Loan Amount”, “₹” input with the amount and “Update”'),
                   ('CTA', '“Continue to apply ₹ amount” – disabled while editing'),
               ])),
      'data': '<b>Loan Amount Entered:</b> amount',
      'status': WIP,
      'fields': [
        (img('f174-loan.png'), spec(Field_Name='Loan Amount', Field_Type='Input box + Update link', Value_Type='Numeric',
            Action='On clicking Update, the slider, the selected funds and the CTA amount change to the typed amount.',
            Condition='Minimum ₹ 10,000; maximum is the credit limit.',
            Validation='Message for an amount below the minimum or above the credit limit – to be confirmed ' + pend('P-24')), OK),
      ],
    },
    {
      'sl': '17.5',
      'shot': img('screen-17-5.png'),
      'func': 'Customer editing the amount taken from one fund',
      'desc': ('<p>On clicking the pencil next to a fund’s Selected Amount, the amount becomes an input box with a tick. '
               'The customer types the amount to take from that fund (up to its Max Limit) and confirms it with the tick; the loan amount and CTA amount are updated.</p>'
               + screen_content([
                   ('Fund card', '“Selected Amount” input with the tick, “No of Units”, “Current Value”, “Max Limit”'),
               ])),
      'data': '<b>Selected Amount per Fund:</b> amount',
      'status': WIP,
      'fields': [
        (img('f175-card.png'), spec(Field_Name='Selected Amount', Field_Type='Input box + tick', Value_Type='Numeric',
            Action='On clicking the tick, the amount is saved for the fund and the loan amount is updated.',
            Condition='Up to the Max Limit of the fund.',
            Validation='Message for an amount above the Max Limit – to be confirmed ' + pend('P-24')), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 9 – Loan Application Summary',
  'screens': 'Screen 14) Loan Application Summary',
  'rows': [
    {
      'sl': '18',
      'shot': img('screen-18.png'),
      'func': 'Customer reviewing the loan terms and charges before KYC',
      'desc': ('<p>After Continue to apply (Sl. No 17), the customer sees the summary of the application: loan amount, pledge value, tenure, disbursement and repayment type, interest rate, monthly interest, charges and repayment details. '
               'Continue opens KYC Verification (Sl. No 19); Back returns to the Mutual Fund Selection page. '
               'The terms follow the LMS product the customer chose on the Curated Offers page (LMS PRD INT-L02): the conditions set when the product was created in the LMS apply to that product only. '
               'Continue sends the LAN created at Start Application (Sl. No 16) to the LMS with status DRAFT (Loans → Draft) – only the loan terms, product, client (Name, Client Id, PAN, DOB, contact number, credit score) and the product charges are sent at this stage (LMS PRD INT-L04). '
               'Tenure – a product with one tenure (e.g. only 12 months) shows just that value (“12”); a product with several tenures (e.g. 12, 24, 36) shows a drop-down with exactly those months, while the Curated Offers card shows them as min – max (“12 - 36”). Repayment Type – a drop-down when the product allows both types, otherwise the one type. Interest Rate – the product’s rate. '
               'Written from the prototype screen – to be checked against UAT ' + pend('P-24') + '</p>'
               + screen_content([
                   ('Header', 'Top navigation – see Sl. No 6; stepper – step 1 active'),
                   ('Back link', '“Back”'),
                   ('Title', '“Application details”'),
                   ('Amount box', '“Loan amount” and “Pledge Value”'),
                   ('Terms', '“Tenure (in months)” – one value (e.g. 12) or a drop-down of the product’s tenures (e.g. 12 / 24 / 36); “Disbursement Type” (e.g. Multiple); “Repayment Type” (e.g. Interest Only)'),
                   ('Rate box', '“Interest Rate” (e.g. 10.5% p.a) and “Monthly Interest” (e.g. ₹ 1,35,940.88), each with an (i) icon'),
                   ('Charges', '“Charges (Inclusive of GST)”: “Processing fee”, “Stamp duty”, “Lien Marking Charges”, “Lien Removal Charges”, each with an (i) icon'),
                   ('Repayment details', '“Interest autopay” – “5th of every month”'),
                   ('CTA', '“Continue”'),
               ])),
      'data': ('<b>Loan Amount:</b> amount<br><br><b>Pledge Value:</b> amount<br><br><b>Tenure:</b> months<br><br>'
               '<b>Disbursement Type:</b> Multiple<br><br><b>Repayment Type:</b> Interest Only<br><br>'
               '<b>Interest Rate:</b> % p.a<br><br><b>Monthly Interest:</b> amount<br><br>'
               '<b>Processing fee, Stamp duty, Lien Marking Charges, Lien Removal Charges:</b> amount each<br><br>'
               '<b>Summary Continue Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (img('f18-box.png'), spec(Field_Name='Loan amount / Pledge Value', Field_Type='Display values',
            Action='Loan amount selected on Sl. No 17 and the market value of the units pledged – display only.'), OK),
        (img('f18-rate.png'), spec(Field_Name='Interest Rate / Monthly Interest', Field_Type='Display values with (i)',
            Action='Display only; the (i) icon explains the value. Monthly Interest is worked out on the loan amount.'), OK),
        (img('f18-cta.png'), spec(Field_Name='Continue', Field_Type='CTA (Button)',
            Action='On click, KYC Verification opens (Sl. No 19).'), OK),
      ],
    },
  ],
 },
 {
  'title': 'Module 10 – KYC Verification',
  'screens': 'Screen 16.1) KYC Verification Page · 16.2) View details pop up · 16.3) Email OTP pop up · 16.4) Email verified · 16.5.1 – 16.5.4) Aadhaar verification with DigiLocker (Digio / Meri Pehchaan) · 16.5.4.1 – 16.5.4.4) DigiLocker consent and the hand back to Digio · 16.5.5 – 16.5.7) Documents fetched and back to the LOS · 16.5.8) Getting status · 16.5.9) Aadhaar verified',
  'rows': [
    {
      'sl': '19',
      'shot': img('screen-19.png'),
      'func': 'Customer completing KYC – Email, PAN, Aadhaar, Photo and Bank Details',
      'desc': ('<p>Step 2 of 4. The KYC Verification page lists five checks done one after the other: Email Verification, PAN Verification (already Complete from Sl. No 4), Aadhaar Verification with DigiLocker, Photo Verification and Bank Details. '
               'Only the current check is open; the later ones show Pending. '
               'Written from the prototype screen – to be checked against UAT ' + pend('P-24') + '</p>'
               + screen_content([
                   ('Header', 'Top navigation – see Sl. No 6; stepper – step 1 ticked, step 2 active'),
                   ('Back link', '“Back”'),
                   ('Loan strip', '“Your loan amount is ₹ amount” with “View details”'),
                   ('Title', '“KYC Verification” – “This step is required as per our lending guidelines.”'),
                   ('1 Email Verification', 'Email input; “We will use this email address for all official communications related to your loan application and account.”; CTA “Verify”'),
                   ('2 PAN Verification', '“Complete”'),
                   ('3 Aadhaar Verification with DigiLocker', '“Pending”'),
                   ('4 Photo Verification', '“Pending”'),
                   ('5 Bank Details', '“Pending”'),
               ])),
      'data': ('<b>Email ID:</b> email address<br><br>'
               '<b>KYC Page Viewed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (img('f19-strip.png'), spec(Field_Name='Your loan amount is / View details', Field_Type='Display + hyperlink',
            Action='On clicking View details, the Loan details pop up opens (Sl. No 19.1).'), OK),
        ('', spec(Field_Name='Email Verification', Field_Type='Input box', Value_Type='Email address',
            Validation='Message for an empty or invalid email – to be confirmed ' + pend('P-24')), OK),
        (img('f19-verify.png'), spec(Field_Name='Verify', Field_Type='CTA (Button)',
            Action='On click, an OTP is sent to the email and the Enter OTP pop up opens (Sl. No 19.2).'), OK),
        ('', spec(Field_Name='Back', Field_Type='Link',
            Action='On click, the Loan Application Summary opens (Sl. No 18).'), OK),
      ],
    },
    {
      'sl': '19.1',
      'shot': img('screen-19-1.png'),
      'func': 'Customer viewing the loan details from the KYC page',
      'desc': ('<p>Opened by View details on the KYC page. Shows the loan amount, the market value and number of mutual funds selected, and a card for each fund selected for pledging.</p>'
               + screen_content([
                   ('Title', '“Loan details”'),
                   ('Values', '“Loan Amount”, “Market Value of MF selected”, “No. of MF selected”'),
                   ('Sub title', '“Mutual Fund selected for pledging”'),
                   ('Fund cards', 'Fund name, “Folio No.”, “Selected Amount”, “Selected Units”, “Current Value”, “Max Limit”'),
                   ('Close icon', '(X) at the top right'),
               ])),
      'data': 'No data captured',
      'status': WIP,
      'fields': [
        (img('f191-modal.png'), spec(Field_Name='Loan details pop up', Field_Type='Pop up',
            Action='Display only. (X) closes the pop up and the customer stays on the KYC page.'), OK),
      ],
    },
    {
      'sl': '19.2',
      'shot': img('screen-19-2.png'),
      'func': 'Customer verifying the email with OTP',
      'desc': ('<p>A 6 digit OTP is sent to the email entered. Submit OTP is enabled once all 6 digits are entered; a correct OTP marks Email Verification Complete (Sl. No 19.3). '
               'Resend timer, attempts and wrong OTP message – to be confirmed ' + pend('P-24') + '</p>'
               + screen_content([
                   ('Title', '“Enter OTP”'),
                   ('Text', '“A 6-digit OTP has been sent to your registered email address” with the email'),
                   ('OTP boxes', '6 boxes'),
                   ('Resend', '“Didn’t receive OTP?” timer and “Resend OTP”'),
                   ('CTA', '“Submit OTP”'),
               ])),
      'data': ('<b>Email OTP Verified:</b><ul><li>Yes</li><li>No</li></ul><br>'
               '<b>Email Verified Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (img('f192-modal.png'), spec(Field_Name='Enter OTP', Field_Type='6 OTP boxes + CTA', Value_Type='Numeric',
            Action='On Submit OTP with the correct OTP, the pop up closes and Email Verification shows Complete.',
            Condition='Submit OTP is enabled only when all 6 digits are entered.'), OK),
      ],
    },
    {
      'sl': '19.3',
      'shot': img('screen-19-3.png'),
      'func': 'Email verified – customer starting Aadhaar KYC',
      'desc': ('<p>After the email is verified, Email Verification shows Complete and Aadhaar Verification with DigiLocker opens with Start KYC. '
               'Start KYC opens the Digio page (Sl. No 19.4).</p>'
               + screen_content([
                   ('1 Email Verification', '“Complete”'),
                   ('3 Aadhaar Verification with DigiLocker', 'CTA “Start KYC”'),
               ])),
      'data': '<b>Start KYC Clicked Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
      'fields': [
        (img('f193-start.png'), spec(Field_Name='Start KYC', Field_Type='CTA (Button)',
            Action='On click, the customer is taken to Digio to fetch the Aadhaar from DigiLocker (Sl. No 19.4).'), OK),
      ],
    },
    {
      'sl': '19.4',
      'shot': img('screen-19-4.png'),
      'func': 'Digio page – consent to fetch documents from DigiLocker',
      'desc': ('<p>Digio page (third party). Shows the steps to fetch the documents and the documents requested (Aadhaar Card and PAN Verification Record) with the customer’s consent. '
               'Proceed opens DigiLocker (Sl. No 19.5); Cancel returns to the KYC page.</p>'
               + screen_content([
                   ('Header', 'Digio logo, “Secured by digio”'),
                   ('Title', '“Steps to securely fetch documents”'),
                   ('Steps', '“Enter Aadhaar number”, “Enter OTP and PIN (optional)”, “Select requested documents:” (Aadhaar Card, PAN Verification Record), “Document fetch from DigiLocker”'),
                   ('Requested', '“Requested: Aadhaar Card | PAN Card” with the consent text'),
                   ('Consent', '“By proceeding further I hereby authorize Digio to pull my documents from Digilocker and share with SHRIRAM CREDIT COMPANY LIMITED”'),
                   ('CTAs', '“Cancel” and “Proceed”'),
               ])),
      'data': '<b>Digio Consent Given Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
    },
    {
      'sl': '19.5',
      'shot': img('screen-19-5.png'),
      'func': 'DigiLocker sign in (Meri Pehchaan) – customer entering the Aadhaar number',
      'desc': ('<p>The DigiLocker sign in runs on the government’s <b>Meri Pehchaan</b> single sign-on, shown inside the Digio gateway (third party). '
               'The customer enters the Aadhaar or VID number and clicks Next.</p>'
               + screen_content([
                   ('Logo', 'Meri Pehchaan – National Single Sign-On'),
                   ('Title', '“Digio”'),
                   ('Text', '“You are about to link your DigiLocker account with Digio application of Digiotech Solutions Pvt. Ltd.. You will be signed up for DigiLocker account if it does not exist.”'),
                   ('Field', '“Enter Aadhaar or VID Number*” – one masked field with an eye icon to show or hide it'),
                   ('CTA', '“Next”; link “Return to Digio” below the card'),
               ])),
      'data': 'Not captured by the LOS (entered on DigiLocker)',
      'status': WIP,
    },
    {
      'sl': '19.6',
      'shot': img('screen-19-6.png'),
      'func': 'DigiLocker sign in (Meri Pehchaan) – customer entering the Aadhaar OTP',
      'desc': ('<p>An OTP is sent to the mobile number linked to the Aadhaar; the customer enters it and clicks Continue. '
               'Continue stays disabled until six digits are entered.</p>'
               + screen_content([
                   ('Title', '“Digio”'),
                   ('Text', '“DigiLocker has sent you an OTP to your registered mobile (xxxxxx1623)”'),
                   ('Field', 'One masked OTP field with an eye icon to show or hide it'),
                   ('Note', '“Wait few minutes for the OTP, do not refresh or close!”'),
                   ('CTA', '“Continue”; link “Return to Digio” below the card'),
               ])),
      'data': 'Not captured by the LOS (entered on DigiLocker)',
      'status': WIP,
    },
    {
      'sl': '19.7',
      'shot': img('screen-19-7.png'),
      'func': 'DigiLocker sign in (Meri Pehchaan) – customer entering the Security PIN',
      'desc': ('<p>Shown when the customer is already registered with DigiLocker. The customer enters the 6 digit DigiLocker Security PIN and clicks Continue, '
               'which opens the DigiLocker consent form (Sl. No 19.7.1).</p>'
               + screen_content([
                   ('Title', '“You are already registered with DigiLocker.”'),
                   ('Text', '“Please enter your 6 digit DigiLocker Security PIN”'),
                   ('Field', 'One masked field with an eye icon to show or hide it'),
                   ('Link', '“Forgot security PIN?”'),
                   ('CTA', '“Continue”; link “Return to Digio” below the card'),
               ])),
      'data': 'Not captured by the LOS (entered on DigiLocker)',
      'status': WIP,
    },
    {
      'sl': '19.7.1',
      'shot': img('screen-19-7-1.png'),
      'func': 'DigiLocker consent form – customer allowing the documents to be shared',
      'desc': ('<p>DigiLocker’s own consent form (consent.digilocker.gov.in, third party), opened after the Security PIN. '
               'The customer <b>ticks the two issued documents</b> – the Aadhaar Card and the PAN Verification Record – and clicks <b>Allow</b>; '
               'DigiLocker then processes the request (Sl. No 19.7.2). <b>Deny</b> ends the consent and returns to the Digio gateway (Sl. No 19.4). '
               'Select all ticks or unticks both documents. The consent validity date is <b>today + 30 days</b>, worked out at the time, '
               'and can be changed with Edit ' + pend('P-26') + '</p>'
               + screen_content([
                   ('Header', 'DigiLocker logo and a green shield tick'),
                   ('Lead', '“Please provide your consent to share the following with Shriram Credit:”'),
                   ('Documents', '“Issued Documents (2)” with “Select all”; “Aadhaar Card ( XX0326 )” and “PAN Verification Record ( XXA8195B )”, each with a tick box'),
                   ('Profile information', '“Name, Date of Birth, Gender”'),
                   ('Consent validity date', '“(Today + 30 days)” with the date and “Edit”'),
                   ('Purpose', '“Mutual fund account opening”'),
                   ('Text', '“Consent validity is subject to applicable laws.”; “By clicking \'Allow\', you are giving consent to share with Shriram Credit .”'),
                   ('CTAs', '“Deny” and “Allow”'),
               ])),
      'data': 'Not captured by the LOS (given on DigiLocker)',
      'status': WIP,
      'fields': [
        (img('f1971-docs.png'), spec(Field_Name='Issued Documents', Field_Type='Tick boxes',
            Action='The customer ticks the Aadhaar Card and the PAN Verification Record; “Select all” ticks or unticks both and shows the part-selected dash when only one is ticked.',
            Condition='Both documents have to be ticked before Allow can be clicked – until then Allow is pale and the cursor is not-allowed ' + pend('P-26')), OK),
        (img('f1971-btns.png'), spec(Field_Name='Deny / Allow', Field_Type='CTA (Buttons)',
            Action='Allow sends the consent and DigiLocker processes the request (Sl. No 19.7.2). Deny ends the consent and the customer is taken back to the Digio gateway (Sl. No 19.4) ' + pend('P-26')), OK),
      ],
    },
    {
      'sl': '19.7.2',
      'shot': img('screen-19-7-2.png'),
      'func': 'DigiLocker processing the consent',
      'desc': ('<p>DigiLocker page (third party). No action is needed from the customer; the page moves on by itself.</p>'
               + screen_content([
                   ('Logo', 'DigiLocker'),
                   ('Message', '“Processing your Request” – “please wait....”'),
               ])),
      'data': 'No data captured',
      'status': WIP,
    },
    {
      'sl': '19.7.3',
      'shot': img('screen-19-7-3.png'),
      'func': 'DigiLocker handing back to the requester',
      'desc': ('<p>DigiLocker page (third party). The customer is sent back to Digio automatically; the Continue button is there only if the redirection does not happen.</p>'
               + screen_content([
                   ('Logo', 'DigiLocker'),
                   ('Message', '“Redirecting back to Requester...”'),
                   ('CTA', '“Continue”'),
                   ('Note', '“Please click continue if you are not automatically redirected.”'),
               ])),
      'data': 'No data captured',
      'status': WIP,
    },
    {
      'sl': '19.7.4',
      'shot': img('screen-19-7-4.png'),
      'func': 'Digio taking the customer back from DigiLocker',
      'desc': ('<p>Digio page (third party). A loader while Digio picks the journey back up; it then fetches the documents (Sl. No 19.8).</p>'
               + screen_content([
                   ('Loader', 'Four blue dots'),
                   ('Message', '“Redirecting from Digilocker...”'),
               ])),
      'data': 'No data captured',
      'status': WIP,
    },
    {
      'sl': '19.8',
      'shot': img('screen-19-8.png'),
      'func': 'Digio fetching the documents',
      'desc': ('<p>Digio page (third party). The documents are fetched from DigiLocker; no action is needed from the customer.</p>'
               + screen_content([
                   ('Message', '“Securely fetching documents” – “Please do not refresh or close the window”'),
               ])),
      'data': 'No data captured',
      'status': WIP,
    },
    {
      'sl': '19.9',
      'shot': img('screen-19-9.png'),
      'func': 'Digio – KYC process completed',
      'desc': ('<p>Digio page (third party). Shown when the documents are fetched; the customer is redirected back to the LOS automatically.</p>'
               + screen_content([
                   ('Message', '“KYC process completed” – “Do not close the window. You will be redirected.”'),
               ])),
      'data': '<b>Digio KYC Completed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
    },
    {
      'sl': '19.10',
      'shot': img('screen-19-10.png'),
      'func': 'LOS – KYC successfully completed, redirecting',
      'desc': ('<p>LOS page shown when the customer comes back from Digio; it returns to the KYC page automatically.</p>'
               + screen_content([
                   ('Message', '“KYC successfully completed.” – “Redirecting you back to the process in 1 seconds”'),
               ])),
      'data': '<b>Returned from Digio Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
    },
    {
      'sl': '19.11',
      'shot': img('screen-19-11.png'),
      'func': 'KYC page – Aadhaar status being updated',
      'desc': ('<p>Back on the KYC page, Aadhaar Verification shows Getting status while the Aadhaar details are received from DigiLocker. When the status is received, Aadhaar Verification shows Complete (Sl. No 19.12). '
               'What is shown if the status is not received in time – to be confirmed ' + pend('P-24') + '</p>'
               + screen_content([
                   ('Status', '“Getting status” – “This might take up to 2m:58s” (count down)'),
                   ('Text', '“Your Aadhaar details are being fetched from DigiLocker. This process may take a few minutes. Please keep this tab open and avoid refreshing the page.”'),
               ])),
      'data': ('<b>Aadhaar Fetch Status:</b><ul><li>Success</li><li>Failure</li></ul><br>'
               '<b>Aadhaar Details Received Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': WIP,
      'fields': [
        (img('f1911-status.png'), spec(Field_Name='Getting status', Field_Type='Status (Button, not clickable) with timer',
            Action='Counts down while the status is fetched – display only.'), OK),
      ],
    },
    {
      'sl': '19.12',
      'shot': img('screen-19-12.png'),
      'func': 'Aadhaar verified – customer starting Photo Verification',
      'desc': ('<p>Aadhaar Verification shows Complete and Photo Verification opens with Start. The Photo Verification and Bank Details steps follow ' + pend('P-24') + '</p>'
               + screen_content([
                   ('3 Aadhaar Verification with DigiLocker', '“Complete”'),
                   ('4 Photo Verification', 'CTA “Start”'),
                   ('5 Bank Details', '“Pending”'),
               ])),
      'data': '<b>Aadhaar Verified Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS',
      'status': WIP,
      'fields': [
        (img('f1912-start.png'), spec(Field_Name='Start (Photo Verification)', Field_Type='CTA (Button)',
            Action='On click, the photo verification starts ' + pend('P-24')), OK),
      ],
    },
  ],
 },
 {
  'title': 'Top Navigation',
  'screens': 'Screen 04) Enter PAN Details – logo and Logout only (Sl. No 6.3) · every LOS page from Screen 05) LOS to MF Central Redirection consent page onwards (not on the MF Central pages or the Digio / DigiLocker pages) – logo, Credit Score and Profile (Sl. No 6, 6.1, 6.2)',
  'rows': [
    {
      'sl': '6',
      'shot': img('f06-topnav.png'),
      'func': 'Top navigation shown on every page after PAN verification',
      'desc': ('<p>The top navigation is shown at the top of every LOS page from Sl. No 5 onwards (it is not shown on the MF Central pages, Sl. No 8 – 11, or on the Digio / DigiLocker pages and the KYC redirect page, Sl. No 19.4 – 19.10) and stays fixed when the page is scrolled (the PAN Details page has its own top navigation – see Sl. No 6.3). '
               'It gives the customer access to the credit score fetched from Experian and to the profile (with Logout) from any page.</p>'
               + screen_content([
                   ('Left', 'Shriram Credit logo'),
                   ('Right', 'Credit Score icon (Sl. No 6.1) and Profile icon (Sl. No 6.2)'),
               ])),
      'data': 'Captured in Sl. No 6.1 and 6.2',
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (icon('f06-logo.png'), spec(Field_Name='Shriram Credit logo', Field_Type='Image (top navigation, left corner)',
            Action='Display only.'), OK),
        (icon('f05-credit-icon.png'), spec(Field_Name='Credit Score icon', Field_Type='Icon (top navigation, right corner)',
            Action='On click, opens the credit score pop up – see Sl. No 6.1.'), OK),
        (icon('f05-profile-icon.png'), spec(Field_Name='Profile icon', Field_Type='Icon (top navigation, right corner)',
            Action='On click, opens the Profiles pop up – see Sl. No 6.2.'), OK),
      ],
    },
    {
      'sl': '6.1',
      'shot': img('f05-credit-report.png'),
      'func': 'User clicking the Credit Score icon in the top navigation to view the credit score',
      'desc': ('<p>The Credit Score icon is part of the top navigation (Sl. No 6). '
               'On click, the system shall open the credit score pop up over the current page, showing the credit score fetched from Experian (Sl. No 3). '
               'The customer stays on the same page; closing the pop up returns to it. What the pop up shows when Experian returns no score (no credit history / no record found / Experian call failed) is to be confirmed ' + pend('P-20') + '</p>'
               + screen_content([
                   ('Title', '“Your credit score as of DD MMM YYYY” – the date the score was fetched (e.g. 07 Oct 2026)'),
                   ('Score meter', 'The score on a 300 – 900 meter (e.g. 790), with its category below it (e.g. “Very Good”); “300” and “900” at the ends'),
                   ('Category table', '<table class="mini"><tr><th>Category</th><th>Score Range</th></tr><tr><td><i style="background:#1E8E3E"></i>Excellent</td><td><b>826 - 900</b></td></tr><tr><td><i style="background:#34C759"></i>Very Good</td><td><b>776 - 825</b></td></tr><tr><td><i style="background:#FFC107"></i>Good</td><td><b>701 - 775</b></td></tr><tr><td><i style="background:#FF8C1A"></i>Average</td><td><b>601 - 700</b></td></tr><tr><td><i style="background:#E02424"></i>Needs Help</td><td><b>300 - 600</b></td></tr></table>'),
                   ('Issue line', '“Issue with your Credit Score? Raise an issue”'),
                   ('Footer', '“Powered by experian”'),
                   ('Close icon', '(X) at the top right'),
               ])),
      'data': ('<b>Credit Score Viewed:</b><ul><li>Yes</li><li>No</li></ul><br>'
               '<b>Credit Score Viewed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (icon('f05-credit-icon.png'), spec(Field_Name='Credit Score icon', Field_Type='Icon (top navigation, right corner)',
            Action='On click, the system shall open the credit score pop up.'), OK),
        (img('f06-raise-issue.png'), spec(Field_Name='Raise an issue', Field_Type='Hyperlink',
            Action='Shown as “Issue with your Credit Score? Raise an issue”. On click, the system shall open https://www.experian.com/help/dispute-credit/ in a new tab; the pop up stays open.'), OK),
        (icon('f06-close-credit.png'), spec(Field_Name='(X) Close icon', Field_Type='Icon',
            Action='On click, the credit score pop up is closed and the customer stays on the same page.'), OK),
      ],
    },
    {
      'sl': '6.2',
      'shot': img('f05-profile.png'),
      'func': 'User clicking the Profile icon in the top navigation to view the profile or log out',
      'desc': ('<p>The Profile icon is part of the top navigation (Sl. No 6). '
               'On click, the system shall open the Profiles pop up over the current page, showing the name fetched from the PAN records and the PAN Number, with the Logout CTA.</p>'
               + screen_content([
                   ('Title', '“Profiles”'),
                   ('Profile card', 'Initial letter of the name, the name as per PAN (e.g. AZHAGARSAMY SUBBURAJ) and the PAN Number (e.g. CBOPA8195B), with a tick'),
                   ('CTA', '“Logout” with the logout icon'),
                   ('Close icon', '(X) at the top right'),
               ])),
      'data': ('<b>Profile Viewed:</b><ul><li>Yes</li><li>No</li></ul><br>'
               '<b>Profile Viewed Date &amp; Time:</b><br>DD-MMM-YYYY; HH:MM:SS'),
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (icon('f05-profile-icon.png'), spec(Field_Name='Profile icon', Field_Type='Icon (top navigation, right corner)',
            Action='On click, the system shall open the Profiles pop up.'), OK),
        (icon('f06-logout-cta.png'), spec(Field_Name='Logout', Field_Type='CTA',
            Action='On click, the customer is logged out and lands on the Landing page (Sl. No 1).'), OK),
        (icon('f06-close-profile.png'), spec(Field_Name='(X) Close icon', Field_Type='Icon',
            Action='On click, the profile pop up is closed and the customer stays on the same page.'), OK),
      ],
    },
    {
      'sl': '6.3',
      'shot': img('f06-topnav-pan.png'),
      'func': 'Top navigation on the PAN Details page – logo and Logout',
      'desc': ('<p>On the PAN Details page (Sl. No 4) only, the top navigation shows the Shriram Credit logo and the Logout icon. '
               'The Logout icon is shown directly in the top navigation (not inside the Profiles pop up). '
               'The Credit Score and Profile icons are not shown on this page; from Sl. No 5 onwards Logout is available inside the Profiles pop up (Sl. No 6.2).</p>'
               + screen_content([
                   ('Left', 'Shriram Credit logo'),
                   ('Right', 'Logout icon'),
               ])),
      'data': 'No data captured from this navigation',
      'status': DONE,   # confirmed by the owner (DISC-170) – do not change without the owner's instruction
      'fields': [
        (icon('f06-logo.png'), spec(Field_Name='Shriram Credit logo', Field_Type='Image (top navigation, left corner)',
            Action='Display only.'), OK),
        (icon('f06-logout-icon.png'), spec(Field_Name='Logout', Field_Type='Icon (top navigation, right corner)',
            Action='On click, the customer is logged out and lands on the Landing page (Sl. No 1).',
            Condition='Shown only on the PAN Details page (Sl. No 4).'), OK),
      ],
    },
  ],
 },
]

# Column guide shown by the (i) next to the Integration Requirements heading
INT_COLUMNS = [
 ('ID', 'Reference number, so other parts of the PRD can point to it (e.g. “Submit OTP triggers INT-001”)'),
 ('Integration', 'Which external system is called'),
 ('Purpose', 'Why the journey needs it'),
 ('Trigger', 'The exact moment or button that makes the call happen'),
 ('Input', 'Data the LOS sends to that system'),
 ('Expected Output', 'Data the LOS gets back'),
 ('Success Behaviour', 'What the customer experiences when the call works'),
 ('Failure Behaviour', 'What happens if the call fails, times out or returns an error'),
]

def info(title, rows):
    """(i) icon that shows a small guide table on hover, keyboard focus or tap."""
    body = ''.join(f'<tr><th>{c}</th><td>{m}</td></tr>' for c, m in rows)
    return (f'<span class="info" tabindex="0" aria-label="{title}" onclick="event.preventDefault()">i'
            f'<span class="info-pop" role="tooltip"><b>{title}</b><table>{body}</table></span></span>')

INTEGRATIONS = [
 ('INT-001', 'Experian', 'Retrieve credit information / credit score for evaluating loan offers',
  'On successful OTP verification (Module 2), after the customer gives the Experian consent',
  'Customer mobile number', 'Credit score / credit information ' + pend('P-09'),
  'Customer proceeds to PAN Verification without waiting for the response', pend('P-07')),
 ('INT-002', 'OTP Service Provider ' + pend('P-10'), 'Send and verify the 6 digit OTP for the MF linked mobile number',
  'Continue CTA on Module 1; Resend OTP CTA on Module 2', 'Mobile number', 'OTP sent / verification result',
  'Customer proceeds to PAN Verification', pend('P-02', 'P-10')),
]

# Column guide shown by the (i) next to the Pending Clarifications heading
PENDING_COLUMNS = [
 ('ID', 'Reference number. Anything not yet decided elsewhere in the PRD carries an amber “Pending · P-09” badge that jumps to its row here'),
 ('Module', 'Which part of the journey the question is about (“All” means the whole journey)'),
 ('Clarification Required', 'The question that must be answered before that requirement is final. Until then the related item stays TBD and must not be built on assumptions'),
 ('When answered', 'The answer is written into the PRD and the question moves to Completed Clarifications below'),
]

# Column guides for the Pending Changes / Completed Changes lists (DISC-091, DISC-094)
TODO_COLUMNS = [
 ('ID', 'Change reference (CR). Wherever the PRD above carries a blue “To be changed · CR-01” tag, it jumps to its row here'),
 ('Module', 'Which part of the journey the item belongs to'),
 ('Where in the PRD', 'The Sl. No and field that defines it'),
 ('What has to change', 'How the live LOS journey behaves today and what it has to change to, with the date it was raised'),
 ('When done', 'Once the owner confirms the change is live, it moves to Completed Changes below and its tags turn green'),
]
IMPLEMENTED_COLUMNS = [
 ('ID', 'Change reference (kept when it moves from Pending Changes)'),
 ('Module', 'Which part of the journey the item belongs to'),
 ('Where in the PRD', 'The Sl. No and field that defines it'),
 ('What was changed', 'What is now live in the LOS journey, and the date the owner confirmed it'),
]

# Column guide shown by the (i) next to the Completed Clarifications heading
COMPLETED_COLUMNS = [
 ('ID', 'Reference number of the question (kept when a pending item is answered)'),
 ('Module', 'Which part of the journey the question was about'),
 ('Clarification Required', 'The question that was asked'),
 ('Clarification Provided', 'The confirmed answer and the date it was given. The modules above already follow it'),
]

PENDING = [
 ('P-26', 'Module 10', 'Sl. No 19.7.1 – the DigiLocker consent form, built from the UAT screenshots of 08-12-2026. Three points to confirm. (a) <b>Purpose</b>: two of the three screenshots show “Mutual fund account opening” and the third shows “Know Your Customer” – which one does the live LAMF journey send, and does the customer ever see the other? (b) <b>Consent validity date</b>: the same two screenshots show “(Today + 30 days)” while the third shows “(Today)”; the prototype works out today + 30 days. What does Edit let the customer change it to, and is there a maximum? (c) <b>Allow and Deny</b>: the prototype keeps Allow disabled until both documents are ticked (the owner described the journey as selecting Aadhaar and PAN and then clicking Allow) – please confirm, or say what the live form does when only one or neither is ticked. And where does <b>Deny</b> take the customer: back to the Digio gateway as in the prototype, back to the LOS KYC page, or to a failure screen?'),
 ('P-25', 'Curated Offers', 'Sl. No 16 – product card. Answered by the owner on 06-12-2026: the card is built from the LMS product mapped to the SCCL LOS – Interest Rate from its Rate of Interest, Tenure in Months from the minimum and maximum of its tenure list, and the Credit Limit from the SCCL BRE (eligible funds × the LTV % of their category). The Processing Fee slabs are confirmed as below ₹ 1,50,000 → ₹ 1,499 flat, ₹ 1,50,000 – ₹ 10,00,000 → 1%, above ₹ 10,00,000 – ₹ 50,00,000 → 0.8%, above ₹ 50,00,000 → 0.5%, on the credit limit shown on the card, inclusive of Lien Marking, Lien Removal and Stamp Duty and exclusive of GST. The LTV % is confirmed as equity 45% and debt 75%, and the category of each fund in the UAT portfolio was confirmed from the Mutual Fund Selection screenshots of 06-12-2026 (Axis Quant and the ICICI global FOF are at 75%, not 45%). The MF Central mock fund list shared on 08-12-2026 carries, per holding, ISIN, Scheme Name, AMC, Fund Type, Eligible, NAV, LTV % and No of Units – and every NAV in it matches the prototype exactly. Still open: (a) where the list of approved funds and each fund’s category are maintained (LMS or the BRE) – the mock file carries Fund Type, Eligible and LTV % alongside the MF Central fields, so it needs confirming which of those three come from MF Central and which the SCCL BRE adds; (b) whether each fund’s credit limit is rounded down to the rupee – the prototype does, which is what the UAT Credit Limit figures show (e.g. ₹ 71,59,227.04 × 75% = ₹ 53,69,420.28, shown as ₹ 53,69,420) – and how the processing fee is rounded. The <b>total</b> is settled: the owner confirmed on 08-12-2026 that Credit Limit Available is the plain sum of the fund credit limits, with no further rounding.'),
 ('P-24', 'Modules 8 – 10', 'Sl. No 17 – 19.12 (Mutual Fund Selection, Loan Application Summary, KYC Verification) are written from the prototype screens. Please share the UAT screenshots and confirm: (a) when the ongoing application pop up (17.3) is shown; (b) messages for a loan amount or fund amount outside the limits (17.4, 17.5) and for an invalid email (19); (c) email OTP resend timer, attempts and wrong OTP message (19.2); (d) what is shown if the Aadhaar status is not received in time (19.11); (e) the Photo Verification and Bank Details steps (19.12 onwards).'),
 ('P-23', 'Curated Offers', 'Sl. No 16 – 16.3 are written from the prototype screens. Please share the UAT screenshots of the Curated Offers page, How is it calculated, the Refresh portfolio pop up and the drop off view, and confirm: (a) when the Refresh pop up is shown automatically (confirmed 01-12-2026: Refresh Portfolio goes back through the MF Central redirection pop up and the MF Central OTP and AMC selection are asked again, for every product); (b) what Discard does in the drop off view; (c) whether a returning customer always lands on the drop off view; (d) what the KFS document link on the product card opens; (e) how long each banner ticker message stays before the next one scrolls up (prototype: 3 seconds).'),
 ('P-21', 'Module 4', 'Sl. No 7.1 (LOS page) – what exactly happens on Refresh (MF Central checked again and the redirection pop up shown again, or something else), and can the customer change the mobile number or PAN from here? (The MF Central OTP part of this question is answered – see P-22.)'),
 ('P-20', 'Top Navigation', 'Sl. No 6.1 – credit score pop up when there is no valid score. Experian scores run from 300 to 900, so a score below 300 is not returned; instead the response can carry no score for (a) a customer with no or too little credit history (new to credit), (b) no record found for the mobile number / PAN, or (c) the Experian call failing or timing out. Please check on UAT (e.g. with a new-to-credit customer) or with the tech team what the live journey does in each case: is the Credit Score icon still shown, what does the pop up show (e.g. “Score not available”, a blank meter, or an error), and does the journey continue as normal?'),
 ('P-18', 'Curated Offers', 'Curated Offers page: the 18 to 70 years age limit (from the DOB entered on the PAN Details page) is validated on this page, not on PAN Details, so customers outside the limit are not blocked at PAN verification and can be tracked. Message confirmed by the owner: “Applicant must be between 18 to 70 years of age.” (DISC-139). Position confirmed (DISC-581): a red tag at the top of the product card, as the “Minimum ₹ 10,000 credit limit required” message. Still to confirm: whether Start Application is disabled (prototype) or not shown (as on the minimum credit limit card).'),
 ('P-02', 'Module 1', 'Does the Continue CTA call an OTP send API at this point, and what is the failure behaviour?'),
 ('P-03', 'Module 1', 'Any backend check on the mobile number at this stage (existing customer, ongoing application, blacklist)?'),
 ('P-05', 'Module 2', 'Resend and wrong attempt blocks to be enforced server side against the mobile number (currently held in the prototype browser storage). Confirm reset conditions for the counters.'),
 ('P-07', 'Module 2', 'Experian failure / timeout behaviour and the effect of the score on eligibility and offers.'),
 ('P-08', 'All', 'Where should the header Shriram Credit logo navigate in the live journey (shriramcredit.in, the LAMF landing page, or nowhere)? The prototype sends it to its own review home page.'),
 ('P-09', 'Module 2', 'Experian response (INT-001 Expected Output): what exactly comes back from Experian – only the credit score (e.g. 750), or the score plus the full credit report (existing loans, EMIs, missed payments, recent loan enquiries)? How should a “No record found” response be handled for a customer with no credit history? Depends on the Experian service Shriram Credit has signed up for.'),
 ('P-10', 'Module 1 & 2', 'OTP service provider (INT-002): which vendor sends and verifies the OTP, and what the customer sees if OTP verification fails or times out (a failure to send is covered in P-02).'),
]

# Answered clarifications: (ID, Module, Question, Answer, Answered on).
# P-11 – P-15 were answered on 23-09-2026, before this PRD was written (log PEND-006 – PEND-010).
COMPLETED = [
 ('P-22', 'Module 5', 'Sl. No 10 – MF Central Fetching Your Portfolio screen: the screenshot is shared (DISC-160); please confirm what is shown if the fetch fails or times out, and where the customer goes from there. Also: wrong OTP message and attempts on the MF Central OTP page (was P-21 b).',
  'The MF Central pages (OTP, Select AMCs, Fetching, Portfolio Discovery Complete) belong to MF Central; the LOS has no access to them. Their behaviour, including failures and wrong OTP handling, is MF Central’s; any functional issue is raised to MF Central by mail (DISC-161).', '09-10-2026'),
 ('P-19', 'Module 4', 'Sl. No 5 – LOS to MF Central consent page: the row is written from the prototype screen. Please share the UAT screenshots so the screenshot and field crops can be replaced, and confirm what the Dashboard and Profile icons (top right) do on this page.',
  'UAT screenshots shared (DISC-142). Credit Score icon opens the credit score pop up (score from Experian, fetched date, category, Raise an issue link to Experian, close); Profile icon opens the Profiles pop up (name as per PAN, PAN Number, Logout to the Landing page, close).', '07-10-2026'),
 ('P-16', 'Module 2', 'Experian consent checkbox: the UAT screenshots shared on 30-09-2026 (uatlamf.shriramcredit.in) show the Enter OTP pop up without the Experian consent checkbox, and Submit OTP turns yellow as soon as 6 digits are entered. Sl. No 3 describes the checkbox as mandatory. Confirm whether the checkbox is part of the live journey.',
  'The checkbox is displayed only when the customer verifies the OTP for the first time. A customer who has already verified the OTP earlier sees the Enter OTP pop up without the checkbox, and Submit OTP is enabled once all 6 digits are entered (DISC-129).', '05-10-2026'),
 ('P-17', 'Module 3', 'PAN Details page: the exact live text for (a) a PAN Number not in the ABCDE1234F format, and (b) the PAN verification failures – name match below 60%, DOB not matching the PAN records, PAN not available. Also: where does the customer land after Logout?',
  'Live: one common message “PAN verification failed” for every verification failure (DISC-126). The owner set the required messages (DISC-125): empty fields – CR-10; PAN with fewer than 10 characters – “Please enter your valid PAN Number.” (CR-16); name match below 60% – “Please enter your name exactly as on your PAN card.” (CR-13); DOB not matching – “Please enter your date of birth exactly as on your PAN card.” (CR-15); PAN not available – “Please enter your PAN Number exactly as on your PAN card.” (CR-17). Logout lands on the Landing page (exit page).', '05-10-2026'),
 ('P-11', 'Module 2', 'OTP length, resend timer duration and number of resends allowed.',
  '6 digit OTP; 30 second resend timer; 3 resends allowed, after which the number is blocked for 15 minutes. OTP validity: 30 seconds (see P-04).', '23-09-2026'),
 ('P-12', 'Module 2', 'Wrong OTP handling – message, maximum attempts and lockout.',
  'A validation message is shown for a wrong OTP; after 3 wrong attempts the number is blocked for 60 minutes.', '23-09-2026'),
 ('P-13', 'Module 2', 'Is the Experian consent checkbox mandatory to submit the OTP?',
  'Yes. Submit OTP is enabled only when the consent is ticked and all 6 digits are entered.', '23-09-2026'),
 ('P-14', 'Module 2', 'What does the “Edit” link on the OTP screen do?',
  'Returns to the mobile number screen (02) with the entered number prefilled.', '23-09-2026'),
 ('P-15', 'Module 2', 'Which screen opens after a successful OTP submission?',
  'Enter PAN Details (screen 04), after the Experian call is triggered.', '23-09-2026'),
 ('P-01', 'Module 1', 'Validation message wording: the shared sample PRD carries “*Required”, “*Invalid mobile number” and “Error: Invalid phone number”. The messages currently built follow the wording confirmed in discussion on 22-09-2026. Confirm which set is approved.',
  'Use the new validation wording given by the owner. The PRD row shows the current live messages; the new wording is tracked as ' + todo('CR-01', 'CR-02', 'CR-03', 'CR-04') + '.', '29-09-2026'),
 ('P-04', 'Module 2', 'OTP validity / expiry period.',
  'The OTP is valid for 30 seconds. An OTP submitted later shows “Invalid request id” today; the new wording is tracked as ' + todo('CR-09') + '.', '30-09-2026'),
 ('P-06', 'Module 3', 'PAN Verification screen: field level rules, PAN format validation, name as per PAN matching logic and DOB / age rule.',
  'Name as per PAN: alphanumeric, up to 150 characters. DOB: typed (DD/MM/YYYY) or picked from the calendar, 01-Jan-1920 to today, age 18 to 70 years. PAN: ABCDE1234F format. Continue validates every field; an empty field shows “*Required”. Name match threshold: 60% (answered later). Exact error texts are still open ' + pend('P-17') + '.', '30-09-2026'),
]

# ---- render ---------------------------------------------------------------
def render():
    out = []
    for m in MODULES:
        out.append(f'<h2>{m["title"]}</h2>')
        out.append(f'<p class="screens">{m["screens"]}</p>')
        out.append('<table><thead><tr>'
                   '<th style="width:52px">SL.No</th><th style="width:330px">Screenshot</th>'
                   '<th style="width:190px">Functionality</th><th>Description</th>'
                   '<th style="width:190px">Data Points Required</th><th style="width:165px">Status</th>'
                   '</tr></thead><tbody>')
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
               '<th>ID</th><th>Integration</th><th>Purpose</th><th>Trigger</th><th>Input</th>'
               '<th>Expected Output</th><th>Success Behaviour</th><th>Failure Behaviour</th></tr></thead><tbody>')
    for row in INTEGRATIONS:
        out.append('<tr>' + ''.join(f'<td>{c}</td>' for c in row) + '</tr>')
    out.append('</tbody></table>')

    out.append(f'<h2>Pending Clarifications<span class="count wip">{len(PENDING)}</span>{info("How to read this list", PENDING_COLUMNS)}</h2><table class="int"><thead><tr>'
               '<th style="width:70px">ID</th><th style="width:110px">Module</th><th>Clarification Required</th>'
               '</tr></thead><tbody>')
    for pid, mod, q in PENDING:
        out.append(f'<tr id="{pid}"><td>{pid}</td><td>{mod}</td><td>{q}</td></tr>')
    out.append('</tbody></table>')

    # Collapsed by default so the PRD stays short; the chevron opens it
    out.append('<details class="done"><summary>'
               f'<span class="done-title">Completed Clarifications<span class="count ok">{len(COMPLETED)}</span></span>'
               f'{info("How to read this list", COMPLETED_COLUMNS)}'
               '<span class="chev" aria-hidden="true"></span></summary>'
               '<table class="int"><thead><tr>'
               '<th style="width:70px">ID</th><th style="width:110px">Module</th><th>Clarification Required</th><th>Clarification Provided</th>'
               '</tr></thead><tbody>')
    for cid, mod, q, a, on in COMPLETED:
        out.append(f'<tr id="{cid}"><td>{cid}</td><td>{mod}</td><td>{q}</td><td>{a}<span class="answered">Answered {on}</span></td></tr>')
    out.append('</tbody></table></details>')

    # Pending Changes / Completed Changes – same pattern as the clarification lists (DISC-091)
    out.append(f'<h2>Pending Changes<span class="count impl">{len(TO_IMPLEMENT)}</span>{info("How to read this list", TODO_COLUMNS)}</h2><table class="int"><thead><tr>'
               '<th style="width:70px">ID</th><th style="width:110px">Module</th><th style="width:220px">Where in the PRD</th><th>What has to change</th>'
               '</tr></thead><tbody>')
    for tid, mod, where, what, on in TO_IMPLEMENT:
        out.append(f'<tr id="{tid}"><td>{tid}</td><td>{mod}</td><td>{where}</td><td>{what}<span class="raised">Raised {on}</span></td></tr>')
    if not TO_IMPLEMENT:
        out.append('<tr><td colspan="4">Nothing pending.</td></tr>')
    out.append('</tbody></table>')
    out.append('<details class="done"><summary>'
               f'<span class="done-title">Completed Changes<span class="count ok">{len(IMPLEMENTED)}</span></span>'
               f'{info("How to read this list", IMPLEMENTED_COLUMNS)}'
               '<span class="chev" aria-hidden="true"></span></summary>'
               '<table class="int"><thead><tr>'
               '<th style="width:70px">ID</th><th style="width:110px">Module</th><th style="width:220px">Where in the PRD</th><th>What was changed</th>'
               '</tr></thead><tbody>')
    for tid, mod, where, what, on in IMPLEMENTED:
        out.append(f'<tr id="{tid}"><td>{tid}</td><td>{mod}</td><td>{where}</td><td>{what}<span class="answered">Changed {on}</span></td></tr>')
    if not IMPLEMENTED:
        out.append('<tr><td colspan="4">None yet.</td></tr>')
    out.append('</tbody></table></details>')
    return '\n'.join(out)

HTML = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>SCCL LAMF – LOS Product Requirements Document</title>
<link rel="stylesheet" href="assets/lamf.css">
<link rel="stylesheet" href="assets/prd.css">
</head>
<body class="prd">
<header class="prd-head">
  <a href="index.html" title="Home"><img src="assets/img/shriram-logo.png" alt="Shriram Credit"></a>
  <div>
    <h1>SCCL LAMF – LOS Product Requirements Document (PRD)</h1>
    <p>Customer Online Journey &nbsp;·&nbsp; Last updated: {UPDATED}</p>
  </div>
  <a class="prd-link" href="screens.html">All screens →</a>
</header>
<main class="prd-body">
<p class="note">This document is generated from the confirmed discussion log. Status:
<span class="tag yts">YTS</span> yet to start ·
<span class="tag wip">WIP</span> in progress – not final ·
<span class="tag ok">Completed</span> confirmed as done by the product owner.</p>
{render()}
<p class="foot">Screenshots are taken from the clickable LAMF prototype hosted locally at <code>http://localhost:8080</code>.</p>
</main>
<script src="assets/review.js"></script>
<script src="assets/colresize.js"></script>
<script>
  // Opened from the journey's "Go to PRD" button (#sl-5 etc.): bring that row into view and highlight it (DISC-153)
  (function () {{
    var t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!t) return;
    setTimeout(function () {{ t.scrollIntoView({{ block: 'start' }}); t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }}, 60);
  }})();
</script>
</body>
</html>
"""

with open(os.path.join(ROOT, 'SCCL_LAMF_LOS_PRD.html'), 'w') as f:
    f.write(HTML)

# cloud copy: the same PRD body as a hash route inside cloud.html
import json as _json
BODY = f"""<header class="prd-head">
  <a href="#" title="Home"><img src="assets/img/shriram-logo.png" alt="Shriram Credit"></a>
  <div><h1>SCCL LAMF – LOS Product Requirements Document (PRD)</h1>
  <p>Customer Online Journey &nbsp;·&nbsp; Last updated: {UPDATED}</p></div>
  <a class="prd-link" href="#SCREENS">All screens →</a>
</header>
<main class="prd-body">
<p class="note">This document is generated from the confirmed discussion log. Status:
<span class="tag yts">YTS</span> yet to start ·
<span class="tag wip">WIP</span> in progress – not final ·
<span class="tag ok">Completed</span> confirmed as done by the product owner.</p>
{render()}
</main>"""
with open(os.path.join(ROOT, 'assets', 'prd-body.js'), 'w') as f:
    f.write('window.PRD_HTML = ' + _json.dumps(BODY) + ';\n')
print('SCCL_LAMF_LOS_PRD.html + assets/prd-body.js written')
import apply_access; apply_access.apply()   # DISC-528 module-wise access check on every module page
