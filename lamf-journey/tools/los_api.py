"""LOS API log (DISC-636). Source file – generates los-api.html.

One row per API call the LOS journey makes, in journey order: which page / stage it belongs to, what the
call is for, and the log itself. "View log" opens the log in a reader with a tree, a formatted and a raw
view – a raw log line is unreadable, and these calls carry JSON inside JSON, which the reader unwraps.

ADDING A CALL – append to API_LOG, keep it in journey order, then rebuild:
    python3 lamf-journey/tools/build_pages.py

    dict(
      stage  = '02) Enter MF linked Mobile Number',   # the screen it belongs to, as the journey names it
      name   = 'Send OTP',                            # what the call does, a few words
      desc   = 'Sent when the customer taps Continue…',
      method = 'POST',                                # optional
      url    = '/api/v1/auth/otp/send',               # optional
      log    = { … }                                  # the log itself: a dict, a list, or a raw string
    )

`log` is normally the request and the response together – use whatever shape the real log has:
    log = {'request': {...}, 'response': {...}}
A log that is one long escaped line can be pasted as a plain Python string; the reader parses it.

NEVER put a real customer's name, PAN, Aadhaar, mobile number, email or account number in here – use the
journey's sample customer, as everywhere else in the prototype (DISC-544).
"""

# Each entry: see the docstring above. Everything but `stage`, `name`, `desc` and `log` is optional.
API_LOG = [
    dict(
        stage='02) Enter MF linked Mobile Number',
        name='Send OTP',
        desc='Sent when the customer taps Continue on the mobile number screen. The LOS asks the SMS '
             'provider for a 6 digit OTP on the number registered against the mutual funds.',
        method='POST',
        url='/api/v1/auth/otp/send',
        sample=True,
        log={
            'request': {
                'mobile': '9XXXXX1623',
                'purpose': 'LOGIN',
                'channel': 'SMS',
                'template_id': 'SGRCDT-T',
            },
            'response': {
                'responseCode': 200,
                'headers': {'cache-control': ['no-cache, no-store, max-age=0']},
                'body': '{"reference_id":"OTP-2026-0001","expires_in":600,"attempts_allowed":3,"status":"SENT"}',
            },
        },
    ),
    dict(
        stage='04) Enter PAN Details',
        name='PAN verification',
        desc='Sent when the customer taps Continue on the PAN screen. The PAN, the name and the date of '
             'birth are checked against the income tax records before the portfolio is fetched.',
        method='POST',
        url='/api/v1/kyc/pan/verify',
        sample=True,
        log={
            'request': {'pan': 'CBOPA8195B', 'name': 'AZHAGARSAMY', 'dob': '16/08/1990'},
            'response': {
                'responseCode': 200,
                'body': '{"status":"VERIFIED","name_match":true,"dob_match":true,'
                        '"pan_status":"ACTIVE","verified_at":"2026-12-14T09:12:41Z"}',
            },
        },
    ),
]


def build(ROOT, LOGO, CONTACT, html, json, os):
    """Writes los-api.html. Called from build_pages.py, which passes the helpers it already has."""
    rows = []
    for i, a in enumerate(API_LOG, 1):
        api = ''
        if a.get('method') or a.get('url'):
            api = ('<span class="api-m">%s</span>' % html.escape(a.get('method', ''))
                   + '<code>%s</code>' % html.escape(a.get('url', '')))
        rows.append(
            '<tr>'
            '<td class="api-n">%d</td>'
            '<td class="api-stage">%s%s</td>'
            '<td class="api-call"><b>%s</b>%s</td>'
            '<td class="api-desc">%s</td>'
            '<td class="api-act"><button type="button" class="api-btn" data-i="%d">View log</button></td>'
            '</tr>' % (
                i,
                html.escape(a['stage']),
                '<span class="api-sample">sample</span>' if a.get('sample') else '',
                html.escape(a['name']),
                ('<span class="api-api">%s</span>' % api) if api else '',
                html.escape(a['desc']),
                i - 1,
            ))

    data = [{'stage': a['stage'], 'name': a['name'], 'method': a.get('method', ''),
             'url': a.get('url', ''), 'log': a['log']} for a in API_LOG]

    n_sample = sum(1 for a in API_LOG if a.get('sample'))
    note = ('<p class="api-note"><b>%d of %d rows are sample data</b>, kept only to show the shape of the '
            'table – they are replaced as the real logs come in.</p>' % (n_sample, len(API_LOG))) if n_sample else ''

    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="api-wrap">'
        '<p class="home-kicker">Shriram Credit · Loan Against Mutual Funds</p>'
        '<h1>LOS API log</h1>'
        '<p class="api-sub">Every call the LOS journey makes, in journey order. '
        '<b>View log</b> opens the log with a tree, a formatted and a raw view – a log line that carries '
        'JSON inside a string is unwrapped so the values can be read.</p>'
        + note +
        '<div class="api-tablewrap"><table class="api-table">'
        '<thead><tr><th>Sl. No</th><th>Page / Stage</th><th>API</th><th>Description</th><th>Log</th></tr></thead>'
        '<tbody>' + ''.join(rows) + '</tbody></table></div>'
        '</main>'
        '<script>window.API_LOG = ' + json.dumps(data) + ';</script>'
        '<script src="assets/apilog.js"></script>'
    )

    page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>LAMF – LOS API log</title>\n'
            '<link rel="stylesheet" href="assets/lamf.css">\n</head>\n'
            '<body class="page-screens page-api">' + body + CONTACT +
            '<script src="assets/review.js"></script>\n'
            '<script src="assets/colresize.js"></script>\n</body>\n</html>\n')
    with open(os.path.join(ROOT, 'los-api.html'), 'w') as f:
        f.write(page)
    print('los-api.html written (%d call%s)' % (len(API_LOG), '' if len(API_LOG) == 1 else 's'))
