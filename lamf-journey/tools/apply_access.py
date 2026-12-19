"""DISC-528: adds the module-wise access check (assets/access.js) to every module page of the site.
Run at the end of build_pages.py and build_prd.py (it can also be run on its own). Idempotent – an existing tag is replaced.
Module of each page:
  prd      SCCL_LAMF_LOS_PRD.html, LMS_PRD.html
  brd      brd.html, brd-*.html
  journey  the numbered LOS screen pages, screens.html, charges-payment*.html, charges-receipt*.html
  comms    communications.html, internal-communications.html, internal/*.html, new-mails.html, new-mails/*.html, mails/*.html
  calc     calculator.html
  lms      lms-screens.html, lms.html, lms-app/*.html
  home     index.html – any signed-in user (DISC-588; open on production: release_prod.py puts 'home' in LAMF_OPEN)
  (open)   access.html, cloud.html (checks each part itself), admin.html
"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# DISC-582: modules published without the access check (LAMF_OPEN, set only by tools/release_prod.py for production)
OPEN = set(x.strip() for x in os.environ.get('LAMF_OPEN', '').split(',') if x.strip())
VER = 4
TAG = re.compile(r'<script src="(?:\.\./)?assets/access\.js[^"]*" data-m="[a-z]+"></script>\n?')


def module_of(rel):
    name = os.path.basename(rel)
    d = os.path.dirname(rel)
    if d == 'learning':   # DISC-603: learning videos – any signed-in user, as the home page
        return 'home'
    if d in ('internal', 'new-mails', 'mails'):
        return 'comms'
    if d == 'lms-app':
        return 'lms'
    if d:
        return None
    if name in ('index.html', 'learning.html', 'json-viewer.html', 'los-api.html'):   # DISC-588 / 603 / 633 / 636: a sign-in is needed, any module
        return 'home'
    if name in ('SCCL_LAMF_LOS_PRD.html', 'LMS_PRD.html') or name.startswith('flowchart'):   # DISC-556 / 558 flowcharts under the PRD access
        return 'prd'
    if name == 'brd.html' or name.startswith('brd-'):
        return 'brd'
    if name == 'knowledge.html':   # DISC-674: the team knowledge base rides on the PRD access until it gets its own column
        return 'prd'
    if name in ('communications.html', 'internal-communications.html', 'new-mails.html'):
        return 'comms'
    if name == 'calculator.html':
        return 'calc'
    if name in ('axis-portal.html', 'axis-dashboard.html', 'axis-authorization.html'):   # DISC-593: Axis portal reference mock – under the LOS journey access
        return 'journey'
    if name in ('lms-screens.html', 'lms.html'):
        return 'lms'
    if name == 'screens.html' or name.startswith('charges-payment') or name.startswith('charges-receipt') or re.match(r'^\d+(\.\d+)*\) ', name) \
            or re.match(r'^R\d+\) Revamp', name):   # DISC-627: the revamped journey is part of the LOS module
        return 'journey'
    return None


def apply():
    n = 0
    for dp, dn, fn in os.walk(ROOT):
        rel_dir = os.path.relpath(dp, ROOT)
        if rel_dir.startswith(('tools', 'assets', 'exports', '.')) and rel_dir != '.':
            continue
        for f in fn:
            if not f.endswith('.html'):
                continue
            rel = f if rel_dir == '.' else os.path.join(rel_dir, f)
            m = module_of(rel)
            if m in OPEN:
                m = None
            p = os.path.join(dp, f)
            s = open(p, encoding='utf-8').read()
            t = TAG.sub('', s)
            if m:
                pre = '../' if os.path.dirname(rel) else ''
                tag = '<script src="%sassets/access.js?v=%d" data-m="%s"></script>\n' % (pre, VER, m)
                t = re.sub(r'(<head[^>]*>\n?)', lambda x: x.group(1) + tag, t, count=1)
            if t != s:
                open(p, 'w', encoding='utf-8').write(t)
                n += 1
    print('access check: %d page(s) updated' % n)
    bust()


def bust():
    """DISC-551: cache-busting – links to the shared assets get ?v=<content hash>, so a browser always loads the latest
    lamf.js / lamf.css … after a push (an old cached lamf.js kept showing the old Mock Customer Check pop-up)."""
    import hashlib
    names = ['lamf.js', 'revamp.js', 'revamp-bot.js', 'apilog.js', 'lamf.css', 'flow.js', 'flow.css', 'prd.css', 'review.js', 'colresize.js', 'calc.js', 'screens.js', 'prd-body.js']
    ver = {}
    for nm in names:
        p = os.path.join(ROOT, 'assets', nm)
        if os.path.exists(p):
            ver[nm] = hashlib.md5(open(p, 'rb').read()).hexdigest()[:8]
    pat = re.compile(r'(assets/(' + '|'.join(re.escape(x) for x in ver) + r'))(\?v=[0-9a-zA-Z]+)?(?=["\'])')
    k = 0
    for dp, dn, fn in os.walk(ROOT):
        rel = os.path.relpath(dp, ROOT)
        if rel.startswith(('tools', 'assets', 'exports', 'lms-app', '.')) and rel != '.':
            continue
        for f in fn:
            if f.endswith('.html'):
                p = os.path.join(dp, f); s = open(p, encoding='utf-8').read()
                t = pat.sub(lambda m: m.group(1) + '?v=' + ver[m.group(2)], s)
                if t != s:
                    open(p, 'w', encoding='utf-8').write(t); k += 1
    print('cache-busting: %d page(s) updated' % k)


if __name__ == '__main__':
    apply()
