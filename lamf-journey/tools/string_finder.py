"""String finder (DISC-652). Source file – generates string-finder.html.

One row per string to search for when tracing a journey in the server log: which screen it belongs
to, what makes it happen, the name it is known by, whether it is written by LOS or by LMS, and the
exact text to grep for. Reached from the LOS API page.

The owner's columns (16-12-2026):

    Sl. No · Stage / Screen · CTA / Trigger Point · API Endpoint · String Name ·
    LOS / LMS · Search Parameter

String Name is the string itself – the exact text to grep for in the log.
Search Parameter is the FIELD one searches the record by: Mobile Number, PAN Number, LAN, Name …
(the owner gives these; leave it out and the cell shows a dash).

ADDING AN API – append to APIS, keep it in journey order, then rebuild:
    python3 lamf-journey/tools/build_pages.py

Every entry becomes TWO rows, a Request and a Response, because that is how one reads a call in the
log: what went out, what came back.

    dict(
      stage = '18) Pledging of Mutual Fund',       # the page or stage it belongs to
      cta   = 'Customer submits the pledge',       # what makes it happen
      name  = 'Validate Lien Status',              # the API, without Request / Response
      side  = 'LOS',                               # LOS or LMS (or both, e.g. 'LOS / LMS')
      endpoint = '/api/v1/loan/{id}',              # API Endpoint, as the log shows it
      req   = '…MFCentralService - JSON Request:', # the string of the request
      res   = '…MFCentralService - Validate Lien response:',   # the string of the response
      req_endpoint = '', res_endpoint = '',        # only when the two sides differ
      req_search = 'LAN', res_search = 'LAN',      # Search Parameter per side, when known
      req_log = 'mf-central-validate-lien-request.log',   # a captured log for that side, in tools/api-logs/
      res_log = '',                                # (the same files the LOS API page reads; leave out for none)
      req_note = '', res_note = '',                # optional, one line under that row
      event = True,                                # only for a one-way event: a single row
    )

Leave req or res out and that row shows a dash – better an open row than an invented log line.

"""

