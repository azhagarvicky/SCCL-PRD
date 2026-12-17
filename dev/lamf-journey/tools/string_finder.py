"""String finder (DISC-652). Source file – generates string-finder.html.

One row per string to search for when tracing a journey in the server log: which screen it belongs
to, what makes it happen, the name it is known by, whether it is written by LOS or by LMS, and the
exact text to grep for. Reached from the LOS API page.

The owner's columns (16-12-2026):

    Sl. No · Stage / Screen · CTA / Trigger Point · String Name · LOS / LMS · Search Parameter

String Name is the string itself – the exact text to grep for in the log.
Search Parameter is the FIELD one searches the record by: Mobile Number, PAN Number, LAN, Name …
(the owner gives these; leave it out and the cell shows a dash).

ADDING A STRING – append to STRINGS, keep it in journey order, then rebuild:
    python3 lamf-journey/tools/build_pages.py

    dict(
      stage  = 'MF Pledge',                        # the page or stage it belongs to
      cta    = 'Customer taps Proceed to pledge',  # what makes it happen
      string = '…MFCentralService - JSON Request:',# String Name: the text to grep for
      label  = 'Validate Lien Status Request',     # optional, what the team calls it
      side   = 'LOS',                              # LOS or LMS (or both, e.g. 'LOS / LMS')
      search = 'LAN',                              # Search Parameter: the field used to find it
      note   = '',                                 # optional, one line under the row
    )

NEVER put a real customer's PAN, Aadhaar, mobile number, email, folio, account number or loan
account number in a string (DISC-544). Where the live line carries one, write the fixed part only
and leave the rest off.
"""

