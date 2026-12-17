"""LOS API log (DISC-636 / DISC-637). Source file – generates los-api.html.

One row per API call or event in the LOS journey. The columns are the owner's (14-12-2026):

    Sl. No · Page / Stage · API / Event · Provider · Trigger Point · Description · Log Identifier ·
    Status · Log

"View log" opens the log in a reader with a tree, a formatted and a raw view – a raw log line is
unreadable, and these responses carry JSON inside JSON, which the reader unwraps.

ADDING A CALL – append to API_LOG, keep it in journey order, then rebuild:
    python3 lamf-journey/tools/build_pages.py

    dict(
      stage      = 'MF Pledge',                 # the page or stage it belongs to
      name       = 'Lien Status',               # the API / event
      provider   = 'MF Central',                # who answers: MF Central, Digio, NPCI, the SMS provider…
      trigger    = 'Lien status check',         # what makes the call happen
      desc       = 'Fetches scheme-wise lien marking results from RTAs',
      identifier = 'Lien status response:',     # the marker to grep for in the log file
      status     = 'Completed',                 # what the call came back with – Request sent, Success,
                                                # Pending, Completed, Failed (anything else shows plain)
      log_file   = 'mf-central-lien-status.log' # tools/api-logs/<file>, the log exactly as it is written
      # or, for a short one:  log = {...}  – a dict, a list, or a raw string
    )

The log may be pasted exactly as the server writes it, timestamp and class name and all
(`17:41:08.882 [thread] INFO  …Service - Lien status response:` then the JSON). The reader keeps that
line in the Raw view and parses the JSON that follows for the Tree and Formatted views.

NEVER put a real customer's PAN, Aadhaar, mobile number, email, folio or account number in here, in a
log file or anywhere else in the repository (DISC-544). Mask them before the log is saved – keep the
length and keep two different values different, so the log still reads like the real one.
"""

# Each entry: see the docstring above. Everything but `stage`, `name`, `desc` and `log` is optional.
API_LOG = [
    dict(
        stage='Fetch MF Portfolio',
        name='CAS document \u2013 decrypted response',
        provider='MF Central',
        trigger='Customer completes the MF Central OTP and the portfolio is pulled',
        desc='The customer\u2019s consolidated account statement as MF Central returns it, decrypted by '
             'LOS. One block per AMC, each with its schemes: NAV and NAV date, scheme type and asset type, '
             'closing balance, lienEligibleUnits, current market value, folio, ISIN, demat flag and the '
             'RTA. This is what the journey reads to build the fund list \u2013 a scheme with a zero '
             'closing balance is a closed holding and is not shown.',
        identifier='Decrypted response for getting cas document of',
        status='Success',
        log_file='mf-central-cas-document.log',
        masked=True,
    ),
    dict(
        stage='MF Pledge',
        name='Validate Lien \u2013 request',
        provider='MF Central',
        trigger='Customer confirms the funds to pledge and submits the pledge request',
        desc='Sends every scheme the customer selected to MF Central to be validated before the lien is '
             'placed \u2013 one block per AMC with folio, ISIN, scheme code and the units to be lien marked. '
             'rtaName, lienRefNo and itemNo are still null; MF Central fills them in its response.',
        identifier='JSON Request:',
        status='Request sent',
        log_file='mf-central-validate-lien-request.log',
        masked=True,
    ),
]

# The owner's reading order for the lien journey (DISC-643): which log line marks each step.
# "Log lines in order" on the page opens this. Keep it in sync with API_LOG.
LOG_GUIDE = [
    ('CAS Fetching', [
        ('MF Portfolio Fetching',
         'in.quicklend.service.MFCentralService - Decrypted response for getting cas document of '
         '2612150719paLIOI1W :'),
    ]),
    ('Lien Status Checking \u2013 before lien marking', [
        ('Validate Lien Status Request',
         'in.loanvista.narya.service.MFCentralService - JSON Request:'),
        ('Validate Lien Status Response',
         'in.loanvista.narya.service.MFCentralService - Validate Lien response:'),
    ]),
    ('Lien Marking', [
        ('Lien Marking Request',
         'in.loanvista.narya.service.MFCentralService - JSON Request:'),
        ('Lien Marking Response',
         'in.loanvista.narya.service.MFCentralService - Lien status response:'),
    ]),
    ('After Lien Marked', [
        ('Lien Marked Status',
         'in.loanvista.narya.service.LoanCollateralService - [LoanCollateralService] Lien marking '
         'status for loan SCCLMF20261000102 and transaction id 4xIo8E4bTYZI :'),
    ]),
]


