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
    dict(
        stage='MF Pledge',
        name='Validate Lien \u2013 decrypted response',
        provider='MF Central',
        trigger='MF Central answers the validate request (payload decrypted by LOS)',
        desc='The encrypted validate reply after LOS decrypts it. Carries the validateId / reqId for the '
             'pledge, and splits the schemes into success, pending and errors with the RTA (CAMS / KFIN) '
             'that will mark each one.',
        identifier='Decrypted response:',
        status='Success',
        log_file='mf-central-validate-lien-decrypted.log',
        masked=True,
    ),
    dict(
        stage='MF Pledge',
        name='Validate Lien response',
        provider='MF Central',
        trigger='LOS logs the validated pledge before submitting it',
        desc='The same payload written again under the service identifier, which is the line to grep for '
             'when tracing one pledge. This is what LOS uses to build the submit request.',
        identifier='Validate Lien response:',
        status='Success',
        log_file='mf-central-validate-lien-response.log',
        masked=True,
    ),
    dict(
        stage='MF Pledge',
        name='Submit Lien \u2013 request',
        provider='MF Central',
        trigger='Validation passes \u2013 LOS submits the lien to the RTAs',
        desc='The actual lien marking request. Now each AMC block carries its RTA and lien reference number '
             '(CAMS and KFIN get separate references), so the RTAs can mark the units against the folio.',
        identifier='JSON Request:',
        status='Request sent',
        log_file='mf-central-submit-lien-request.log',
        masked=True,
    ),
    dict(
        stage='MF Pledge',
        name='Lien Status \u2013 decrypted response (pending)',
        provider='MF Central',
        trigger='First status poll, about 20 seconds after the submit',
        desc='The decrypted status reply while the RTAs are still working: the request reads PENDING. HDFC '
             'has already marked its four schemes under success; the remaining fifteen schemes sit under '
             'pending with their reqId per RTA.',
        identifier='Decrypted response:',
        status='Pending',
        log_file='mf-central-lien-status-pending-decrypted.log',
        masked=True,
    ),
    dict(
        stage='MF Pledge',
        name='Lien Status (pending)',
        provider='MF Central',
        trigger='LOS logs the status reply under the service identifier',
        desc='The same pending payload under the Lien status response identifier \u2013 the line the journey '
             'polls on. While status is PENDING the LOS keeps the application waiting and polls again.',
        identifier='Lien status response:',
        status='Pending',
        log_file='mf-central-lien-status-pending.log',
        masked=True,
    ),
    dict(
        stage='MF Pledge',
        name='Lien marking status (LOS)',
        provider='LOS \u2013 LoanCollateralService',
        trigger='LOS records the status against the loan account and the pledge transaction',
        desc='The LOS side of the same poll: the status it stored for loan SCCLMF\u2026 and the pledge '
             'transaction id. errors is null here, so nothing was rejected \u2013 the schemes are only waiting '
             'on their RTAs.',
        identifier='[LoanCollateralService] Lien marking status for loan',
        status='Pending',
        log_file='los-lien-marking-status.log',
        masked=True,
    ),
    dict(
        stage='MF Pledge',
        name='Lien Status (completed)',
        provider='MF Central',
        trigger='Final status poll \u2013 the RTAs have answered',
        desc='Fetches scheme-wise lien marking results from the RTAs. One request covers every AMC in '
             'the pledge; each AMC comes back under success or under errors, with a row per scheme and '
             'folio, so a pledge can be part marked and part rejected.',
        identifier='Lien status response:',
        status='Completed',
        log_file='mf-central-lien-status-completed.log',
        masked=True,
    ),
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

    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="api-wrap">'
        '<p class="home-kicker">Shriram Credit \u00b7 Loan Against Mutual Funds</p>'
        '<h1>LOS API &amp; event log</h1>'
        '<p class="api-sub">Every API call and event in the LOS journey, in journey order. '
        '<b>View log</b> opens the log with a tree, a formatted and a raw view \u2013 a log line that carries '
        'JSON inside a string is unwrapped so the values can be read.</p>'
        + note +
        '<div class="api-tablewrap"><table class="api-table">'
        '<thead><tr><th>Sl. No</th><th>Page / Stage</th><th>API / Event</th><th>Provider</th>'
        '<th>Trigger Point</th><th>Description</th><th>Log Identifier</th><th>Status</th><th>Log</th></tr></thead>'
        '<tbody>' + ''.join(rows) + '</tbody></table></div>'
        '</main>'
        '<script>window.API_LOG = ' + json.dumps(data) + ';</script>'
        '<script src="assets/apilog.js"></script>'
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
