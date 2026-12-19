/* LAMF knowledge base – the assistant (DISC-674). Source file.
   Page: knowledge.html, content: tools/knowledge.py (window.KB).

   It is NOT a language model. Every answer is written and reviewed in knowledge.py, so the assistant can
   never invent a figure on a customer call. What it does is find the right written answer from however the
   question was typed:

     1. NORMALISE   – lower case, punctuation out, Indian money words folded ("1.5 lakh", "2cr" → digits),
                      plurals and -ing / -ed endings trimmed, stop words dropped.
     2. SYNONYMS    – the short forms and the words people actually use: roi → interest rate, pf → processing
                      fee, max / maxium → maximum, depledge → de-pledge lien removal, cibil → credit score…
     3. SPELLING    – a word that is not known is matched by edit distance (1 for a short word, 2 for a long
                      one) and by prefix, so "proccessing", "widrawl", "elegibility" still land.
     4. SCORE       – every query word scores against the question, the written alternatives and the answer
                      text, each with its own weight; the whole phrase appearing in a question is a bonus.
     5. ANSWER      – a clear winner is answered outright; a close field offers "did you mean"; nothing near
                      the mark says so plainly and offers the categories, rather than answering at random.

   Classes and ids use the kb- prefix (DISC-626: a new global class must carry a prefix nothing else uses). */
