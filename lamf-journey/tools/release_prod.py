#!/usr/bin/env python3
"""Production release by module (DISC-576). Source file.

The owner decides which modules go live. Production gets the current `dev` content for the released modules only;
the held-back modules are left out of production (their pages are removed and their home CTAs hidden).

Released now  : LOS journey, PRD (LOS PRD), Customer communications
Held back now : BRD, Calculator, Flowchart, LMS (LMS prototype, LMS screens, LMS PRD), Internal communications

Usage (from the repository root, on a clean checkout of the dev commit to release):
    python3 lamf-journey/tools/release_prod.py <dev-commit> <output-dir>
It copies <dev-commit> into <output-dir> (a git worktree), rebuilds with LAMF_HIDE, removes the held-back files and checks
that no released page links to a removed one. Committing the result onto `main` is done by the caller (see the log, DISC-576).
"""
import os, re, shutil, subprocess, sys

HIDE = ["brd", "calc", "flowchart", "lms", "internal", "axis", "learn", "revamp", "json", "api", "sql", "kb"]   # add "contact" to drop the “Created by …” line from the home page (DISC-586, revoked by DISC-587)
# DISC-582: production is open – no mail ID / secret code check on any page except the PRD
OPEN = ["home", "journey"]   # DISC-618: the LOS journey is open to everyone on production – no mail ID / secret code (the PRD and
# Customer communications stay locked). DISC-588: the home page stays open on production (it is locked on dev only).
# DISC-583: production locked again – mail ID + secret code on every module page, as on dev (was open except the PRD, DISC-582)
# files / folders (relative to lamf-journey/) that belong to a held-back module
REMOVE = {
    "brd": ["brd.html", "brd-*.html", "assets/img/brd"],
    "calc": ["calculator.html", "assets/calc.js"],
    "flowchart": ["flowchart.html", "flowchart-*.html", "assets/flow.js", "assets/flow.css"],
    "internal": ["internal-communications.html", "internal"],   # DISC-577: production shows customer communications only
    "axis": ["axis-portal.html", "axis-dashboard.html", "axis-authorization.html"],
    "learn": ["learning.html", "learning"],
    "json": ["json-viewer.html"],
    "sql": ["sql.html"],   # DISC-644: an internal query, dev only
    "kb": ["knowledge.html", "assets/kb.js"],   # DISC-674: the team knowledge base – dev only until the owner releases it
    "api": ["los-api.html", "string-finder.html", "assets/apilog.js"],   # DISC-636: internal API documentation   # DISC-633: an internal tool, not part of the customer journey
    "revamp": ["R*.html", "assets/revamp.js", "assets/revamp-bot.js"],   # DISC-627: the revamped journey is a proposal – dev only until the owner releases it   # DISC-603: learning module held back until the videos are recorded   # DISC-593: Axis portal reference mock held back on production
    "lms": ["lms.html", "lms-screens.html", "lms-access.html", "lms-app", "LMS_PRD.html", "prd-assets/lms", "assets/lms-lock.js"],
}


def run(cmd, cwd, env=None):
    subprocess.run(cmd, cwd=cwd, env=env, check=True, stdout=subprocess.DEVNULL)


def main():
    commit, out = sys.argv[1], os.path.abspath(sys.argv[2])
    run(["git", "worktree", "add", "--detach", out, commit], cwd=".")
    lj = os.path.join(out, "lamf-journey")
    env = dict(os.environ, LAMF_HIDE=",".join(HIDE), LAMF_OPEN=",".join(OPEN))
    run([sys.executable, "tools/build_pages.py"], cwd=lj, env=env)
    run([sys.executable, "tools/build_prd.py"], cwd=lj, env=env)
    import glob
    removed = []
    for mod in HIDE:
        for pat in REMOVE.get(mod, []):
            for p in glob.glob(os.path.join(lj, pat)):
                removed.append(os.path.relpath(p, lj))
                shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    # dangling links: any released page that still links to a removed file
    bad = []
    names = [r + "/" if os.path.isdir(os.path.join(lj, r)) or "." not in os.path.basename(r) else r for r in removed]
    for root, _, files in os.walk(lj):
        for f in files:
            if not f.endswith((".html", ".js")):
                continue
            t = open(os.path.join(root, f), encoding="utf-8", errors="ignore").read()
            for r in set(names):
                if re.search(r'(href|src)=["\'](\.\./|\./)?' + re.escape(r), t):
                    bad.append(os.path.relpath(os.path.join(root, f), lj) + " → " + r)
    print("removed:", len(removed), "paths")
    print("links to removed modules:", bad or "none")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