STRINGS = [
    dict(
        stage='02) Enter MF linked Mobile Number',
        cta='Customer enters the mobile number and taps Continue',
        label='Mobile OTP – generate',
        side='LOS',
        note='The OTP sent to the MF-linked mobile number.',
    ),
    dict(
        stage='03) Enter OTP for Mobile Verification',
        cta='Customer enters the 6-digit OTP and taps Verify',
        label='Mobile OTP – verify',
        side='LOS',
    ),
    dict(
        stage='04) Enter PAN Details',
        cta='Customer enters the PAN and taps Continue',
        label='PAN validation',
        side='LOS',
        note='The journey shows Invalid PAN Number when this fails.',
    ),
    dict(
        stage='05) LOS to MF Central Redirection consent',
        cta='Customer accepts the consent and taps Proceed',
        label='MF Central session / redirect',
        side='LOS',
    ),
    dict(
        stage='07.2) MF Central OTP Page',
        cta='Customer enters the OTP on the MF Central screen',
        label='MF Central OTP',
        side='LOS',
        note='Raised on the MF Central side; LOS only waits for the callback.',
    ),
    dict(
        stage='07.4) MF Central Portfolio Fetching',
        cta='MF Central pulls the portfolio from the RTAs',
        label='Portfolio discovery',
        side='LOS',
    ),
    dict(
        stage='09) Fetching Mutual Fund Portfolio',
        cta='Customer returns from MF Central to LOS',
        label='MF Portfolio Fetching (CAS document)',
        side='LOS',
        string='in.quicklend.service.MFCentralService - Decrypted response for getting cas document of',
        note='The consolidated account statement, as MF Central returns it. The CAS reference follows the string.',
    ),
    dict(
        stage='10) Analysing Mutual Fund Portfolio',
        cta='LOS reads the CAS and works out what is eligible',
        label='Eligibility and LTV',
        side='LOS',
        note='Approved fund list, fund category and the LTV per scheme.',
    ),
    dict(
        stage='11) Generating Loan / 12) Curated Offers',
        cta='LOS builds the offer and shows the credit limit',
        label='Offer generation',
        side='LOS',
    ),
    dict(
        stage='12.2) Refresh portfolio',
        cta='Customer taps Refresh portfolio',
        label='CAS re-fetch',
        side='LOS',
        note='Same call as screen 09, run again on demand.',
    ),
    dict(
        stage='13.1) Mutual Fund Selection – Location',
        cta='Customer allows location access',
        label='Location capture',
        side='LOS',
    ),
    dict(
        stage='13.2) Mutual Fund Selection',
        cta='Customer picks the funds or edits the loan amount',
        label='Credit limit recompute',
        side='LOS',
    ),
    dict(
        stage='14) Loan Application Summary',
        cta='Customer taps Proceed on the summary',
        label='Create loan application (LAN)',
        side='LOS / LMS',
        note='Where the loan account number is generated.',
    ),
    dict(
        stage='16.1) KYC Verification Page',
        cta='The KYC page opens',
        label='KYC status check',
        side='LOS',
    ),
    dict(
        stage='16.3) KYC – Email verification',
        cta='Customer enters the email and verifies it',
        label='Email OTP – generate / verify',
        side='LOS',
    ),
    dict(
        stage='16.5.2) KYC – Aadhaar verification',
        cta='Customer starts Aadhaar verification',
        label='DigiLocker KYC – initiate (Digio)',
        side='LOS',
    ),
    dict(
        stage='16.5.3) KYC – Aadhaar OTP',
        cta='Customer enters the Aadhaar OTP',
        label='DigiLocker OTP',
        side='LOS',
    ),
    dict(
        stage='16.5.5) KYC – Aadhaar Fetching',
        cta='DigiLocker hands the documents back to Digio',
        label='DigiLocker KYC – fetch result',
        side='LOS',
        note='Aadhaar and PAN, with the consent given on 16.5.4.1.',
    ),
    dict(
        stage='16.6) KYC – Photo verification',
        cta='Customer takes the selfie',
        label='Liveness / photo match',
        side='LOS',
    ),
    dict(
        stage='16.7) KYC – Bank details',
        cta='Customer enters the bank account and taps Verify',
        label='Bank account validation (penny drop)',
        side='LOS',
    ),
    dict(
        stage='18) Pledging of Mutual Fund',
        cta='Customer confirms the funds and submits the pledge',
        label='Validate Lien Status Request',
        side='LOS',
        string='in.loanvista.narya.service.MFCentralService - JSON Request:',
        note='The same line carries the Submit Lien request too, so the timestamp tells them apart.',
    ),
    dict(
        stage='18) Pledging of Mutual Fund',
        cta='MF Central answers the validate request',
        label='Validate Lien Status Response',
        side='LOS',
        string='in.loanvista.narya.service.MFCentralService - Validate Lien response:',
    ),
    dict(
        stage='18.1) Pledging – OTP popup',
        cta='Customer enters the pledge OTP',
        label='MF Central pledge OTP',
        side='LOS',
    ),
    dict(
        stage='18) Pledging of Mutual Fund',
        cta='Validation passes – LOS submits the lien to the RTAs',
        label='Lien Marking Request',
        side='LOS',
        string='in.loanvista.narya.service.MFCentralService - JSON Request:',
    ),
    dict(
        stage='18) Pledging of Mutual Fund',
        cta='Status poll after the submit',
        label='Lien Marking Response',
        side='LOS',
        string='in.loanvista.narya.service.MFCentralService - Lien status response:',
        note='Read "status": PENDING while the RTAs are working, COMPLETED once they have answered.',
    ),
    dict(
        stage='18.2) Successfully pledged',
        cta='LOS records the status against the loan account',
        label='Lien Marked Status',
        side='LOS',
        string='in.loanvista.narya.service.LoanCollateralService - [LoanCollateralService] Lien marking status for loan',
        note='The loan account number and the pledge transaction id follow the string.',
    ),
    dict(
        stage='Any MF Central call',
        cta='MF Central replies with an encrypted payload',
        label='Decrypted response',
        side='LOS',
        string='in.loanvista.narya.service.MFCentralService - Decrypted response:',
        note='Every encrypted reply is logged again under this line after LOS decrypts it, so it appears for validate and for status alike.',
    ),
    dict(
        stage='20) Sanction Letter Page',
        cta='Sanction letter is generated and shown',
        label='Sanction letter',
        side='LOS',
    ),
    dict(
        stage='21) Loan Agreement e-Sign',
        cta='Customer taps e-Sign and enters the OTP',
        label='e-Sign – initiate / status (Digio)',
        side='LOS',
    ),
    dict(
        stage='22) E-Mandate Page',
        cta='Customer authenticates the mandate',
        label='e-Mandate – create / status (NPCI)',
        side='LOS',
    ),
    dict(
        stage='Charges payment',
        cta='Customer pays the charges',
        label='Payment gateway – initiate / callback',
        side='LOS',
        note='Receipt follows on the charges receipt screen.',
    ),
    dict(
        stage='23) Loan Application Submitted',
        cta='Application is pushed to the LMS',
        label='LOS → LMS handoff',
        side='LOS / LMS',
        note='The loan appears under Loans → Draft in the LMS.',
    ),
    dict(
        stage='24) Your Loans Page',
        cta='Customer opens Your Loans',
        label='Loan details / outstanding',
        side='LMS',
    ),
    dict(
        stage='Disbursement',
        cta='Maker submits and checker approves the withdrawal',
        label='Disbursement',
        side='LMS',
    ),
    dict(
        stage='Repayment',
        cta='Manual repayment or the auto interest debit',
        label='Repayment / interest collection',
        side='LMS',
    ),
]