(function () {
  const KB = window.KB || [];
  const box = document.getElementById('kb-q');
  if (!KB.length || !box) return;
  const out = document.getElementById('kb-out'), sugg = document.getElementById('kb-sugg');

  /* ---------- words ---------- */
  const STOP = new Set(('a an the is are was were be been being do does did what which who whom whose how when where why ' +
    'can could shall should will would may might must of for to from in on at by with about into over after before and or ' +
    'if then than that this these those it its you your i me my we our us they them he she his her as there here any some ' +
    'please tell say know need want get give me sir madam customer').split(' '));

  const SYN = {
    // short forms and the words people really type
    roi: 'interest rate', ir: 'interest rate', int: 'interest', rate: 'rate interest',
    pf: 'processing fee', fees: 'fee charge', charges: 'charge', charge: 'charge fee', cost: 'charge fee',
    mf: 'mutual fund', mfs: 'mutual fund', fund: 'fund scheme', funds: 'fund scheme', scheme: 'fund scheme',
    amt: 'amount', amnt: 'amount', rs: 'amount rupees', inr: 'amount rupees',
    max: 'maximum', maxm: 'maximum', maxium: 'maximum', maximun: 'maximum', min: 'minimum', minimun: 'minimum',
    ltv: 'ltv loan to value percentage', lan: 'lan loan account number', emi: 'emi repayment instalment',
    kyc: 'kyc verification', otp: 'otp one time password', pan: 'pan', aadhar: 'aadhaar', adhaar: 'aadhaar',
    cibil: 'credit score bureau', bureau: 'credit score', score: 'credit score',
    depledge: 'de-pledge lien removal', 'de pledge': 'de-pledge lien removal', unpledge: 'de-pledge lien removal',
    lien: 'lien pledge', pledging: 'pledge', pledged: 'pledge',
    tat: 'time turnaround', duration: 'tenure period', period: 'tenure period', months: 'tenure months',
    foreclose: 'foreclosure close', preclosure: 'foreclosure prepayment', prepay: 'prepayment',
    withdraw: 'withdrawal disbursement', withdrawl: 'withdrawal disbursement', widrawl: 'withdrawal disbursement',
    drawdown: 'withdrawal disbursement', disbursal: 'disbursement', disburse: 'disbursement',
    repay: 'repayment', paying: 'payment', pay: 'payment', paid: 'payment',
    eligble: 'eligible', elegible: 'eligible', eligibility: 'eligible', elgibility: 'eligible',
    calculat: 'calculation', calculated: 'calculation', calculate: 'calculation', working: 'calculation',
    procedure: 'process steps', flow: 'process steps journey', step: 'steps process',
    doc: 'document', docs: 'document', papers: 'document paperwork',
    cancel: 'reject rejection', cancelled: 'reject rejection', reject: 'rejection', waiver: 'waive off waiver',
    waiveoff: 'waive off waiver', 'waive-off': 'waive off waiver',
    gst: 'gst tax', tax: 'gst tax', stamp: 'stamp duty',
    age: 'age years old', old: 'age years', year: 'years tenure',
    limit: 'limit credit limit', cl: 'credit limit', amount: 'amount limit',
    mobile: 'mobile number phone', phone: 'mobile number', number: 'number',
    bank: 'bank account', account: 'account', upi: 'upi bank account', nach: 'mandate e-mandate',
    mandate: 'mandate e-mandate nach', esign: 'e-sign sign agreement', sign: 'sign agreement',
    status: 'status', draft: 'draft status', active: 'active status', closed: 'closed status',
    product: 'product', products: 'product', company: 'sccl shriram', sccl: 'sccl shriram',
  };

  const MONEY = (s) => s
    .replace(/(\d+(?:\.\d+)?)\s*(?:crore|crores|cr)\b/g, (_, n) => String(Math.round(parseFloat(n) * 1e7)))
    .replace(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|l)\b/g, (_, n) => String(Math.round(parseFloat(n) * 1e5)))
    .replace(/(\d+(?:\.\d+)?)\s*(?:thousand|k)\b/g, (_, n) => String(Math.round(parseFloat(n) * 1e3)));

  const stem = (w) => {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /(ses|xes|ches|shes)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    return w;
  };

  const norm = (s) => MONEY(String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9%₹.\s-]/g, ' '))
    .replace(/\s+/g, ' ').trim();

  // groups(s) → one entry per word the person actually typed, each holding that word and its synonyms,
  // so a synonym can help the score but cannot make it look as if more of the question was understood
  function groups(s) {
    const raw = norm(s).split(' ').filter(Boolean);
    const g = [];
    raw.forEach((w) => {
      const syn = SYN[w];
      const toks = [];
      (syn ? (w + ' ' + syn).split(' ') : [w]).forEach((x) => {
        const t = stem(x.replace(/^-|-$/g, ''));
        if (t && t.length > 1 && !STOP.has(t) && !STOP.has(x) && toks.indexOf(t) < 0) toks.push(t);
      });
      if (toks.length) g.push(toks);
    });
    return g;
  }
  function words(s, expand) {
    if (expand) return [].concat.apply([], groups(s));
    const o = [];
    norm(s).split(' ').filter(Boolean).forEach((w) => {
      const t = stem(w.replace(/^-|-$/g, ''));
      if (t && t.length > 1 && !STOP.has(t) && !STOP.has(w)) o.push(t);
    });
    return o;
  }

  /* ---------- spelling distance (bounded, so a long word is still cheap) ---------- */
  function near(a, b, max) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let best = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  // how well one typed word matches one known word: 1 exact, then prefix, then a spelling slip
  function wordScore(q, t) {
    if (q === t) return 1;
    if (q.length >= 4 && (t.startsWith(q) || q.startsWith(t))) return 0.85;
    const max = q.length <= 4 ? 0 : q.length <= 7 ? 1 : 2;
    if (!max) return 0;
    const d = near(q, t, max);
    if (d > max) return 0;
    return d === 1 ? 0.75 : 0.55;
  }

  /* ---------- the index ---------- */
  const IDX = KB.map((e) => ({
    e,
    q: words(e.q, true),
    alt: words((e.alt || []).join(' '), true),
    cat: words(e.cat, true),
    body: words(e.text, false),
    qn: norm(e.q),
    altn: (e.alt || []).map(norm),
  }));

  const bestIn = (w, list) => {
    let b = 0;
    for (let i = 0; i < list.length && b < 1; i++) { const s = wordScore(w, list[i]); if (s > b) b = s; }
    return b;
  };

  function search(query) {
    const gs = groups(query);
    if (!gs.length) return [];
    const nq = norm(query);
    const scored = IDX.map((x) => {
      let s = 0, hit = 0;
      gs.forEach((toks) => {                               // one typed word (with its synonyms) at a time
        let b1 = 0, b2 = 0, strong = 0;
        toks.forEach((w) => {
          const inQ = bestIn(w, x.q), inA = bestIn(w, x.alt);
          // an exact hit on a written alternative is the strongest signal there is: those are the
          // words we know people use for that one answer ("depledge", "cibil", "pf slab")
          const v = 3.0 * inQ + 3.0 * inA + (inA === 1 ? 1.6 : 0) + 0.8 * bestIn(w, x.cat) + 0.7 * bestIn(w, x.body);
          if (v > b1) { b2 = b1; b1 = v; } else if (v > b2) { b2 = v;
          }
          strong = Math.max(strong, inQ, inA);
        });
        s += b1 + 0.4 * b2;                                // the word itself, and some credit for its synonyms
        if (strong > 0.5) hit += 1;                        // that typed word was understood
      });
      s = s / gs.length;                                   // keep long and short questions comparable
      if (nq.length > 6) {
        if (x.qn.indexOf(nq) >= 0) s += 2.2;               // the whole phrase is in the question
        if (x.altn.some((a) => a.indexOf(nq) >= 0 || nq.indexOf(a) >= 0)) s += 1.8;
      }
      s += 0.6 * (hit / gs.length);                        // how much of the question was understood
      return { x, s, hit, asked: gs.length };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
    return scored;
  }

  /* ---------- the panel ---------- */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const srcHtml = (e) => (e.src || []).map((s) => `<a class="kb-src" href="${s.h}">${esc(s.l)} ↗</a>`).join('');

  function answerCard(e, note) {
    return `<article class="kb-card">
      ${note ? `<p class="kb-note">${note}</p>` : ''}
      <header><span class="kb-cat">${esc(e.cat)}</span>
        ${e.tbc ? '<span class="kb-tbc">to be confirmed</span>' : ''}
        <h3>${esc(e.q)}</h3></header>
      <div class="kb-ans">${e.a}</div>
      <footer>${srcHtml(e)}<button type="button" class="kb-copy" data-i="${e.i}">Copy the answer</button>
        <a class="kb-open" href="#q${e.i}">See it in the list ↓</a></footer>
    </article>`;
  }

  const relHtml = (list, title) => !list.length ? '' :
    `<div class="kb-rel"><b>${title}</b>${list.map((r) =>
      `<button type="button" class="kb-chip" data-i="${r.x.e.i}">${esc(r.x.e.q)}</button>`).join('')}</div>`;

  function ask(q) {
    const res = search(q);
    const top = res[0];
    // how much of what was typed the winner actually accounts for – "cricket score" must not pass as
    // a confident answer about the credit score just because one word of it landed
    const covered = top ? (top.asked < 2 ? 1 : top.hit / top.asked) : 0;
    const unsure = top && (covered < 0.6 || (res[1] && res[1].s > top.s * 0.95));
    // a clear answer, a close field, or nothing near the mark – never a random answer
    if (!top || top.s < 1.2 || top.hit === 0) {
      out.innerHTML = `<article class="kb-card kb-none">
        <p><b>I don’t have a written answer for that yet.</b> Try it in fewer words (“minimum amount”, “otp block”,
        “who approves the waiver”), or look through the categories below – and tell the owner, so the question gets added.</p>
        ${relHtml(res.slice(0, 4), 'Closest in the knowledge base')}</article>`;
    } else if (unsure) {
      out.innerHTML = answerCard(top.x.e, 'This is the closest written answer – check that it is what was asked.') +
        relHtml(res.slice(1, 4), 'Did you mean');
    } else {
      out.innerHTML = answerCard(top.x.e) + relHtml(res.slice(1, 4), 'Related');
    }
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* live suggestions while typing */
  function suggest() {
    const v = box.value.trim();
    if (v.length < 2) { sugg.hidden = true; return; }
    const res = search(v).filter((r) => r.s > 1).slice(0, 5);
    if (!res.length) { sugg.hidden = true; return; }
    sugg.innerHTML = res.map((r) => `<button type="button" data-i="${r.x.e.i}">${esc(r.x.e.q)}
      <i>${esc(r.x.e.cat)}</i></button>`).join('');
    sugg.hidden = false;
  }

  const byId = (i) => KB[+i];
  const openEntry = (i) => {
    const e = byId(i);
    box.value = e.q; sugg.hidden = true;
    out.innerHTML = answerCard(e) + relHtml(search(e.q).filter((r) => r.x.e.i !== e.i).slice(0, 3), 'Related');
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  box.addEventListener('input', suggest);
  box.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { ev.preventDefault(); sugg.hidden = true; ask(box.value); }
    if (ev.key === 'Escape') { sugg.hidden = true; }
  });
  document.getElementById('kb-go').addEventListener('click', () => { sugg.hidden = true; ask(box.value); });
  document.addEventListener('click', (ev) => {
    const s = ev.target.closest('#kb-sugg button, .kb-rel .kb-chip');
    if (s) { openEntry(s.dataset.i); return; }
    const c = ev.target.closest('#kb-chips .kb-chip');
    if (c) { box.value = c.textContent; ask(c.textContent); return; }
    const cp = ev.target.closest('.kb-copy');
    if (cp) {
      const e = byId(cp.dataset.i);
      const txt = e.q + '\n\n' + e.text + ((e.src || []).length ? '\n\nSource: ' + e.src.map((s) => s.l).join(', ') : '');
      navigator.clipboard.writeText(txt).then(() => {
        cp.textContent = 'Copied ✓'; setTimeout(() => { cp.textContent = 'Copy the answer'; }, 1600);
      }, () => { cp.textContent = 'Press Ctrl+C'; });
      return;
    }
    if (!ev.target.closest('.kb-ask')) sugg.hidden = true;
  });

  // a question opened from the list below, or from a link someone shared (#q12)
  const jump = () => {
    const m = /^#q(\d+)$/.exec(location.hash || '');
    if (!m) return;
    const d = document.getElementById('q' + m[1]);
    if (d) d.open = true;
  };
  window.addEventListener('hashchange', jump); jump();
})();