def build(ROOT, LOGO, CONTACT, html, json, os):
    """Writes los-api.html. Called from build_pages.py, which passes the helpers it already has."""
    here = os.path.dirname(os.path.abspath(__file__))
    rows, data, masked = [], [], 0
    for i, a in enumerate(API_LOG, 1):
        log = a.get('log')
        if a.get('log_file'):
            with open(os.path.join(here, 'api-logs', a['log_file'])) as fh:
                log = fh.read().strip()
        if a.get('masked'):
            masked += 1
        cell = lambda k: html.escape(a.get(k, '') or '')
        def chip(v):
            if not v:
                return ''
            kind = {'request sent': 'req', 'success': 'ok', 'completed': 'ok',
                    'pending': 'wait', 'failed': 'bad', 'error': 'bad'}.get(v.strip().lower(), 'plain')
            return '<span class="api-chip api-chip-%s">%s</span>' % (kind, html.escape(v))
        rows.append(
            '<tr>'
            '<td class="api-n">%d</td>'
            '<td class="api-stage">%s</td>'
            '<td class="api-call"><b>%s</b></td>'
            '<td class="api-prov">%s</td>'
            '<td class="api-trig">%s</td>'
            '<td class="api-desc">%s</td>'
            '<td class="api-id"><code>%s</code>%s</td>'
            '<td class="api-st">%s</td>'
            '<td class="api-act"><button type="button" class="api-btn" data-i="%d">View log</button></td>'
            '</tr>' % (i, cell('stage'), cell('name'), cell('provider'), cell('trigger'), cell('desc'),
                       cell('identifier'),
                       '<span class="api-sample">masked</span>' if a.get('masked') else '',
                       chip(a.get('status', '')),
                       i - 1))
        data.append({'stage': a['stage'], 'name': a['name'], 'provider': a.get('provider', ''),
                     'trigger': a.get('trigger', ''), 'identifier': a.get('identifier', ''),
                     'status': a.get('status', ''),
                     'masked': bool(a.get('masked')), 'log': log})

    note = ('<p class="api-note"><b>Customer details in these logs are masked.</b> %d of %d logs are real '
            'responses with the PAN, mobile number and folio numbers replaced – same length, same shape, '
            'two different folios still different – so the structure reads exactly as it does in the live '
            'log while no customer\u2019s details sit in the repository.</p>'
            % (masked, len(API_LOG))) if masked else ''

    gsec = []
    for gi, (title, items) in enumerate(LOG_GUIDE, 1):
        lis = ''.join(
            '<li><span class="gd-step">%s</span><code>%s</code></li>' % (html.escape(lbl), html.escape(line))
            for lbl, line in items)
        gsec.append('<section class="gd-grp"><h3><span>%d</span>%s</h3><ol>%s</ol></section>'
                    % (gi, html.escape(title), lis))
    guide = (
        '<div class="overlay api-ov" id="api-guide" hidden>'
        '<div class="api-modal gd-modal" role="dialog" aria-modal="true" aria-label="Log lines in order">'
        '<header><div><b>Log lines in order</b>'
        '<em>Which line to look for in the server log at each step of the lien journey</em></div>'
        '<button type="button" class="api-x" id="api-guide-x" aria-label="Close">\u00d7</button></header>'
        '<div class="gd-body">' + ''.join(gsec) +
        '<p class="gd-foot">The loan account number and the CAS reference above are from one masked '
        'sample run \u2013 in a live log they are that application\u2019s own.</p>'
        '</div></div></div>')

    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="api-wrap">'
        '<p class="home-kicker">Shriram Credit \u00b7 Loan Against Mutual Funds</p>'
        '<h1>LOS API &amp; event log</h1>'
        '<p class="api-sub">Every API call and event in the LOS journey, in journey order. '
        '<b>View log</b> opens the log with a tree, a formatted and a raw view \u2013 a log line that carries '
        'JSON inside a string is unwrapped so the values can be read.</p>'
        + note +
        '<p class="api-cta"><button type="button" class="api-guidebtn" id="api-guide-btn">Log lines in order \u2192</button><a class="api-guidebtn api-guidebtn-alt" href="string-finder.html">String finder \u2192</a><span>What to search for in the server log at each step, from the CAS fetch to the marked lien.</span></p>'
        '<div class="api-tablewrap"><table class="api-table">'
        '<thead><tr><th>Sl. No</th><th>Page / Stage</th><th>API / Event</th><th>Provider</th>'
        '<th>Trigger Point</th><th>Description</th><th>Log Identifier</th><th>Status</th><th>Log</th></tr></thead>'
        '<tbody>' + ''.join(rows) + '</tbody></table></div>'
        '</main>'
        + guide +
        '<script>window.API_LOG = ' + json.dumps(data) + ';</script>'
        '<script src="assets/apilog.js"></script>'
        '<script>(function(){var g=document.getElementById("api-guide");'
        'var open=function(){g.hidden=false;document.body.style.overflow="hidden";};'
        'var shut=function(){g.hidden=true;document.body.style.overflow="";};'
        'document.getElementById("api-guide-btn").addEventListener("click",open);'
        'document.getElementById("api-guide-x").addEventListener("click",shut);'
        'g.addEventListener("click",function(e){if(e.target===g)shut();});'
        'document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!g.hidden)shut();});'
        '})();</script>'
    )

    page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>LAMF \u2013 LOS API &amp; event log</title>\n'
            '<link rel="stylesheet" href="assets/lamf.css">\n</head>\n'
            '<body class="page-screens page-api">' + body + CONTACT +
            '<script src="assets/review.js"></script>\n'
            '<script src="assets/colresize.js"></script>\n</body>\n</html>\n')
    with open(os.path.join(ROOT, 'los-api.html'), 'w') as f:
        f.write(page)
    print('los-api.html written (%d call%s)' % (len(API_LOG), '' if len(API_LOG) == 1 else 's'))
