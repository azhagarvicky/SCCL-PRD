/* LAMF – Calculator (DISC-257): repayment schedule from the loan inputs.
   Interest (DISC-258, DISC-259): step 1 daily rate = ROI / 365 or 366 (366 for days in a leap year, only when the
   “Leap year calculation” option is ticked – otherwise 365 in every year, DISC-260); step 2 round it to 6 decimals
   (10.5% / 365 = 0.000287671… → 0.000288); step 3 Interest = daily rate × Principal × Days, where Principal is the
   outstanding withdrawal balance of each day and Days the interest accrual days (row total shown to 2 decimals).
   First due date (DISC-261): first withdrawal on the 1st – 20th of a month → the due day of the next month
   (19-Jan → 05-Feb); after the 20th → the due day of the month after next (21-Jan → 05-Mar).
   Accrual (DISC-261): interest accrues by calendar month – the due on the 5th collects the interest of the whole
   previous month (1st – last day; the first due from the withdrawal date). The days from the 1st to the end of the
   current month are collected next month. The last row is the loan end date (start date + tenure − 1 day, DISC-265): interest from
   the 1st of that month up to and including the end date, with the principal balance.
   A withdrawal, a repayment or the principal paid on a due date changes the principal from that date.
   EMI      – equated instalment on the outstanding principal over the remaining due dates (re-worked every due);
              the last row clears the balance.
   Balloon / Interest Only – interest every month, the principal on the loan end date (DISC-264).
   Products (DISC-264): Line of Credit, Single Disbursement (one withdrawal only), Multiple Disbursement.
   Due date fixed on the 5th of every month (DISC-264).
   Interest split rows (DISC-262, DISC-264) are shown only for a due whose interest has a withdrawal, a repayment or a
   365 / 366 change inside it, and can be expanded or collapsed. */