def build(ROOT, LOGO, CONTACT, html, json, os):
    """Writes string-finder.html. Called from build_pages.py with the helpers it already has."""
    rows = []
    for i, a in enumerate(STRINGS, 1):
        cell = lambda k: html.escape(a.get(k, '') or '')
        side = (a.get('side') or '').strip()
        tag = 'sf-lms' if side.upper() == 'LMS' else ('sf-both' if '/' in side else 'sf-los')
        label = ('<span class="sf-label">%s</span>' % cell('label')) if a.get('label') else ''
        note = ('<span class="sf-note">%s</span>' % cell('note')) if a.get('note') else ''
        if a.get('string'):
            body = ('<code>%s</code>'
                    '<button type="button" class="sf-copy" data-i="%d" title="Copy this string">'
                    'Copy</button>' % (cell('string'), i - 1))
        else:
            body = ('<span class="sf-todo" title="The exact log line is still to be confirmed">'
                    '\u2014</span>')
        search = a.get('search')
        search_cell = ('<span class="sf-sp">%s</span>' % html.escape(search)) if search \
            else '<span class="sf-todo" title="The owner will confirm this">\u2014</span>'
        rows.append(
            '<tr data-find="%s">'
            '<td class="sf-n">%d</td>'
            '<td class="sf-stage">%s</td>'
            '<td class="sf-cta">%s</td>'
            '<td class="sf-name">%s%s%s</td>'
            '<td class="sf-side"><span class="sf-chip %s">%s</span></td>'
            '<td class="sf-search">%s</td>'
            '</tr>'
            % (html.escape(' '.join([a.get('stage', ''), a.get('cta', ''), a.get('label', ''),
                                     side, a.get('string', ''), search or '']).lower()),
               i, cell('stage'), cell('cta'), label, body, note,
               tag, html.escape(side), search_cell))

    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="sf-wrap">'
        '<p class="home-kicker">Shriram Credit \u00b7 Loan Against Mutual Funds</p>'
        '<h1>String finder</h1>'
        '<p class="sf-sub"><b>String Name</b> is the exact text to grep for in the server log; '
        '<b>Search Parameter</b> is the field the record is looked up by \u2013 mobile number, PAN, '
        'LAN, name. Type in the box to narrow the list, and <b>Copy</b> puts a string on the '
        'clipboard ready to paste into the log viewer. A dash means the search parameter is still '
        'to be confirmed.</p>'
        '<p class="sf-back"><a href="los-api.html">\u2190 LOS API &amp; event log</a></p>'
        '<div class="sf-tools">'
        '<input type="search" id="sf-find" placeholder="Search a stage, a screen, a string name\u2026" '
        'autocomplete="off" aria-label="Narrow the list">'
        '<span class="sf-count" id="sf-count"></span>'
        '</div>'
        '<div class="sf-tablewrap"><table class="sf-table">'
        '<thead><tr><th>Sl. No</th><th>Stage / Screen</th><th>CTA / Trigger Point</th>'
        '<th>String Name</th><th>LOS / LMS</th><th>Search Parameter</th></tr></thead>'
        '<tbody id="sf-body">' + ''.join(rows) + '</tbody></table></div>'
        '</main>'
        '<script>window.SF_PARAMS = ' + json.dumps([a.get('string', '') for a in STRINGS]) + ';</script>'
        '<script>(function(){'
        'var rows=[].slice.call(document.querySelectorAll("#sf-body tr"));'
        'var box=document.getElementById("sf-find"), cnt=document.getElementById("sf-count");'
        'var tell=function(n){cnt.textContent=n===rows.length?rows.length+" strings"'
        ':n+" of "+rows.length+" strings";};'
        'tell(rows.length);'
        'box.addEventListener("input",function(){'
        'var q=box.value.trim().toLowerCase(), n=0;'
        'rows.forEach(function(r){var hit=!q||r.dataset.find.indexOf(q)>=0;'
        'r.hidden=!hit; if(hit)n++;});'
        'tell(n);});'
        'document.querySelectorAll(".sf-copy").forEach(function(b){'
        'b.addEventListener("click",function(){'
        'var t=(window.SF_PARAMS||[])[+b.dataset.i]||"";'
        'var done=function(){var o=b.textContent;b.textContent="Copied \\u2713";b.classList.add("ok");'
        'setTimeout(function(){b.textContent=o;b.classList.remove("ok");},1500);};'
        'if(navigator.clipboard&&navigator.clipboard.writeText){'
        'navigator.clipboard.writeText(t).then(done,function(){fb(t,done);});}else{fb(t,done);}});});'
        'function fb(text,done){var a=document.createElement("textarea");a.value=text;'
        'a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.select();'
        'try{document.execCommand("copy");done();}catch(e){}a.remove();}'
        '})();</script>'
    )

    page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>LAMF \u2013 String finder</title>\n'
            '<link rel="stylesheet" href="assets/lamf.css">\n</head>\n'
            '<body class="page-screens page-sf">' + body + CONTACT +
            '<script src="assets/review.js"></script>\n'
            '<script src="assets/colresize.js"></script>\n</body>\n</html>\n')
    with open(os.path.join(ROOT, 'string-finder.html'), 'w') as f:
        f.write(page)
    print('string-finder.html written (%d string%s)' % (len(STRINGS), '' if len(STRINGS) == 1 else 's'))
