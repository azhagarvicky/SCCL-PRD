"""Builds exports/LAMF_LOS_Journey.html – the whole LOS journey as ONE self-contained HTML file (DISC-629).

Made to be sent to someone: a single file, no server, no sign-in, no internet. The stylesheet, the scripts and
every image are inside it, so it opens by double-clicking from a mail attachment or a USB stick.

What it holds        the live LOS journey – the screen list and all the numbered screens, with the journey wired
                     exactly as on the site (CTAs, pop-ups, OTP rules, the prototype mocks).
What it leaves out   the access gate (the recipient cannot sign in), the review Comments panel and its Apps Script,
                     the PRD, BRD, LMS, Calculator and Communications, and the revamped journey – add
                     --revamp to include that too.

Run:  python3 lamf-journey/tools/export_los_html.py [--revamp]
      (run build_pages.py first if the screens or the templates changed)
"""
import base64, json, mimetypes, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                      # lamf-journey/
REPO = os.path.dirname(ROOT)
WITH_REVAMP = '--revamp' in sys.argv


def read(*parts):
    with open(os.path.join(ROOT, *parts), encoding='utf-8') as fh:
        text = fh.read()
    # the font service is not reachable offline; the file falls back to the system stack
    return '\n'.join(l for l in text.split('\n') if 'api.fontshare.com' not in l).replace('</script', '<\\/script')


def images():
    """Every image the journey can show, as data: URIs keyed by their path under assets/img/.
    The BRD folder is skipped – 3.5 MB of document scans that this journey never opens."""
    out, base = {}, os.path.join(ROOT, 'assets', 'img')
    for dp, dn, fn in os.walk(base):
        rel_dir = os.path.relpath(dp, base)
        if rel_dir.split(os.sep)[0] == 'brd':
            continue
        for f in sorted(fn):
            p = os.path.join(dp, f)
            mt = mimetypes.guess_type(p)[0] or 'image/png'
            key = f if rel_dir == '.' else rel_dir.replace(os.sep, '/') + '/' + f
            with open(p, 'rb') as fh:
                out[key] = 'data:%s;base64,%s' % (mt, base64.b64encode(fh.read()).decode())
    return out


IMG = images()
CSS = read('assets', 'lamf.css')
# stylesheet background images become data: URIs too
CSS = re.sub(r'url\((["\']?)assets/img/([^"\')]+)\1\)',
             lambda m: 'url(%s)' % IMG.get(m.group(2), 'assets/img/' + m.group(2)), CSS)

SCRIPTS = ['assets/lamf.js', 'assets/screens.js', 'assets/colresize.js']
if WITH_REVAMP:
    SCRIPTS[1:1] = ['assets/revamp.js', 'assets/revamp-bot.js']

HTML = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Shriram Credit – LAMF LOS Customer Online Journey</title>
<style>__CSS__</style>
</head>
<body>
<script>
  window.LAMF_SPA = true;                       // one file, one page: the screens are routed on the hash
  window.LAMF_IMG = __IMG__;
  /* Every image is inside this file. The templates still write src="assets/img/…", so each <img> is
     swapped for its data: URI as it is added to the page – that covers the screens, the pop-ups and
     anything rendered later. */
  (function () {
    function fix(root) {
      if (!root || !root.querySelectorAll) return;
      var all = root.tagName === 'IMG' ? [root] : [];
      Array.prototype.push.apply(all, root.querySelectorAll('img[src]'));
      all.forEach(function (im) {
        var m = /(?:^|\\/)assets\\/img\\/(.+)$/.exec(im.getAttribute('src') || '');
        if (m && window.LAMF_IMG[m[1]]) im.setAttribute('src', window.LAMF_IMG[m[1]]);
      });
    }
    new MutationObserver(function (recs) {
      recs.forEach(function (r) { Array.prototype.forEach.call(r.addedNodes, function (n) { if (n.nodeType === 1) fix(n); }); });
    }).observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { fix(document); });
  })();
</script>
__SCRIPTS__
<script>
  /* The screen list is the front page; every CTA inside a screen moves the hash on, exactly as on the site. */
  function route() {
    var name = decodeURIComponent(location.hash.replace(/^#/, ''));
    var fn = window.SCREEN_RENDER[name];
    if (fn) { fn(); return; }
    LAMF.render(window.SCREENS_HTML, { bodyClass: 'page-screens' });
  }
  window.addEventListener('hashchange', route);
  route();
</script>
</body>
</html>
"""
html = (HTML.replace('__CSS__', CSS)
            .replace('__IMG__', json.dumps(IMG))
            .replace('__SCRIPTS__', '\n'.join('<script>%s</script>' % read(*s.split('/')) for s in SCRIPTS)))

out = os.path.join(REPO, 'exports', 'LAMF_LOS_Journey.html')
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)
print('%s  –  %.1f MB, %d images inlined%s'
      % (out, os.path.getsize(out) / 1e6, len(IMG), ', revamp included' if WITH_REVAMP else ''))