(function () {
  const DAY = 86400000;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const toDay = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / DAY; };
  const toISO = (n) => new Date(n * DAY).toISOString().slice(0, 10);
  const fmtD = (n) => { const d = new Date(n * DAY); return `${String(d.getUTCDate()).padStart(2, '0')}-${MON[d.getUTCMonth()]}-${d.getUTCFullYear()}`; };
  const money = (v) => '₹' + (Math.round(v * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (s) => parseFloat(String(s || '').replace(/,/g, '')) || 0;
  const addMonths = (n, k, day) => {           // same day k months later (or the given day of that month)
    const d = new Date(n * DAY), y = d.getUTCFullYear(), m = d.getUTCMonth() + k;
    const want = day || d.getUTCDate(), last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return Date.UTC(y, m, Math.min(want, last)) / DAY;
  };

  // Loan End Date = start date + tenure − 1 day: 12-Nov-2026 + 12 months → 11-Nov-2027 (DISC-265)
  const loanEnd = (s, months) => addMonths(s, months) - 1;

  function schedule(inp) {
    const { start, tenure, rate, type, dueDay, leap } = inp;
    const end = loanEnd(start, tenure);
    const firstW = Math.min(...inp.withdrawals.map((w) => w.d));
    const firstDue = addMonths(firstW, new Date(firstW * DAY).getUTCDate() <= 20 ? 1 : 2, dueDay);   // DISC-261
    const dues = [];
    for (let k = 0, d = firstDue; d < end; d = addMonths(firstDue, ++k, dueDay)) dues.push(d);
    if (!dues.length || dues[dues.length - 1] !== end) dues.push(end);
    const monthEnd = (D) => { const d = new Date(D * DAY); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 0) / DAY; };  // last day of the previous month

    const yearDays = (t) => { if (!leap) return 365;   // 366 only when the leap-year option is ticked (DISC-260)
      const y = new Date(t * DAY).getUTCFullYear(); return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365; };
    const round2 = (v) => Math.round(v * 100) / 100, round6 = (v) => Math.round(v * 1e6) / 1e6, r = rate / 1200;
    const events = [...inp.withdrawals.map((w) => ({ d: w.d, a: w.a, k: 'w' })), ...inp.repayments.map((x) => ({ d: x.d, a: -x.a, k: 'r' }))];
    const P = (t) => Math.max(0, events.reduce((s, e) => s + (e.d <= t ? e.a : 0), 0));   // principal on day t (after that day's events)
    let from = firstW;
    const rows = [];
    dues.forEach((D, i) => {
      const last = i === dues.length - 1, to = last ? D : monthEnd(D);   // last row: up to and including the loan end date
      // Interest split (DISC-262): one part for every run of days with the same principal and the same daily rate;
      // each part = principal × daily rate (6 decimals) × days, rounded to 2 decimals; the row interest is their sum.
      const segs = [];
      for (let t = from; t <= to; t++) {
        const p = P(t), dr = round6(rate / 100 / yearDays(t)), sg = segs[segs.length - 1];
        if (sg && sg.p === p && sg.dr === dr) { sg.to = t; sg.days++; continue; }
        const why = [], kinds = [];
        if (sg) {
          events.filter((e) => e.d === t).forEach((e) => kinds.push(e.k));
          if (dr !== sg.dr) kinds.push('year');
          events.filter((e) => e.d === t).forEach((e) => why.push(e.k === 'w' ? `Withdrawal ${money(e.a)} on ${fmtD(t)}`
            : e.k === 'r' ? `Repayment ${money(-e.a)} on ${fmtD(t)}` : `Principal ${money(-e.a)} paid on ${fmtD(t)}`));
          if (dr !== sg.dr) why.push(`Year ${new Date(t * DAY).getUTCFullYear()} – ${yearDays(t)} days`);
        }
        segs.push({ from: t, to: t, days: 1, p, dr, kinds, why: why.join(' · ') || (segs.length ? '' : 'From ' + fmtD(t)) });
      }
      segs.forEach((sg) => { sg.interest = round2(sg.p * sg.dr * sg.days); });
      const interest = round2(segs.reduce((v, sg) => v + sg.interest, 0)), out = P(D), left = dues.length - i;
      let principal = 0, intDue = interest;
      if (last) principal = out;
      else if (type === 'EMI') {
        const emi = r ? out * r * Math.pow(1 + r, left) / (Math.pow(1 + r, left) - 1) : out / left;
        principal = Math.min(out, Math.max(0, round2(emi - interest)));
      }
      if (principal) events.push({ d: D, a: -principal, k: 'due' });     // the principal paid on the due date reduces it from that date
      const split = segs.some((sg) => sg.kinds.some((k) => k !== 'due'));    // withdrawal, repayment or 365 / 366 change in this due
      rows.push({ no: i + 1, due: D, out, principal, interest: intDue, accrued: interest, from, to, days: to - from + 1, segs, split });
      from = to + 1;
    });
    return { end, rows };
  }

  function read(f) {
    const g = (n) => f.querySelector(`[name="${n}"]`).value;
    const list = (k) => (f._tx || []).filter((x) => x.k === k).map((x) => ({ d: x.d, a: x.a }));
    return { start: toDay(g('start')), tenure: +g('tenure'), rate: num(g('rate')), type: g('type'), dueDay: 5,
             product: g('product'), ason: toDay(g('ason')), leap: f.querySelector('[name="leap"]').checked, withdrawals: list('w'), repayments: list('r') };
  }

  function check(inp) {
    if (inp.start === null) return 'Enter the Lodgement Approval Date (Loan Start Date).';
    if (!inp.withdrawals.length) return 'Enter at least one withdrawal (date and amount).';
    if (inp.product === 'Single Disbursement' && inp.withdrawals.length > 1) return 'Single Disbursement allows one withdrawal only.';
    if (!(inp.rate > 0)) return 'Enter the Rate of Interest.';
    const end = loanEnd(inp.start, inp.tenure);
    if (inp.withdrawals.some((w) => w.d < inp.start || w.d > end)) return 'Each withdrawal date has to be between the Loan Start Date and the Loan End Date.';
    if (inp.repayments.some((p) => p.d < inp.start || p.d > end)) return 'Each repayment date has to be between the Loan Start Date and the Loan End Date.';
    return '';
  }

  function render(f) {
    const out = f.parentNode.querySelector('.calc-out'), err = f.querySelector('.calc-err');
    const inp = read(f), msg = check(inp);
    err.textContent = msg; if (msg) { out.innerHTML = ''; return; }
    const { end, rows } = schedule(inp);
    const sum = (k) => rows.reduce((s, x) => s + x[k], 0);
    const wTot = inp.withdrawals.reduce((s, w) => s + w.a, 0), rTot = inp.repayments.reduce((s, w) => s + w.a, 0);
    // Summary (DISC-263): dues on or before the As on Date are taken as collected on their due date
    const asOn = inp.ason === null ? Math.floor(Date.now() / DAY) : inp.ason;
    const done = rows.filter((x) => x.due <= asOn), todo = rows.filter((x) => x.due > asOn), next = todo[0];
    const amt = (l) => l.reduce((v, x) => v + x.principal + x.interest, 0);
    const pOut = Math.max(0, inp.withdrawals.reduce((v, w) => v + (w.d <= asOn ? w.a : 0), 0) - inp.repayments.reduce((v, w) => v + (w.d <= asOn ? w.a : 0), 0)
                 - done.reduce((v, x) => v + x.principal, 0));
    const tile = (cls, label, v, sub) => `<div class="kpi ${cls}"><span>${label}</span><b>${v}</b><small>${sub}</small></div>`;
    const totDue = sum('principal') + sum('interest'), pct = totDue ? Math.round(amt(done) / totDue * 100) : 0;
    const seg = (x, sg) => `<tr class="seg" data-of="${x.no}" hidden><td></td><td colspan="2">↳ ${money(sg.p)} × ${sg.dr.toFixed(6)} × ${sg.days} day${sg.days > 1 ? 's' : ''}${sg.why ? `<small>${sg.why}</small>` : ''}</td>
      <td></td><td></td><td class="n">${money(sg.interest)}</td><td>${fmtD(sg.from)}</td><td>${fmtD(sg.to)}</td><td class="c">${sg.days}</td><td></td></tr>`;
    const stat = (x) => x.due <= asOn ? '<span class="st ok">Collected</span>' : x === next ? '<span class="st nx">Next due</span>' : '<span class="st">Upcoming</span>';
    const nSplit = rows.filter((x) => x.split).length;
    const tr = rows.map((x) => `<tr class="main${x.split ? ' has-split' : ''}"><td class="c">${x.no}</td><td>${fmtD(x.due)}</td><td class="n">${money(x.out)}</td>
      <td class="n b">${money(x.principal + x.interest)}</td><td class="n">${money(x.principal)}</td>
      <td class="n">${money(x.interest)}${x.split ? `<button type="button" class="calc-tg" data-row="${x.no}" aria-expanded="false" title="Show / hide the interest split">Split ▸</button>` : ''}</td>
      <td>${fmtD(x.from)}</td><td>${fmtD(x.to)}</td><td class="c">${x.days}</td><td class="c">${stat(x)}</td></tr>`
      + (x.split ? x.segs.map((sg) => seg(x, sg)).join('') : '')).join('');
    out.innerHTML = `
      <div class="calc-res">
        <div class="calc-chips"><span>${inp.product}</span><span>${inp.type}</span><span>${inp.rate}% p.a.${inp.leap ? ' · leap year 366' : ''}</span>
          <span>${inp.tenure} months</span><span>${fmtD(inp.start)} → ${fmtD(end)}</span><span>${rows.length} dues · 5th of every month</span>
          <button type="button" class="calc-pdf" title="Save the whole schedule as a PDF – ready to share">Download PDF</button></div>
        <div class="calc-kpis">
          ${tile('tot', 'Total due', money(totDue), `Principal ${money(sum('principal'))} · Interest ${money(sum('interest'))}`)}
          ${tile('ok', 'Due collected', money(amt(done)), `${done.length} of ${rows.length} dues · as on ${fmtD(asOn)}`)}
          ${tile('due', 'Due pending', money(amt(todo)), `${todo.length} due${todo.length === 1 ? '' : 's'} remaining`)}
          ${tile('nx', 'Next due', next ? money(next.principal + next.interest) : '–', next ? 'on ' + fmtD(next.due) : 'All dues collected')}
          ${tile('', 'Principal outstanding', money(pOut), 'as on ' + fmtD(asOn))}
        </div>
        <div class="calc-bar"><i style="width:${pct}%"></i></div>
        <p class="calc-barl"><b>${pct}%</b> of the total due collected as on ${fmtD(asOn)} · Total withdrawals ${money(wTot)} · Total repayments ${money(rTot)} · Interest collected ${money(done.reduce((v, x) => v + x.interest, 0))}</p>
      </div>
      ${nSplit ? `<div class="calc-tools"><span>${nSplit} due${nSplit === 1 ? ' has' : 's have'} an interest split (withdrawal, repayment or 365 / 366 change)</span>
        <button type="button" data-all="1">Expand all</button><button type="button" data-all="0">Collapse all</button></div>` : ''}
      <div class="comms-wrap"><table class="calc-table">
        <thead><tr><th rowspan="2">Sl. No</th><th rowspan="2">Due Date</th><th rowspan="2">Outstanding Principal</th><th rowspan="2">Due Amount</th>
          <th colspan="2">Due Amount Bifurcation</th><th colspan="3">Interest Accrual</th><th rowspan="2">Status</th></tr>
          <tr><th>Principal</th><th>Interest</th><th>Start Date</th><th>End Date</th><th>No. of Days</th></tr></thead>
        <tbody>${tr}</tbody>
        <tfoot><tr><td></td><td>Total</td><td></td><td class="n b">${money(totDue)}</td><td class="n">${money(sum('principal'))}</td>
          <td class="n">${money(sum('interest'))}</td><td></td><td></td><td class="c">${sum('days')}</td><td></td></tr></tfoot>
      </table></div>
      <p class="calc-note">Interest = ROUND(ROI / ${inp.leap ? '365 or 366' : '365'}, 6) × Principal × Days – daily rate ${(Math.round(inp.rate / 100 / 365 * 1e6) / 1e6).toFixed(6)}${inp.leap ? ` (366 days in a leap year: ${(Math.round(inp.rate / 100 / 366 * 1e6) / 1e6).toFixed(6)})` : ' (leap-year calculation off: 365 days in every year)'}; Principal is the outstanding withdrawal balance.
      Outstanding Principal is the principal on the due date, before that due is paid. “Split ▸” opens the interest of a due part by part (principal × daily rate × days) when a withdrawal, a repayment or a 365 / 366 change falls inside it.
      Due collected assumes every due on or before the As on Date was paid on its due date.${inp.type !== 'EMI' ? ' Balloon / Interest Only: interest every month, the principal on the loan end date.' : ''}</p>`;
    marks(out);
    out._pdf = { inp, rows, end, asOn, done, todo, next, totDue, pct, wTot, rTot,
                 principal: sum('principal'), interest: sum('interest'), days: sum('days'),
                 collected: amt(done), pending: amt(todo), pOut: pOut };
    const toggle = (no, open) => { out.querySelectorAll(`tr.seg[data-of="${no}"]`).forEach((r) => { r.hidden = !open; });
      const b = out.querySelector(`.calc-tg[data-row="${no}"]`); if (b) { b.setAttribute('aria-expanded', open); b.textContent = open ? 'Split ▾' : 'Split ▸'; } };
    out.onclick = (e) => {
      const b = e.target.closest('.calc-tg'); if (b) toggle(b.dataset.row, b.getAttribute('aria-expanded') !== 'true');
      const a = e.target.closest('[data-all]'); if (a) rows.filter((x) => x.split).forEach((x) => toggle(x.no, a.dataset.all === '1'));
      const pd = e.target.closest('.calc-pdf'); if (pd) savePDF(out, pd);
    };
  }

  /* Download PDF (DISC-659): the whole schedule as a file one can send on.
     Written by hand, with no library and nothing fetched from a CDN, so it works on any network and
     the page stays light. Helvetica is one of the fonts every PDF reader carries, so nothing is
     embedded; amounts are written as "Rs." because the rupee sign is not in that font's encoding. */
  const PT = { w: 842, h: 595, m: 34 };                      // A4 landscape, in points
  const WIN = { '\u2013': '-', '\u2014': '-', '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"',
                '\u00b7': '-', '\u2192': '->', '\u20b9': 'Rs.', '\u2713': 'v' };
  const pdfText = (t) => String(t == null ? '' : t)
    .replace(/[\u2013\u2014\u2018\u2019\u201c\u201d\u00b7\u2192\u20b9\u2713]/g, (c) => WIN[c])
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/([\\()])/g, '\\$1');
  const rs = (v) => 'Rs. ' + (Math.round(v * 100) / 100).toLocaleString('en-IN',
    { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* Helvetica advance widths (1/1000 em) for the printable ASCII range, so text can be measured
     and right-aligned without a library. */
  const HW = ('278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 '
    + '556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 '
    + '556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 '
    + '500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 '
    + '500 334 260 334 584').split(' ').map(Number);
  const BW = ('278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 '
    + '556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 '
    + '611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 '
    + '556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 '
    + '500 389 280 389 584').split(' ').map(Number);
  const textW = (t, size, bold) => {
    const tab = bold ? BW : HW; let w = 0;
    const str = String(t == null ? '' : t)
      .replace(/[\u2013\u2014\u2018\u2019\u201c\u201d\u00b7\u2192\u20b9\u2713]/g, (c) => WIN[c]);
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      w += (c >= 32 && c <= 126 ? tab[c - 32] : 556);
    }
    return w * size / 1000;
  };

  function PDF() {
    const pages = [];
    let cur = null;
    const api = {
      page() { cur = { ops: [] }; pages.push(cur); return api; },
      text(t, x, y, o) {
        o = o || {};
        const size = o.size || 9, bold = !!o.bold, col = o.color || [0.07, 0.09, 0.13];
        let X = x;
        if (o.align === 'right') X = x - textW(t, size, bold);
        else if (o.align === 'center') X = x - textW(t, size, bold) / 2;
        cur.ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${col[0]} ${col[1]} ${col[2]} rg `
          + `${X.toFixed(2)} ${(PT.h - y).toFixed(2)} Td (${pdfText(t)}) Tj ET`);
        return api;
      },
      rect(x, y, w, h, col) {
        cur.ops.push(`${col[0]} ${col[1]} ${col[2]} rg ${x.toFixed(2)} ${(PT.h - y - h).toFixed(2)} `
          + `${w.toFixed(2)} ${h.toFixed(2)} re f`);
        return api;
      },
      line(x1, y1, x2, y2, col, wd) {
        cur.ops.push(`${col[0]} ${col[1]} ${col[2]} RG ${(wd || 0.5)} w ${x1.toFixed(2)} `
          + `${(PT.h - y1).toFixed(2)} m ${x2.toFixed(2)} ${(PT.h - y2).toFixed(2)} l S`);
        return api;
      },
      count() { return pages.length; },
      at(i) { cur = pages[i]; return api; },
      blob() {
        const objs = [];
        const add = (body) => { objs.push(body); return objs.length; };          // 1-based object ids
        const kidIds = [], contentIds = [];
        pages.forEach((pg) => {
          const stream = pg.ops.join('\n');
          contentIds.push(add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`));
        });
        const fontN = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
        const fontB = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
        const pagesId = objs.length + pages.length + 1;
        pages.forEach((pg, i) => {
          kidIds.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PT.w} ${PT.h}] `
            + `/Resources << /Font << /F1 ${fontN} 0 R /F2 ${fontB} 0 R >> >> `
            + `/Contents ${contentIds[i]} 0 R >>`));
        });
        const pid = add(`<< /Type /Pages /Kids [${kidIds.map((k) => k + ' 0 R').join(' ')}] /Count ${kidIds.length} >>`);
        const root = add(`<< /Type /Catalog /Pages ${pid} 0 R >>`);

        let out = '%PDF-1.4\n';
        const offs = [];
        objs.forEach((body, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${body}\nendobj\n`; });
        const xref = out.length;
        out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
        offs.forEach((o) => { out += String(o).padStart(10, '0') + ' 00000 n \n'; });
        out += `trailer\n<< /Size ${objs.length + 1} /Root ${root} 0 R >>\nstartxref\n${xref}\n%%EOF`;
        const bytes = new Uint8Array(out.length);
        for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
        return new Blob([bytes], { type: 'application/pdf' });
      }
    };
    return api;
  }

  const INK = [0.07, 0.09, 0.13], MUTED = [0.42, 0.46, 0.52], NAVY = [0.106, 0.169, 0.294];
  const LINE = [0.86, 0.88, 0.91], BAND = [0.96, 0.97, 0.98], WHITE = [1, 1, 1];

  function savePDF(out, btn) {
    const d = out._pdf;
    if (!d) return;
    const was = btn.textContent;
    btn.disabled = true; btn.textContent = 'Preparing\u2026';
    try {
      const doc = PDF(), inp = d.inp;
      const L = PT.m, R = PT.w - PT.m, BOT = PT.h - 40;
      let y = 0;

      const header = () => {
        doc.page();
        doc.text('Repayment schedule', L, 46, { size: 15, bold: true });
        doc.text('Shriram Credit  -  Loan Against Mutual Funds  -  Loan calculator', L, 62,
                 { size: 8.5, color: MUTED });
        doc.text('Generated ' + fmtD(Math.floor(Date.now() / DAY)), R, 46,
                 { size: 8.5, color: MUTED, align: 'right' });
        doc.line(L, 72, R, 72, LINE);
        y = 92;
      };
      const room = (need) => { if (y + need > BOT) { header(); } };

      const title = (t) => { room(28); doc.text(t, L, y, { size: 10.5, bold: true }); y += 14; };
      const pairs = (list, wKey) => {
        list.forEach((row, i) => {
          room(18);
          if (i % 2) doc.rect(L, y - 9, R - L, 16, BAND);
          doc.text(row[0], L + 6, y + 2, { size: 8.5, bold: true });
          doc.text(row[1], L + wKey, y + 2, { size: 8.5 });
          if (row[2]) doc.text(row[2], L + wKey + 110, y + 2, { size: 8.5, color: MUTED });
          y += 16;
        });
        y += 10;
      };

      header();

      title('Loan input');
      pairs([
        ['Product', inp.product],
        ['Repayment type', inp.type],
        ['Rate of interest', inp.rate + '% p.a.' + (inp.leap ? '  (366 days in a leap year)' : '  (365 days every year)')],
        ['Tenure', inp.tenure + ' months'],
        ['Loan period', fmtD(inp.start) + '  to  ' + fmtD(d.end)],
        ['Due date', inp.dueDay + 'th of every month   -   ' + d.rows.length + ' dues'],
        ['As on date', fmtD(d.asOn)]
      ], 150);

      title('Summary');
      pairs([
        ['Total due', rs(d.totDue), 'Principal ' + rs(d.principal) + '   -   Interest ' + rs(d.interest)],
        ['Due collected', rs(d.collected), d.done.length + ' of ' + d.rows.length + ' dues   -   ' + d.pct + '% as on ' + fmtD(d.asOn)],
        ['Due pending', rs(d.pending), d.todo.length + (d.todo.length === 1 ? ' due remaining' : ' dues remaining')],
        ['Next due', d.next ? rs(d.next.principal + d.next.interest) : '-', d.next ? 'on ' + fmtD(d.next.due) : 'All dues collected'],
        ['Principal outstanding', rs(d.pOut), 'as on ' + fmtD(d.asOn)],
        ['Total withdrawals', rs(d.wTot), inp.withdrawals.length + (inp.withdrawals.length === 1 ? ' withdrawal' : ' withdrawals')],
        ['Total repayments', rs(d.rTot), inp.repayments.length + (inp.repayments.length === 1 ? ' repayment' : ' repayments')]
      ], 150);

      const tx = [...inp.withdrawals.map((w) => ({ d: w.d, a: w.a, k: 'Withdrawal' })),
                  ...inp.repayments.map((w) => ({ d: w.d, a: w.a, k: 'Repayment' }))].sort((x, y2) => x.d - y2.d);
      if (tx.length) {
        title('Withdrawals and repayments');
        pairs(tx.map((x, i) => [(i + 1) + '.  ' + x.k, rs(x.a), 'on ' + fmtD(x.d)]), 150);
      }

      /* the schedule, with the head repeated on every page */
      const cols = [
        { t: 'Sl. No', w: 36, a: 'center' }, { t: 'Due date', w: 70 },
        { t: 'Outstanding principal', w: 104, a: 'right' }, { t: 'Due amount', w: 92, a: 'right', b: true },
        { t: 'Principal', w: 88, a: 'right' }, { t: 'Interest', w: 84, a: 'right' },
        { t: 'Interest from', w: 72 }, { t: 'Interest to', w: 72 },
        { t: 'Days', w: 36, a: 'center' }, { t: 'Status', w: 62, a: 'center' }
      ];
      const fit = (R - L) / cols.reduce((v, c) => v + c.w, 0);   // spread the table over the full width
      cols.forEach((c) => { c.w = c.w * fit; });
      const xs = []; let acc = L;
      cols.forEach((c) => { xs.push(acc); acc += c.w; });
      const tableR = acc;
      const cellX = (i, c) => c.a === 'right' ? xs[i] + cols[i].w - 6 : c.a === 'center' ? xs[i] + cols[i].w / 2 : xs[i] + 6;
      const headRow = () => {
        doc.rect(L, y - 10, tableR - L, 18, NAVY);
        cols.forEach((c, i) => doc.text(c.t, cellX(i, c), y + 2,
          { size: 7.6, bold: true, color: WHITE, align: c.a || 'left' }));
        y += 18;
      };
      room(60);
      title('Repayment schedule  -  ' + d.rows.length + ' dues');
      headRow();
      d.rows.forEach((x, i) => {
        if (y + 16 > BOT) { header(); title('Repayment schedule (continued)'); headRow(); }
        if (i % 2) doc.rect(L, y - 10, tableR - L, 15, BAND);
        const cells = [x.no, fmtD(x.due), rs(x.out), rs(x.principal + x.interest), rs(x.principal),
                       rs(x.interest), fmtD(x.from), fmtD(x.to), x.days,
                       x.due <= d.asOn ? 'Collected' : (d.next && x === d.next ? 'Next due' : 'Upcoming')];
        cols.forEach((c, k) => doc.text(cells[k], cellX(k, c), y + 1,
          { size: 7.6, bold: !!c.b, align: c.a || 'left' }));
        doc.line(L, y + 5, tableR, y + 5, LINE, 0.3);
        y += 15;
      });
      if (y + 20 > BOT) { header(); }
      doc.rect(L, y - 10, tableR - L, 16, [0.93, 0.95, 0.97]);
      const tot = ['', 'Total', '', rs(d.totDue), rs(d.principal), rs(d.interest), '', '', d.days, ''];
      cols.forEach((c, k) => doc.text(tot[k], cellX(k, c), y + 1,
        { size: 7.8, bold: true, align: c.a || 'left' }));
      y += 24;

      const note = 'Interest = ROUND(ROI / ' + (inp.leap ? '365 or 366' : '365') + ', 6) x Principal x Days. '
        + 'Outstanding principal is the principal on the due date, before that due is paid. Due collected '
        + 'assumes every due on or before the as on date was paid on its due date.';
      const words = note.split(' ');
      let ln = '';
      words.forEach((w) => {
        if (textW(ln + ' ' + w, 7.5, false) > R - L) { room(14); doc.text(ln, L, y, { size: 7.5, color: MUTED }); y += 11; ln = w; }
        else ln = ln ? ln + ' ' + w : w;
      });
      if (ln) { room(14); doc.text(ln, L, y, { size: 7.5, color: MUTED }); }

      const pages = doc.count();
      for (let i = 0; i < pages; i++) {
        doc.at(i);
        doc.line(L, PT.h - 32, R, PT.h - 32, LINE, 0.3);
        doc.text('Shriram Credit  -  LAMF loan calculator', L, PT.h - 20, { size: 7.5, color: MUTED });
        doc.text('Page ' + (i + 1) + ' of ' + pages, R, PT.h - 20, { size: 7.5, color: MUTED, align: 'right' });
      }

      const url = URL.createObjectURL(doc.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = 'LAMF-Repayment-Schedule-' + fmtD(Math.floor(Date.now() / DAY)) + '.pdf';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      btn.textContent = 'Downloaded';
      setTimeout(() => { btn.textContent = was; btn.disabled = false; }, 1800);
    } catch (err) {
      btn.textContent = was; btn.disabled = false;
      if (window.confirm('The PDF could not be built here. Open the browser\u2019s own print window '
                         + 'instead, where the page can be saved as a PDF?')) window.print();
    }
  }

  // Withdrawals and repayments (DISC-266): pick the type, the date and the amount and click Add; the entries are listed
  // by date as a timeline with the outstanding principal after each one, and can be removed.
  const inr = (v) => (Math.round(v * 100) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });

  function init() {
    const f = document.querySelector('.calc-form'); if (!f || f.dataset.ready) return; f.dataset.ready = '1';
    f._tx = [{ k: 'w', d: toDay('2026-11-02'), a: 100000 }];
    const endEl = f.querySelector('[name="end"]'), list = f.querySelector('.tx-list'), msg = f.querySelector('.tx-msg');
    const dIn = f.querySelector('[name="txd"]'), aIn = f.querySelector('[name="txa"]');
    let kind = 'w';
    const single = () => f.querySelector('[name="product"]').value === 'Single Disbursement';
    const setKind = (k) => { kind = k; f.querySelectorAll('.tx-seg button').forEach((b) => b.classList.toggle('on', b.dataset.kind === k)); };
    const syncEnd = () => { const s = toDay(f.querySelector('[name="start"]').value);
      endEl.value = s === null ? '' : fmtD(loanEnd(s, +f.querySelector('[name="tenure"]').value)); };
    const syncTx = () => {
      f._tx.sort((x, y) => x.d - y.d || (x.k === 'w' ? -1 : 1));
      let bal = 0;
      list.innerHTML = f._tx.map((x, i) => { bal = Math.max(0, bal + (x.k === 'w' ? x.a : -x.a));
        return `<li class="${x.k}"><span class="ic">${x.k === 'w' ? '↓' : '↑'}</span>
          <div class="tx-main"><b>${x.k === 'w' ? 'Withdrawal' : 'Repayment'}</b><small>${fmtD(x.d)}</small></div>
          <div class="tx-amt"><b>${x.k === 'w' ? '+' : '−'} ${money(x.a)}</b><small>Outstanding after ${money(bal)}</small></div>
          <button type="button" class="tx-x" data-i="${i}" title="Remove" aria-label="Remove">✕</button></li>`; }).join('');
      const w = f._tx.filter((x) => x.k === 'w').reduce((v, x) => v + x.a, 0), r = f._tx.filter((x) => x.k === 'r').reduce((v, x) => v + x.a, 0);
      f.querySelector('.tx-sum .sw').textContent = money(w); f.querySelector('.tx-sum .sr').textContent = money(r);
      f.querySelector('.tx-sum .so').textContent = money(Math.max(0, w - r));
      f.querySelector('.tx-box').classList.toggle('empty', !f._tx.length);
      const lock = single() && f._tx.some((x) => x.k === 'w');            // Single Disbursement: one withdrawal only
      const wb = f.querySelector('.tx-seg [data-kind="w"]'); wb.disabled = lock; if (lock && kind === 'w') setKind('r');
    };
    const add = () => {
      const d = toDay(dIn.value), a = num(aIn.value);
      if (d === null || !(a > 0)) { msg.textContent = 'Enter the date and the amount.'; return; }
      if (kind === 'w' && single() && f._tx.some((x) => x.k === 'w')) { msg.textContent = 'Single Disbursement allows one withdrawal only.'; return; }
      msg.textContent = ''; f._tx.push({ k: kind, d, a }); aIn.value = ''; syncTx(); aIn.focus();
    };
    const ason = f.querySelector('[name="ason"]'); if (!ason.value) ason.value = toISO(Math.floor(Date.now() / DAY));
    aIn.addEventListener('blur', () => { const a = num(aIn.value); aIn.value = a ? inr(a) : ''; });
    aIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    f.addEventListener('input', (e) => { if (!e.target.closest('.tx-new')) syncEnd(); });
    f.addEventListener('change', (e) => { if (!e.target.closest('.tx-new')) { syncEnd(); syncTx(); } });
    f.addEventListener('click', (e) => {
      const k = e.target.closest('.tx-seg button'); if (k && !k.disabled) setKind(k.dataset.kind);
      if (e.target.closest('.tx-addbtn')) add();
      const x = e.target.closest('.tx-x'); if (x) { f._tx.splice(+x.dataset.i, 1); syncTx(); }
    });
    f.addEventListener('submit', (e) => { e.preventDefault(); render(f); });
    syncEnd(); syncTx();
  }


  /* ---------------------------------------------------------------------------
     "?" markers (DISC-672) – every worked-out column and tile says how it is worked out.
     One map, keyed by the label as it is printed, so the same marker serves the static
     input tables and the tables each render() builds. The bubble shows while the marker
     is hovered or focused, and a tap toggles it.
  --------------------------------------------------------------------------- */
  const TIPS = {
    // the two pledge calculators
    'Units': 'The units, shares or bonds the customer holds. Typed in.',
    'Units held': 'The units, shares or bonds the customer holds, as typed in above.',
    'NAV': 'The net asset value of one unit, as typed in.',
    'Price': 'The market price of one share or bond, as typed in.',
    'Current market value': 'Units × NAV or price, rounded to 2 decimals.',
    'LTV %': 'The loan to value of that holding\u2019s type, taken from section 1. A holding marked not eligible shows a dash.',
    'Credit limit': 'Market value × LTV%, with no decimals \u2013 the paise are dropped, never rounded up. On the LAS tab it is then capped at the maximum exposure, and the cell says what it was capped from.',
    'Exposure %': 'That security\u2019s credit limit ÷ the total credit limit (LAS rule 3). It has to stay between the minimum and the maximum in section 2; where a holding was capped, the figure before the cap is shown under it.',
    'Loan from this security': 'How much of the loan is taken against that security \u2013 split pro rata to the exposure, or typed in; click a cell to type. Never more than that security\u2019s own credit limit.',
    'Eligible': 'Untick to leave a holding out of the credit limit \u2013 a fund that cannot be pledged, or a security outside the approved list. Its market value still counts in the total portfolio.',
    'Credit used': 'The part of that holding\u2019s credit limit the loan actually uses.',
    'Share of the loan %': 'Credit used ÷ the total loan amount. Split pro rata it matches the exposure; typed in by hand it need not.',
    'Units to pledge': 'Credit used ÷ (NAV or price × LTV%). Fund units to 3 decimals, shares and bonds rounded up to whole numbers, so the pledge always covers the amount drawn.',
    'Value pledged': 'Units to pledge × NAV or price.',
    'Total portfolio value': 'Every holding typed in, eligible or not: units × price, added up.',
    'Eligible portfolio value': 'The market value of the ticked holdings only.',
    'Non-eligible value': 'The market value of the holdings left out of the credit limit.',
    'Credit limit available': 'The credit limits of the eligible holdings added up \u2013 market value × LTV%, with no decimals. On the LAS tab after the maximum exposure cap.',
    'Selected loan amount': 'The amount taken: what was typed, the sum of the per-security amounts, or the full credit limit when it is left blank. Never more than the credit limit.',
    // the repayment schedule
    'Outstanding Principal': 'The principal outstanding on that due date, before that due is paid.',
    'Due Amount': 'Principal + interest for that due.',
    'Principal': 'The principal part of the due. Balloon / Interest Only carries the whole principal on the loan end date.',
    'Interest': 'ROUND(ROI ÷ days in the year, 6) × outstanding principal × days in the window. \u201cSplit \u25b8\u201d opens it part by part when a withdrawal, a repayment or a 365 / 366 change falls inside the window.',
    'Start Date': 'The day the interest of that due starts accruing.',
    'End Date': 'The last day of that due\u2019s interest window.',
    'No. of Days': 'Days in the accrual window \u2013 the number used in the interest.',
    'Status': 'Collected when the due date is on or before the As on Date, else Upcoming; the first upcoming due is the Next due.',
    'Total due': 'Every due added up \u2013 principal + interest.',
    'Due collected': 'The dues on or before the As on Date, taken as paid on their due date.',
    'Due pending': 'The dues after the As on Date.',
    'Next due': 'The first due after the As on Date.',
    'Principal outstanding': 'Withdrawals up to the As on Date, less repayments and less the principal of the dues already collected.'
  };

  let TIP = null;
  function tipBox() {
    if (TIP) return TIP;
    TIP = document.createElement('div');
    TIP.className = 'qtip'; TIP.hidden = true;
    document.body.appendChild(TIP);
    return TIP;
  }
  function tipShow(el) {
    const b = tipBox();
    b.textContent = el.dataset.tip; b.hidden = false;
    const r = el.getBoundingClientRect(), w = Math.min(300, window.innerWidth - 24);
    b.style.width = w + 'px';
    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - w - 12));
    b.style.left = left + 'px';
    const below = r.bottom + 8, h = b.offsetHeight;
    b.style.top = (below + h < window.innerHeight - 8 ? below : Math.max(8, r.top - h - 8)) + 'px';
    b._for = el;
  }
  function tipHide() { if (TIP) { TIP.hidden = true; TIP._for = null; } }

  function qMark(tip) {
    const i = document.createElement('i');
    i.className = 'hq'; i.textContent = '?'; i.tabIndex = 0;
    i.setAttribute('role', 'button');
    i.setAttribute('aria-label', 'How this is worked out');
    i.dataset.tip = tip;
    return i;
  }

  /* put a marker on every column head and tile whose label is in TIPS */
  function marks(root) {
    const key = (el) => {
      const c = el.cloneNode(true);
      [...c.querySelectorAll('small, .hq')].forEach((x) => x.remove());
      return c.textContent.replace(/\(₹\)/g, '').replace(/\s+/g, ' ').trim();
    };
    [...(root || document).querySelectorAll('th, .kpi > span')].forEach((el) => {
      if (el.querySelector('.hq')) return;
      const t = TIPS[key(el)];
      if (t) el.appendChild(qMark(t));
    });
  }

  document.addEventListener('mouseover', (e) => {
    const q = e.target.closest ? e.target.closest('.hq') : null;
    if (q) tipShow(q); else if (TIP && !TIP.hidden && TIP._for && !TIP._for.matches(':focus')) tipHide();
  });
  document.addEventListener('focusin', (e) => {
    const q = e.target.closest ? e.target.closest('.hq') : null;
    if (q) tipShow(q); else tipHide();
  });
  document.addEventListener('click', (e) => {              // a tap opens it, a tap anywhere else closes it
    const q = e.target.closest ? e.target.closest('.hq') : null;
    if (q) { e.preventDefault(); tipShow(q); } else tipHide();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') tipHide(); });
  // scrolling moves the bubble with its marker (focusing one scrolls the page) and drops it once the marker is left
  window.addEventListener('scroll', () => {
    if (!TIP || TIP.hidden || !TIP._for || !TIP._for.isConnected) return tipHide();
    if (TIP._for.matches(':hover') || TIP._for.matches(':focus')) tipShow(TIP._for); else tipHide();
  }, true);
  window.addEventListener('resize', tipHide);

  /* ---------------------------------------------------------------------------
     Pledge calculators – LAMF eligibility (DISC-663) and LAS (DISC-664)
     One engine, two configurations: a mutual fund holding is units x NAV, a security
     holding is units x price, and both give
        market value  = units x price
        credit limit  = market value x the LTV of that holding type
     Number rules (DISC-622): units 3 decimals for fund units / whole numbers for
     securities, amounts 2 decimals rounded, a credit limit carries no decimals and is
     truncated, never rounded up.
     The amount the customer wants is filled from the eligible holdings in the order
     listed; the units to pledge = amount taken / (price x LTV%), always rounded UP
     so the pledge always covers the amount drawn.
  --------------------------------------------------------------------------- */
  const U3 = (v) => (Math.round(v * 1000) / 1000).toLocaleString('en-IN',
    { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const A2 = (v) => (Math.round(v * 100) / 100).toLocaleString('en-IN',
    { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const CL = (v) => Math.floor(v).toLocaleString('en-IN');
  const P1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const rl2 = (ok, title, detail) => `<p class="rule ${ok ? 'r-ok' : 'r-no'}"><i>${ok ? '✓' : '✕'}</i><b>${title}</b><span>${detail}</span></p>`;

  const MF_CFG = {
    form: '.elig-form', out: '.elig-out', noun: 'fund', nouns: 'funds',
    item: 'Fund name', qty: 'Units', price: 'NAV', qtyPh: '0.000', pricePh: '0.0000',
    qd: 3,                                             // fund units carry 3 decimals
    types: [['Equity', 'ltve'], ['Debt', 'ltvd']],
    sample: [
      ['Axis Quant Fund', 'Debt', '67891.247', '105.4514', true],
      ['CANARA ROBECO LARGE CAP FUND', 'Equity', '16000.568', '210.5684', true],
      ['ICICI Prudential Global Stable Equity Fund (FOF)', 'Debt', '93001.867', '201.1543', true],
      ['HSBC Small Cap Fund', 'Equity', '99000.769', '115.6435', true],
      ['Nippon India Taiwan Equity fund', 'Equity', '65789.564', '351.6743', false]
    ],
    note: 'Current market value = units × NAV (2 decimals). Credit limit = market value × the LTV of the fund type, with no '
      + 'decimals – the paise are dropped, never rounded up. Units to pledge = credit taken ÷ (NAV × LTV%), to 3 decimals, so the '
      + 'pledged units always cover the amount. The amount is filled from the eligible funds in the order listed; a fund marked '
      + 'not eligible is left out of the credit limit but still counts in the total portfolio value.'
  };

  const LAS_CFG = {
    form: '.las-form', out: '.las-out', noun: 'security', nouns: 'securities',
    item: 'Security name', qty: 'Units', price: 'Price (₹)', qtyPh: '0', pricePh: '0.00',
    qd: 0,                                             // shares and bonds are pledged in whole numbers
    rules: true,                                       // the three LAS rules (DISC-665)
    perRow: true,                                      // the amount can be typed security by security (DISC-668)
    alloc: 'prorata',                                  // drawn pro rata to the exposure, so the band holds at every draw
    types: [['Equity share', 'ltvs'], ['ETF', 'ltvetf'], ['Bond / Debenture', 'ltvb']],
    sample: [
      ['Reliance Industries Ltd', 'Equity share', '1200', '1285.40', true],
      ['HDFC Bank Ltd', 'Equity share', '800', '1742.15', true],
      ['Nippon India ETF Nifty 50 BeES', 'ETF', '5000', '272.35', true],
      ['Tata Capital 8.10% NCD 2029', 'Bond / Debenture', '700', '1012.60', true],
      ['Unlisted Holdings Pvt Ltd', 'Equity share', '4000', '19.85', false]
    ],
    note: 'Current market value = units × price (2 decimals). Credit limit = market value × the LTV of the security type, with '
      + 'no decimals – the paise are dropped, never rounded up. Units to pledge = credit taken ÷ (price × LTV%), rounded up to '
      + 'the next whole share or bond, so the pledge always covers the amount. A security marked not eligible – one outside the '
      + 'approved list – is left out of the credit limit but still counts in the total portfolio value. '
      + '<b>The three LAS rules:</b> at least 3 securities have to be pledged; the exposure of one security is '
      + '<b>its credit limit ÷ the total credit limit</b>, and it has to stay between 10% and 45%. A security over the maximum is '
      + 'capped at that share – the credit limit of the whole portfolio comes down with it – and one below the minimum is flagged, '
      + 'not dropped. The amount drawn is split <b>pro rata to the exposure</b>, so the band holds at every draw.'
  };

  function pledgeInit(cfg) {
    const f = document.querySelector(cfg.form);
    if (!f || f.dataset.ready) return;
    f.dataset.ready = '1';
    const body = f.querySelector('.elig-rows'), out = document.querySelector(cfg.out);
    const err = f.querySelector('.elig-err');
    const QTY = (v) => (cfg.qd ? U3(v) : Math.round(v).toLocaleString('en-IN'));
    const upQty = (v) => (cfg.qd ? Math.ceil(v * 1000) / 1000 : Math.ceil(v));
    const DEF = cfg.types[0][0];
    const seg = f.querySelector('.elig-mode');
    const mode = () => {                                // 'auto' = one amount split pro rata, 'row' = typed per security
      if (!cfg.perRow || !seg) return 'auto';
      const on = seg.querySelector('.on');
      return on ? on.dataset.mode : 'auto';
    };

    const R = (sel, dflt) => { const el = f.querySelector('[name="' + sel + '"]'); const v = el ? num(el.value) : NaN; return isFinite(v) && v > 0 ? v : dflt; };
    const rule = () => ({ n: cfg.rules ? R('minn', 3) : 0, lo: cfg.rules ? R('mine', 10) : 0, hi: cfg.rules ? R('maxe', 45) : 100 });

    /* Rule 2 and 3 (DISC-665): the exposure of one holding = its credit limit / the total credit limit.
       A holding over the maximum is capped at that share of the total – which lowers the total, so the cap is
       settled by iteration (it only ever comes down, and it stops as soon as it stops moving). */
    function expose(elig) {
      const hi = rule().hi;
      const raw = elig.reduce((v, r) => v + r.cl, 0);
      /* with too few holdings the maximum cannot be met by any portfolio (2 x 45% = 90% < 100%), so nothing is
         capped – the exposures are shown as they really are and rule 2 reports the breach instead. */
      const fits = cfg.rules && hi > 0 && hi < 100 && elig.length * hi >= 100;
      let T = raw;
      if (fits) {
        for (let i = 0; i < 400; i++) {
          const cap = Math.floor(hi / 100 * T);
          const nt = elig.reduce((v, r) => v + Math.min(r.cl, cap), 0);
          if (Math.abs(nt - T) < 0.5) { T = nt; break; }
          T = nt;
        }
      }
      const cap = fits ? Math.floor(hi / 100 * T) : Infinity;
      elig.forEach((r) => {
        r.cap = Math.min(r.cl, cap); r.capped = r.cap < r.cl;
        r.exp = T ? r.cap / T * 100 : 0;          // the exposure that applies, after the cap
        r.rawExp = raw ? r.cl / raw * 100 : 0;    // what it is on the uncapped credit limit
        r.over = cfg.rules && r.exp > hi + 1e-9;
      });
      return T;
    }

    const rowHTML = (name, type, units, nav, ok) => `<tr>
      <td><input class="e-name" value="${name || ''}" placeholder="${cfg.item}"></td>
      <td><select class="e-type">${cfg.types.map(([t]) =>
        `<option${t === type ? ' selected' : ''}>${t}</option>`).join('')}</select></td>
      <td><input class="e-units n" inputmode="decimal" value="${units || ''}" placeholder="${cfg.qtyPh}"></td>
      <td><input class="e-nav n" inputmode="decimal" value="${nav || ''}" placeholder="${cfg.pricePh}"></td>
      <td class="e-mv n">–</td><td class="e-ltv c">–</td><td class="e-cl n">–</td>${cfg.rules ? '<td class="e-exp c">–</td>' : ''}${cfg.perRow ? '<td><input class="e-want n" inputmode="decimal" placeholder="0" readonly title="Click to type the amount for this security"></td>' : ''}
      <td class="c"><input type="checkbox" class="e-ok"${ok === false ? '' : ' checked'}></td>
      <td class="c"><button type="button" class="e-x" title="Remove" aria-label="Remove">✕</button></td></tr>`;

    const addRow = (d) => { body.insertAdjacentHTML('beforeend', rowHTML(...(d || ['', DEF, '', '', true]))); sync(); };
    const ltv = (type) => {
      const hit = cfg.types.find(([t]) => t === type) || cfg.types[0];
      const el = f.querySelector('[name="' + hit[1] + '"]');
      return el ? num(el.value) : 0;
    };

    function read() {
      return [...body.querySelectorAll('tr')].map((tr) => {
        const type = tr.querySelector('.e-type').value;
        const units = num(tr.querySelector('.e-units').value), nav = num(tr.querySelector('.e-nav').value);
        const ok = tr.querySelector('.e-ok').checked;
        const mv = Math.round(units * nav * 100) / 100, L = ltv(type);
        return { tr, name: tr.querySelector('.e-name').value.trim() || '(unnamed ' + cfg.noun + ')', type, units, nav, ok,
                 mv, ltv: L, cl: ok ? Math.floor(mv * L / 100) : 0 };
      });
    }

    function sync() {                                   // live figures in the table as one types
      const all = read();
      expose(all.filter((r) => r.ok && r.mv > 0));
      all.forEach((r) => {
        const ex = r.tr.querySelector('.e-exp');
        if (ex) {
          const show = r.ok && r.mv > 0 && isFinite(r.exp);
          ex.innerHTML = show ? P1(r.exp) + '%' + (r.capped ? '<i class="x-sub">before the cap ' + P1(r.rawExp) + '%</i>' : '') : '–';
          ex.className = 'e-exp c' + (show ? (r.exp < rule().lo ? ' x-lo' : (r.capped || r.over ? ' x-cap' : ' x-ok')) : '');
        }
        r.tr.querySelector('.e-mv').textContent = r.units && r.nav ? A2(r.mv) : '–';
        r.tr.querySelector('.e-ltv').textContent = r.ok ? r.ltv + '%' : '–';
        const cl = r.tr.querySelector('.e-cl');
        if (r.ok && r.mv) {
          cl.innerHTML = CL(r.cap != null ? r.cap : r.cl)
            + (r.capped ? '<i class="x-capt" title="capped at the maximum exposure">capped from ' + CL(r.cl) + '</i>' : '');
        } else { cl.textContent = r.ok ? '–' : '0'; }
        r.tr.classList.toggle('ne', !r.ok);
      });
      if (cfg.perRow) rowAmounts(all);
    }

    /* The per-security amount column. In 'auto' it is read-only and shows the pro-rata split, so the
       split can be read off; in 'row' it is typed and the total above is the sum of what is typed. */
    function rowAmounts(all) {
      const man = mode() === 'row';
      const elig = all.filter((r) => r.ok && r.mv > 0);
      const T = elig.reduce((v, r) => v + r.cap, 0);
      const tot = f.querySelector('[name="want"]');
      if (man) {
        let sum = 0;
        all.forEach((r) => {
          const w = r.tr.querySelector('.e-want');
          if (!w) return;
          w.readOnly = false; w.disabled = !(r.ok && r.mv > 0);
          w.title = 'The amount taken from this security';
          const v = Math.min(num(w.value), r.cap || 0);
          w.classList.toggle('x-over', num(w.value) > (r.cap || 0) + 0.5);
          sum += r.ok && r.mv > 0 ? v : 0;
        });
        tot.readOnly = true; tot.value = sum ? CL(sum) : '';
        tot.classList.add('ro');
      } else {
        const wantRaw = num(tot.value);
        const want = Math.min(wantRaw > 0 ? wantRaw : T, T);
        const share = split(elig, want, T);
        tot.readOnly = false; tot.classList.remove('ro');
        all.forEach((r) => {
          const w = r.tr.querySelector('.e-want');
          if (!w) return;
          w.disabled = false; w.readOnly = true; w.classList.remove('x-over');
          w.title = 'Split pro rata – click to type the amount security by security';
          const i = elig.indexOf(r);
          w.value = i < 0 ? '' : (share[i] ? CL(share[i]) : '0');
        });
      }
    }

    /* the pro-rata split of one amount over the holdings, the rounding rupees to the first with room */
    function split(elig, want, T) {
      if (!T || want <= 0) return elig.map(() => 0);
      const sh = elig.map((r) => Math.floor(want * r.cap / T));
      let rest = want - sh.reduce((v, x) => v + x, 0);
      for (let i = 0; i < elig.length && rest > 0; i++) {
        const room = elig[i].cap - sh[i], add = Math.min(room, rest);
        sh[i] += add; rest -= add;
      }
      return sh;
    }

    function render() {
      const rows = read().filter((r) => r.units > 0 && r.nav > 0);
      if (!rows.length) {
        err.textContent = 'Add at least one ' + cfg.noun + ' with the ' + cfg.qty.toLowerCase() + ' and the ' + cfg.price.replace(' (₹)', '').toLowerCase() + '.';
        out.innerHTML = ''; return;
      }
      err.textContent = '';
      const elig = rows.filter((r) => r.ok), nonElig = rows.filter((r) => !r.ok);
      const total = rows.reduce((v, r) => v + r.mv, 0);
      const eligV = elig.reduce((v, r) => v + r.mv, 0), neV = nonElig.reduce((v, r) => v + r.mv, 0);
      const limit = expose(elig);                       // capped by the maximum exposure where the rules are on
      const rl = rule();
      const low = cfg.rules ? elig.filter((r) => r.exp < rl.lo - 1e-9) : [];
      const capped = elig.filter((r) => r.capped), over = elig.filter((r) => r.over);
      const top = elig.reduce((a, r) => (a && a.exp >= r.exp ? a : r), null);
      const man = mode() === 'row';
      let share = null, wantRaw, want, asked = [], overRow = [];
      if (man) {                                        // typed security by security
        asked = elig.map((r) => num((r.tr.querySelector('.e-want') || {}).value));
        share = elig.map((r, i) => Math.min(asked[i], r.cap));
        overRow = elig.filter((r, i) => asked[i] > r.cap + 0.5);
        wantRaw = asked.reduce((v, x) => v + x, 0);
        want = share.reduce((v, x) => v + x, 0);
      } else {
        wantRaw = num(f.querySelector('[name="want"]').value);
        want = Math.min(wantRaw > 0 ? wantRaw : limit, limit);
        share = cfg.alloc === 'prorata' ? split(elig, want, limit) : null;
      }

      let left = want;                                  // how the amount is spread over the holdings
      const pro = !!share;
      const take = elig.map((r, i) => {
        const used = pro ? share[i] : Math.min(r.cap, Math.max(0, left));
        if (!pro) left -= used;
        const perUnit = r.nav * r.ltv / 100;             // credit one unit / share gives
        const u = perUnit ? Math.min(r.units, upQty(used / perUnit)) : 0;
        return { ...r, used, pledged: u, pledgedValue: Math.round(u * r.nav * 100) / 100 };
      });
      const usedTot = take.reduce((v, r) => v + r.used, 0);
      const unitsTot = take.reduce((v, r) => v + r.pledged, 0);
      const valueTot = take.reduce((v, r) => v + r.pledgedValue, 0);
      const short = !man && wantRaw > limit;
      const nn = (n) => n + ' ' + (n === 1 ? cfg.noun : cfg.nouns);

      const tile = (cls, label, v, sub) => `<div class="kpi ${cls}"><span>${label}</span><b>${v}</b><small>${sub}</small></div>`;
      out.innerHTML = `
        <div class="calc-res">
          <div class="calc-chips"><span>${nn(rows.length)} selected</span>
            <span>${elig.length} eligible</span><span>${nonElig.length} not eligible</span>
            <span>${cfg.types.map(([t]) => t + ' ' + ltv(t) + '%').join(' · ')} LTV</span></div>
          <div class="calc-kpis">
            ${tile('tot', 'Total portfolio value', '₹' + A2(total), nn(rows.length) + ' selected')}
            ${tile('ok', 'Eligible portfolio value', '₹' + A2(eligV), nn(elig.length))}
            ${tile('due', 'Non-eligible value', '₹' + A2(neV), nn(nonElig.length) + ' left out')}
            ${tile('nx', 'Credit limit available', '₹' + CL(limit), 'eligible value × LTV, no decimals')}
            ${tile('', 'Selected loan amount', '₹' + CL(want), short ? 'asked ₹' + CL(wantRaw) + ' – capped at the limit'
              : man ? 'typed security by security' : (wantRaw > 0 ? 'as entered' : 'full credit limit taken'))}
          </div>
          <div class="calc-bar"><i style="width:${limit ? Math.round(want / limit * 100) : 0}%"></i></div>
          <p class="calc-barl"><b>${limit ? Math.round(want / limit * 100) : 0}%</b> of the credit limit taken ·
            ${cfg.qty} to pledge ${QTY(unitsTot)} · Value pledged ₹${A2(valueTot)}</p>
        </div>
        ${short ? '<p class="elig-warn">The amount asked is more than the credit limit, so the limit is taken.</p>' : ''}
        ${overRow.length ? '<p class="elig-warn">' + overRow.map((r) => esc(r.name)).join(', ')
          + ': more was asked than that security\'s own credit limit, so its limit is taken.</p>' : ''}
        ${cfg.rules ? `<div class="rule-box"><h4>LAS rules</h4>
          ${rl2(elig.length >= rl.n, 'Minimum ' + rl.n + ' securities to be pledged',
                elig.length + ' eligible securit' + (elig.length === 1 ? 'y' : 'ies') + (elig.length >= rl.n ? '' : ' – add ' + (rl.n - elig.length) + ' more'))}
          ${rl2(!capped.length && !over.length, 'Maximum exposure ' + rl.hi + '% of the credit limit',
                over.length ? over.map((r) => esc(r.name) + ' ' + P1(r.exp) + '%').join(', ') + ' – with only ' + elig.length
                              + ' securit' + (elig.length === 1 ? 'y' : 'ies') + ' the maximum cannot be met, so nothing is capped'
                : capped.length ? capped.length + ' capped at ' + rl.hi + '%: ' + capped.map((r) => esc(r.name)).join(', ') + ' – the credit limit comes down with the cap'
                : 'highest ' + (top ? P1(top.exp) + '% (' + esc(top.name) + ')' : '–'))}
          ${rl2(!low.length, 'Minimum exposure ' + rl.lo + '% of the credit limit',
                low.length ? low.map((r) => esc(r.name) + ' ' + P1(r.exp) + '%').join(', ') + ' – pledge more of it or leave it out'
                           : 'every security is at or above ' + rl.lo + '%')}
          <p class="rule-note">Exposure of a security = its credit limit ÷ the total credit limit (rule 3). The amount drawn is split
          pro rata to the exposure, so the band holds at every draw.</p></div>` : ''}
        <div class="comms-wrap"><table class="calc-table elig-res">
          <thead><tr><th>Sl. No</th><th>${cfg.item}</th><th>Type</th><th>${cfg.qty} held</th><th>${cfg.price.replace(' (₹)', '')}</th>
            <th>Current market value</th><th>LTV %</th><th>Credit limit</th>${cfg.rules ? '<th>Exposure %</th>' : ''}<th>Credit used</th>${cfg.perRow ? '<th>Share of the loan %</th>' : ''}
            <th>${cfg.qty} to pledge</th><th>Value pledged</th></tr></thead>
          <tbody>${take.map((r, i) => `<tr${r.used ? '' : ' class="idle"'}><td class="c">${i + 1}</td><td>${esc(r.name)}</td><td class="c">${esc(r.type)}</td>
            <td class="n">${QTY(r.units)}</td><td class="n">${A2(r.nav)}</td><td class="n">${A2(r.mv)}</td>
            <td class="c">${r.ltv}%</td><td class="n">${CL(r.cap)}${r.capped ? '<i class="x-capt" title="capped at the maximum exposure">capped from ' + CL(r.cl) + '</i>' : ''}</td>${cfg.rules ? `<td class="c ${r.exp < rl.lo ? 'x-lo' : (r.capped || r.over ? 'x-cap' : 'x-ok')}">${P1(r.exp)}%${r.capped ? '<i class="x-sub">before the cap ' + P1(r.rawExp) + '%</i>' : ''}</td>` : ''}<td class="n b">${CL(r.used)}</td>${cfg.perRow ? `<td class="c">${want ? P1(r.used / want * 100) + '%' : '–'}</td>` : ''}
            <td class="n">${r.pledged ? QTY(r.pledged) : '–'}</td><td class="n">${r.pledged ? A2(r.pledgedValue) : '–'}</td></tr>`).join('')
            + nonElig.map((r, i) => `<tr class="ne"><td class="c">${elig.length + i + 1}</td><td>${esc(r.name)}</td><td class="c">${esc(r.type)}</td>
            <td class="n">${QTY(r.units)}</td><td class="n">${A2(r.nav)}</td><td class="n">${A2(r.mv)}</td>
            <td class="c">–</td><td class="n">0</td>${cfg.rules ? '<td class="c">–</td>' : ''}<td class="n">0</td>${cfg.perRow ? '<td class="c">–</td>' : ''}<td class="n">–</td><td class="n">–</td></tr>`).join('')}</tbody>
          <tfoot><tr><td></td><td>Total</td><td></td><td class="n">${QTY(rows.reduce((v, r) => v + r.units, 0))}</td><td></td>
            <td class="n b">${A2(total)}</td><td></td><td class="n">${CL(limit)}</td>${cfg.rules ? '<td class="c">100%</td>' : ''}<td class="n b">${CL(usedTot)}</td>${cfg.perRow ? '<td class="c">' + (want ? '100%' : '–') + '</td>' : ''}
            <td class="n">${QTY(unitsTot)}</td><td class="n">${A2(valueTot)}</td></tr></tfoot>
        </table></div>
        <p class="calc-note">${cfg.note}</p>`;
      marks(out);
    }

    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    f.querySelector('.elig-add').addEventListener('click', () => addRow());
    f.querySelector('.elig-sample').addEventListener('click', () => {
      body.innerHTML = ''; cfg.sample.forEach(addRow); sync();
    });
    f.addEventListener('input', sync);
    f.addEventListener('change', sync);
    f.addEventListener('click', (e) => {
      const x = e.target.closest('.e-x');
      if (x) { x.closest('tr').remove(); sync(); }
    });
    if (cfg.perRow) {                                  // click the column to start typing (DISC-670)
      f.addEventListener('focusin', (e) => {
        const w = e.target.closest ? e.target.closest('.e-want') : null;
        if (!w || !w.readOnly || !seg) return;
        const b = seg.querySelector('[data-mode="row"]');
        if (b && !b.classList.contains('on')) {
          seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
          sync();
          setTimeout(() => { w.focus(); w.select(); }, 0);
        }
      });
    }
    if (seg) {
      seg.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
        if (b.dataset.mode === 'row') f.querySelector('[name="want"]').value = '';
        sync();
      });
    }
    f.addEventListener('submit', (e) => { e.preventDefault(); render(); });
    cfg.sample.forEach(addRow);
    sync();
  }

  /* the three calculators sit on one page, behind the tabs at the top (DISC-663 / 664) */
  function tabsInit() {
    const bar = document.querySelector('.calc-tabs');
    if (!bar || bar.dataset.ready) return;
    bar.dataset.ready = '1';
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('.calc-tab');
      if (!b) return;
      bar.querySelectorAll('.calc-tab').forEach((x) => x.classList.toggle('on', x === b));
      document.querySelectorAll('.calc-pane').forEach((p) => p.classList.toggle('on', p.dataset.pane === b.dataset.pane));
    });
  }

  const boot = () => { init(); tabsInit(); pledgeInit(MF_CFG); pledgeInit(LAS_CFG); marks(); };
  window.LAMFCalc = { init: boot, schedule, toDay, toISO };
  if (document.readyState !== 'loading') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