APIS = [
    dict(
        stage='02) Enter MF linked Mobile Number',
        cta='Customer enters the mobile number and taps Continue',
        name='Mobile OTP – generate',
        side='LOS',
        req_note='The OTP that goes to the MF-linked mobile number.',
    ),
    dict(
        stage='03) Enter OTP for Mobile Verification',
        cta='Customer enters the 6-digit OTP and taps Verify',
        name='Mobile OTP – verify',
        side='LOS',
    ),
    dict(
        stage='03) Enter OTP for Mobile Verification',
        cta='OTP verified and the Experian consent is ticked',
        name='Credit score \u2013 Digitap (Experian)',
        side='LOS',
        req_note='The score is collected through <b>Digitap</b>, which fetches it from <b>Experian</b>; '
                 'the customer-facing pop-up shows \u201cPowered by experian\u201d. Called with the '
                 'mobile number once the consent checkbox is ticked.',
        res_note='The score feeds the bureau part of the rate (Dynamic Pricing BRD) and the credit '
                 'score pop-up on the header.',
    ),
    dict(
        stage='04) Enter PAN Details',
        cta='Customer enters the PAN and taps Continue',
        name='PAN validation',
        side='LOS',
        res_note='The journey shows Invalid PAN Number when this comes back as a failure.',
    ),
    dict(
        stage='05) LOS to MF Central Redirection consent',
        cta='Customer accepts the consent and taps Proceed',
        name='MF Central session / redirect',
        side='LOS',
    ),
    dict(
        stage='07.2) MF Central OTP Page',
        cta='Customer enters the OTP on the MF Central screen',
        name='MF Central OTP',
        side='LOS',
        req_note='Raised on the MF Central side; LOS only waits for the callback.',
    ),
    dict(
        stage='07.4) MF Central Portfolio Fetching',
        cta='MF Central pulls the portfolio from the RTAs',
        name='Portfolio discovery',
        side='LOS',
    ),
    dict(
        stage='09) Fetching Mutual Fund Portfolio',
        cta='Customer returns from MF Central to LOS',
        name='MF Portfolio Fetching (CAS document)',
        res_log='mf-central-cas-document.log',
        side='LOS',
        res='in.quicklend.service.MFCentralService - Decrypted response for getting cas document of',
        res_note='The consolidated account statement, as MF Central returns it. The CAS reference follows the string.',
    ),
    dict(
        stage='10) Analysing Mutual Fund Portfolio',
        cta='LOS reads the CAS and works out what is eligible',
        name='Eligibility and LTV',
        side='LOS',
        res_note='Approved fund list, fund category and the LTV per scheme.',
    ),
    dict(
        stage='11) Generating Loan / 12) Curated Offers',
        cta='LOS builds the offer and shows the credit limit',
        name='Offer generation',
        side='LOS',
    ),
    dict(
        stage='12.2) Refresh portfolio',
        cta='Customer taps Refresh portfolio',
        name='CAS re-fetch',
        side='LOS',
        req_note='The same call as screen 09, run again on demand.',
    ),
    dict(
        stage='13.1) Mutual Fund Selection – Location',
        cta='Customer allows location access',
        name='Location capture',
        side='LOS',
    ),
    dict(
        stage='13.2) Mutual Fund Selection',
        cta='Customer picks the funds or edits the loan amount',
        name='Credit limit recompute',
        side='LOS',
    ),
    dict(
        stage='14) Loan Application Summary',
        cta='Customer taps Proceed on the summary',
        name='Create loan application (LAN)',
        side='LOS / LMS',
        res_note='Where the loan account number is generated.',
    ),
    dict(
        stage='16.1) KYC Verification Page',
        cta='The KYC page opens',
        name='KYC status check',
        side='LOS',
    ),
    dict(
        stage='16.3) KYC – Email verification',
        cta='Customer enters the email and verifies it',
        name='Email OTP',
        side='LOS',
    ),
    dict(
        stage='16.5.2) KYC – Aadhaar verification',
        cta='Customer starts Aadhaar verification',
        name='DigiLocker KYC – initiate (Digio)',
        side='LOS',
    ),
    dict(
        stage='16.5.3) KYC – Aadhaar OTP',
        cta='Customer enters the Aadhaar OTP',
        name='DigiLocker OTP',
        side='LOS',
    ),
    dict(
        stage='16.5.5) KYC – Aadhaar Fetching',
        cta='DigiLocker hands the documents back to Digio',
        name='DigiLocker KYC – fetch result',
        side='LOS',
        res_note='Aadhaar and PAN, with the consent given on 16.5.4.1.',
    ),
    dict(
        stage='16.6) KYC – Photo verification',
        cta='Customer takes the selfie',
        name='Liveness / photo match',
        side='LOS',
    ),
    dict(
        stage='16.7) KYC – Bank details',
        cta='Customer enters the bank account and taps Verify',
        name='Bank account validation (penny drop)',
        side='LOS',
    ),
    dict(
        stage='18) Pledging of Mutual Fund',
        cta='Customer confirms the funds and submits the pledge',
        name='Validate Lien Status',
        req_log='mf-central-validate-lien-request.log',
        side='LOS',
        req='in.loanvista.narya.service.MFCentralService - JSON Request:',
        res='in.loanvista.narya.service.MFCentralService - Validate Lien response:',
        req_note='The same line carries the Submit Lien request too, so the timestamp tells them apart.',
    ),
    dict(
        stage='18.1) Pledging – OTP popup',
        cta='Customer enters the pledge OTP',
        name='MF Central pledge OTP',
        side='LOS',
    ),
    dict(
        stage='18) Pledging of Mutual Fund',
        cta='Validation passes – LOS submits the lien to the RTAs',
        name='Lien Marking (Submit Lien)',
        side='LOS',
        req='in.loanvista.narya.service.MFCentralService - JSON Request:',
        res='in.loanvista.narya.service.MFCentralService - Lien status response:',
        res_note='Read "status": PENDING while the RTAs are working, COMPLETED once they have answered.',
    ),
    dict(
        stage='18.2) Successfully pledged',
        cta='LOS records the status against the loan account',
        name='Lien Marked Status',
        side='LOS',
        res='in.loanvista.narya.service.LoanCollateralService - [LoanCollateralService] Lien marking status for loan',
        res_note='A one-way event, not a call. The loan account number and the pledge transaction id follow the string.',
        event=True,
    ),
    dict(
        stage='Any MF Central call',
        cta='MF Central replies with an encrypted payload',
        name='Decrypted response',
        side='LOS',
        res='in.loanvista.narya.service.MFCentralService - Decrypted response:',
        res_note='Every encrypted reply is logged again under this line after LOS decrypts it, so it appears for validate and for status alike.',
        event=True,
    ),
    dict(
        stage='20) Sanction Letter Page',
        cta='Sanction letter is generated and shown',
        name='Sanction letter',
        side='LOS',
    ),
    dict(
        stage='21) Loan Agreement e-Sign',
        cta='Customer taps e-Sign and enters the OTP',
        name='e-Sign (Digio)',
        side='LOS',
    ),
    dict(
        stage='22) E-Mandate Page',
        cta='Customer authenticates the mandate',
        name='e-Mandate (NPCI)',
        side='LOS',
    ),
    dict(
        stage='Charges payment',
        cta='Customer pays the charges',
        name='Payment gateway',
        side='LOS',
        res_note='The receipt follows on the charges receipt screen.',
    ),
    dict(
        stage='23) Loan Application Submitted',
        cta='Application is pushed to the LMS',
        name='LOS → LMS handoff',
        side='LOS / LMS',
        res_note='The loan appears under Loans → Draft in the LMS.',
    ),
    dict(
        stage='24) Your Loans Page',
        cta='Customer opens Your Loans',
        name='Loan details / outstanding',
        side='LMS',
    ),
    dict(
        stage='Disbursement',
        cta='Maker submits and checker approves the withdrawal',
        name='Disbursement',
        side='LMS',
    ),
    dict(
        stage='Repayment',
        cta='Manual repayment or the auto interest debit',
        name='Repayment / interest collection',
        side='LMS',
    ),
]


