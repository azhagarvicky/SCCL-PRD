"""String finder (DISC-652). Source file – generates string-finder.html.

One row per string to search for when tracing a journey in the server log: which screen it belongs
to, what makes it happen, the name it is known by, whether it is written by LOS or by LMS, and the
exact text to grep for. Reached from the LOS API page.

The owner's columns (16-12-2026):

    Sl. No · Stage / Screen · CTA / Trigger Point · String Name · LOS / LMS · Search Parameter

ADDING A STRING – append to STRINGS, keep it in journey order, then rebuild:
    python3 lamf-journey/tools/build_pages.py

    dict(
      stage  = 'MF Pledge',                       # the page or stage it belongs to
      cta    = 'Customer taps Proceed to pledge', # what makes it happen
      name   = 'Validate Lien Status Request',    # the name the team calls it
      side   = 'LOS',                             # LOS or LMS (or both, e.g. 'LOS / LMS')
      param  = '…MFCentralService - JSON Request:',# the exact text to search for
      note   = '',                                # optional, one line under the row
    )

NEVER put a real customer's PAN, Aadhaar, mobile number, email, folio, account number or loan
account number in a search parameter (DISC-544). Where the live string carries one, write the fixed
part only and leave the rest as an ellipsis.
"""

STRINGS = [
    dict(
        stage='Fetch MF Portfolio',
        cta='Customer completes the MF Central OTP',
        name='MF Portfolio Fetching',
        side='LOS',
        param='in.quicklend.service.MFCentralService - Decrypted response for getting cas document of',
        note='The consolidated account statement, as MF Central returns it. The CAS reference follows '
             'the string.',
    ),
    dict(
        stage='MF Pledge',
        cta='Customer confirms the funds and submits the pledge',
        name='Validate Lien Status Request',
        side='LOS',
        param='in.loanvista.narya.service.MFCentralService - JSON Request:',
        note='The same identifier is used for the Submit Lien request, so go by the timestamp or by '
             'what follows it.',
    ),
    dict(
        stage='MF Pledge',
        cta='MF Central answers the validate request',
        name='Validate Lien Status Response',
        side='LOS',
        param='in.loanvista.narya.service.MFCentralService - Validate Lien response:',
    ),
    dict(
        stage='MF Pledge',
        cta='Validation passes \u2013 LOS submits the lien to the RTAs',
        name='Lien Marking Request',
        side='LOS',
        param='in.loanvista.narya.service.MFCentralService - JSON Request:',
    ),
    dict(
        stage='MF Pledge',
        cta='Status poll after the submit',
        name='Lien Marking Response',
        side='LOS',
        param='in.loanvista.narya.service.MFCentralService - Lien status response:',
        note='Read "status": PENDING while the RTAs are working, COMPLETED once they have answered.',
    ),
    dict(
        stage='MF Pledge',
        cta='LOS records the status against the loan account',
        name='Lien Marked Status',
        side='LOS',
        param='in.loanvista.narya.service.LoanCollateralService - [LoanCollateralService] Lien marking '
              'status for loan',
        note='The loan account number and the pledge transaction id follow the string.',
    ),
    dict(
        stage='MF Pledge',
        cta='MF Central replies with an encrypted payload',
        name='Decrypted response',
        side='LOS',
        param='in.loanvista.narya.service.MFCentralService - Decrypted response:',
        note='Every encrypted reply is logged again under this one line after LOS decrypts it, so it '
             'appears for validate and for status alike.',
    ),
]


def build(ROOT, LOGO, CONTACT, html, json, os):
    """Writes string-finder.html. Called from build_pages.py with the helpers it already has."""
    rows, sides = [], []
    for i, a in enumerate(STRINGS, 1):
        cell = lambda k: html.escape(a.get(k, '') or '')
        side = (a.get('side') or '').strip()
        if side not in sides:
            sides.append(side)
        tag = 'sf-lms' if side.upper() == 'LMS' else ('sf-both' if '/' in side else 'sf-los')
        note = ('<span class="sf-note">%s</span>' % cell('note')) if a.get('note') else ''
        rows.append(
            '<tr data-find="%s">'
            '<td class="sf-n">%d</td>'
            '<td class="sf-stage">%s</td>'
            '<td class="sf-cta">%s</td>'
            '<td class="sf-name"><b>%s</b>%s</td>'
            '<td class="sf-side"><span class="sf-chip %s">%s</span></td>'
            '<td class="sf-param"><code>%s</code>'
            '<button type="button" class="sf-copy" data-i="%d" title="Copy this search parameter">'
            'Copy</button></td>'
            '</tr>'
            % (html.escape(' '.join([a.get('stage', ''), a.get('cta', ''), a.get('name', ''),
                                     side, a.get('param', '')]).lower()),
               i, cell('stage'), cell('cta'), cell('name'), note, tag, html.escape(side),
               cell('param'), i - 1))

    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="sf-wrap">'
        '<p class="home-kicker">Shriram Credit \u00b7 Loan Against Mutual Funds</p>'
        '<h1>String finder</h1>'
        '<p class="sf-sub">The exact text to search for in the server log at each step of the journey. '
        'Type in the box to narrow the list, and <b>Copy</b> puts a search parameter on the clipboard '
        'ready to paste into the log viewer.</p>'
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
        '<script>window.SF_PARAMS = ' + json.dumps([a.get('param', '') for a in STRINGS]) + ';</script>'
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
