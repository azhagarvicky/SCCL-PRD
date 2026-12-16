"""SQL queries page (DISC-644). Source file – generates sql.html.

The queries the team runs against the LMS / DWH, kept so one can be opened and copied
rather than hunted for in a chat. Each query is its own .sql file under tools/sql/ and
is shown with a Copy and a Download button.

ADDING A QUERY – put the .sql file in tools/sql/ , append to QUERIES, then rebuild:
    python3 lamf-journey/tools/build_pages.py

    dict(
      key   = 'daily-mis',                   # the id used in the page
      name  = 'LAMF Daily MIS',              # the heading
      db    = 'MySQL 8+ / Nexus',            # which engine it is written for
      when  = 'Every morning',               # when it is run
      desc  = 'What it returns, in one or two lines.',
      file  = 'lamf_daily_mis.sql',          # tools/sql/<file>, the query exactly as it is run
    )

The query is written out exactly as the file holds it – no reformatting, no renaming –
because it is copied straight into the SQL client. NEVER put a password, a host name, a
connection string or a customer's details in a query file (DISC-544).
"""

QUERIES = [
    dict(
        key='daily-mis',
        name='LAMF Daily MIS',
        db='MySQL 8+ / Nexus',
        when='Run every morning',
        desc='The whole daily MIS in one query: lodgement and sanction, disbursement and '
             'withdrawals (first vs subsequent), charges and deductions, average ticket size, '
             'collections (manual repayment and auto interest), the current portfolio position '
             'and portfolio LTV – 44 metrics, each across Today, FTD, MTD, FYTD, Till Date '
             'and Current Position. It reports three ways: OVERALL BUSINESS (everything), ACTUAL '
             'CUSTOMER BUSINESS (Internal Test and unresolved mappings taken out), and then LSP '
             'by LSP. The five internal test LANs, and any loan with a blank or NULL client name, '
             'fall under Internal Test.',
        file='lamf_daily_mis.sql',
    ),
]


def build(ROOT, LOGO, CONTACT, html, json, os):
    """Writes sql.html. Called from build_pages.py, which passes the helpers it already has."""
    here = os.path.dirname(os.path.abspath(__file__))
    cards, data = [], []
    for i, q in enumerate(QUERIES):
        with open(os.path.join(here, 'sql', q['file'])) as fh:
            sql = fh.read().rstrip('\n')
        lines = sql.count('\n') + 1
        cards.append(
            '<section class="sq-card" id="%s">'
            '<header class="sq-head">'
            '<div><h2>%s</h2><p class="sq-meta">%s &nbsp;·&nbsp; %s &nbsp;·&nbsp; '
            '%s lines</p></div>'
            '<div class="sq-acts">'
            '<button type="button" class="sq-copy" data-i="%d">Copy query</button>'
            '<button type="button" class="sq-dl" data-i="%d">Download .sql</button>'
            '</div></header>'
            '<p class="sq-desc">%s</p>'
            '<pre class="sq-code"><code>%s</code></pre>'
            '</section>'
            % (html.escape(q['key']), html.escape(q['name']), html.escape(q.get('db', '')),
               html.escape(q.get('when', '')), '{:,}'.format(lines), i, i,
               html.escape(q.get('desc', '')), html.escape(sql)))
        data.append({'name': q['name'], 'file': q['file'], 'sql': sql})

    body = (
        '<header class="home-top">' + LOGO.format(home='index.html') + '</header>'
        '<main class="sq-wrap">'
        '<p class="home-kicker">Shriram Credit · Loan Against Mutual Funds</p>'
        '<h1>SQL query</h1>'
        '<p class="sq-sub">The queries the team runs against the LMS / DWH, kept here so they can be '
        'copied straight into the SQL client. <b>Copy query</b> puts the whole query on the clipboard; '
        '<b>Download .sql</b> saves it as a file.</p>'
        + ''.join(cards) +
        '</main>'
        '<script>window.SQL_QUERIES = ' + json.dumps(data) + ';</script>'
        '<script>(function(){'
        'var Q=window.SQL_QUERIES||[];'
        'var flash=function(b,t){var o=b.textContent;b.textContent=t;b.classList.add("ok");'
        'setTimeout(function(){b.textContent=o;b.classList.remove("ok");},1600);};'
        'document.querySelectorAll(".sq-copy").forEach(function(b){'
        'b.addEventListener("click",function(){var q=Q[+b.dataset.i];if(!q)return;'
        'var done=function(){flash(b,"Copied \\u2713");};'
        'if(navigator.clipboard&&navigator.clipboard.writeText){'
        'navigator.clipboard.writeText(q.sql).then(done,function(){fallback(q.sql,done);});'
        '}else{fallback(q.sql,done);}});});'
        'function fallback(text,done){var t=document.createElement("textarea");t.value=text;'
        't.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();'
        'try{document.execCommand("copy");done();}catch(e){}t.remove();}'
        'document.querySelectorAll(".sq-dl").forEach(function(b){'
        'b.addEventListener("click",function(){var q=Q[+b.dataset.i];if(!q)return;'
        'var u=URL.createObjectURL(new Blob([q.sql],{type:"text/plain;charset=utf-8"}));'
        'var a=document.createElement("a");a.href=u;a.download=q.file;document.body.appendChild(a);'
        'a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},2000);'
        'flash(b,"Saved \\u2713");});});'
        '})();</script>'
    )

    page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>LAMF – SQL query</title>\n'
            '<link rel="stylesheet" href="assets/lamf.css">\n</head>\n'
            '<body class="page-screens page-sql">' + body + CONTACT +
            '<script src="assets/review.js"></script>\n</body>\n</html>\n')
    with open(os.path.join(ROOT, 'sql.html'), 'w') as f:
        f.write(page)
    print('sql.html written (%d quer%s)' % (len(QUERIES), 'y' if len(QUERIES) == 1 else 'ies'))