def build(ROOT, LOGO, CONTACT, html, json, os):
    """Writes string-finder.html. Called from build_pages.py with the helpers it already has."""
    here = os.path.dirname(os.path.abspath(__file__))
    rows, params, logs, n = [], [], [], 0
    for a in APIS:
        n += 1
        side = (a.get('side') or '').strip()
        tag = 'sf-lms' if side.upper() == 'LMS' else ('sf-both' if '/' in side else 'sf-los')
        legs = [('res', 'Event')] if a.get('event') else [('req', 'Request'), ('res', 'Response')]
        find = [a.get('stage', ''), a.get('cta', ''), a.get('name', ''), side]
        half = []
        for leg, word in legs:
            string = a.get(leg) or ''
            note = a.get(leg + '_note') or ''
            search = a.get(leg + '_search') or ''
            find += [word, string, search, note]
            if string:
                params.append(string)
                cellbody = ('<code>%s</code>'
                            '<button type="button" class="sf-copy" data-i="%d" '
                            'title="Copy this string">Copy</button>'
                            % (html.escape(string), len(params) - 1))
            else:
                cellbody = ('<span class="sf-todo" title="The exact log line is still to be '
                            'confirmed">\u2014</span>')
            search_cell = ('<span class="sf-sp">%s</span>' % html.escape(search)) if search \
                else '<span class="sf-todo" title="The owner will confirm this">\u2014</span>'
            kind = 'evt' if a.get('event') else leg
            # Log: the same captured logs the LOS API page reads, opened in the same reader (DISC-666)
            lf = a.get(leg + '_log') or ''
            if lf:
                with open(os.path.join(here, 'api-logs', lf)) as fh:
                    logs.append({'stage': a.get('stage', ''),
                                 'name': '%s \u2013 %s' % (a.get('name', ''), word),
                                 'provider': '', 'trigger': a.get('cta', ''),
                                 'identifier': string, 'status': '', 'masked': True,
                                 'log': fh.read().strip()})
                log_cell = ('<button type="button" class="api-btn sf-logbtn" data-i="%d" '
                            'title="Open this log in the reader">View log</button>' % (len(logs) - 1))
            else:
                log_cell = ('<span class="sf-todo" title="No log captured for this call yet">'
                            '\u2014</span>')
            endpoint = a.get(leg + '_endpoint') or a.get('endpoint') or ''
            find.append(endpoint)
            ep_cell = ('<code class="sf-ep">%s</code>' % html.escape(endpoint)) if endpoint \
                else '<span class="sf-todo" title="The endpoint is still to be confirmed">\u2014</span>'
            half.append(
                '<td class="sf-endpoint">%s</td>'
                '<td class="sf-name"><span class="sf-leg sf-leg-%s">%s</span>'
                '<span class="sf-label">%s</span>%s%s</td>'
                '<td class="sf-side"><span class="sf-chip %s">%s</span></td>'
                '<td class="sf-search">%s</td>'
                '<td class="sf-log">%s</td>'
                % (ep_cell, kind, word, html.escape(a.get('name', '')), cellbody,
                   ('<span class="sf-note">%s</span>' % html.escape(note)) if note else '',
                   tag, html.escape(side), search_cell, log_cell))

        key = html.escape(' '.join(find).lower())
        span = ' rowspan="2"' if len(half) == 2 else ''
        rows.append('<tr class="sf-top" data-api="%d" data-find="%s">'
                    '<td class="sf-n"%s>%d</td>'
                    '<td class="sf-stage"%s>%s</td>'
                    '<td class="sf-cta"%s>%s</td>%s</tr>'
                    % (n, key, span, n, span, html.escape(a.get('stage', '')),
                       span, html.escape(a.get('cta', '')), half[0]))
        if len(half) == 2:
            rows.append('<tr class="sf-bot" data-api="%d" data-find="%s">%s</tr>'
                        % (n, key, half[1]))


    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="sf-wrap">'
        '<p class="home-kicker">Shriram Credit \u00b7 Loan Against Mutual Funds</p>'
        '<h1>String finder</h1>'
        '<p class="sf-sub">Every API of the LOS journey, in order, with a row for the <b>request</b> '
        'and a row for the <b>response</b>. <b>String Name</b> is the exact text to grep for in the '
        'server log; <b>Search Parameter</b> is the field the record is looked up by \u2013 mobile '
        'number, PAN, LAN, name. Type in the box to narrow the list, and <b>Copy</b> puts a string on '
        'the clipboard ready to paste into the log viewer. <b>View log</b> in the last column opens '
        'the captured log for that call in the reader \u2013 tree, formatted and raw. A dash means it is '
        'still to be confirmed, or that no log has been captured for that call yet.</p>'
        '<p class="sf-back"><a href="los-api.html">\u2190 LOS API &amp; event log</a></p>'
        '<div class="sf-tools">'
        '<input type="search" id="sf-find" placeholder="Search a stage, a screen, request, response\u2026" '
        'autocomplete="off" aria-label="Narrow the list">'
        '<span class="sf-count" id="sf-count"></span>'
        '</div>'
        '<div class="sf-tablewrap"><table class="sf-table">'
        '<thead><tr><th>Sl. No</th><th>Stage / Screen</th><th>CTA / Trigger Point</th>'
        '<th>API Endpoint</th><th>String Name</th><th>LOS / LMS</th>'
        '<th>Search Parameter</th><th>Log</th></tr></thead>'
        '<tbody id="sf-body">' + ''.join(rows) + '</tbody></table></div>'
        '</main>'
        '<script>window.SF_PARAMS = ' + json.dumps(params) + ';</script>'
        '<script>window.API_LOG = ' + json.dumps(logs) + ';</script>'
        '<script src="assets/apilog.js"></script>'
        '<script>(function(){'
        'var rows=[].slice.call(document.querySelectorAll("#sf-body tr"));'
        'var box=document.getElementById("sf-find"), cnt=document.getElementById("sf-count");'
        'var apis=new Set(rows.map(function(r){return r.dataset.api;})).size;'
        'var tell=function(n){cnt.textContent=n===apis?apis+" APIs"'
        ':n+" of "+apis+" APIs";};'
        'tell(apis);'
        'box.addEventListener("input",function(){'
        'var q=box.value.trim().toLowerCase(), seen={}, n=0;'
        'rows.forEach(function(r){var hit=!q||r.dataset.find.indexOf(q)>=0;'
        'r.hidden=!hit;'
        'if(hit&&!seen[r.dataset.api]){seen[r.dataset.api]=1;n++;}});'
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
    print('string-finder.html written (%d APIs, %d rows)' % (len(APIS), len(rows)))
