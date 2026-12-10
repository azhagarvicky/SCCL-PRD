/* LAMF LOS – revamped customer journey (DISC-627). Source file.
   The live journey takes the customer through ~24 numbered stages. This is the same application end to end,
   with the steps merged so that nothing is asked twice and each screen is one decision:

     R1  Start                 landing + mobile number + OTP            (live 01 – 03)
     R2  Your details          PAN, DOB and the MF Central consent      (live 04 – 05)
     R3  Fetching              MF Central and the BRE, one progress     (live 06 – 11)
     R4  Your offer            credit limit, loan amount and the funds  (live 12 – 13.6)
     R5  Review                summary, charges and the pledge consent  (live 14)
     R6  Verify                email, PAN, Aadhaar, photo, bank, details (live 16.1 – 17)
     R7  Pledge and sign       pledge OTP, agreement e-sign, e-mandate  (live 18 – 22)
     R8  Submitted             confirmation                             (live 23)
     R9  Your loans            the customer's dashboard                 (live 24)

   24 stages become 9 screens. The data, the BRE and every calculation are the live ones – this file only
   re-arranges what the customer is asked and when, so the two journeys can be compared side by side.
   All CSS classes carry the nj- prefix (DISC-626: a new global class must not collide with another page). */
(function () {
  const L = window.LAMF; if (!L) return;
  const { header, img, rs, inr, AMT, UNITS, LIMIT, ICON, FUNDS, PORTFOLIO, CUSTOMER, OTP_RULES } = L;
  const T = {};

  const SCREENS = [
    'R1) Revamp – Start',
    'R2) Revamp – Your details',
    'R3) Revamp – Fetching your portfolio',
    'R4) Revamp – Your offer',
    'R5) Revamp – Review and confirm',
    'R6) Revamp – Verify yourself',
    'R7) Revamp – Pledge and sign',
    'R8) Revamp – Application submitted',
    'R9) Revamp – Your loans',
  ];
  const S = SCREENS.reduce((a, n, i) => (a['r' + (i + 1)] = n, a), {});

  /* ---------- shared chrome ---------- */
  const STEPS = ['Start', 'Your offer', 'Verify', 'Sign'];
  const bar = (active) => `<div class="nj-steps">${STEPS.map((t, i) =>
    `<span class="${i + 1 < active ? 'done' : i + 1 === active ? 'on' : ''}"><i>${i + 1 < active ? ICON.check : i + 1}</i><b>${t}</b></span>`).join('')}</div>`;
  const page = (step, inner, cls = '') => `${header('app')}${step ? bar(step) : ''}<main class="nj ${cls}">${inner}</main>`;
  const cta = (label, action, off) => `<button class="nj-cta${off ? ' off' : ''}" data-cta="${action}"${off ? ' aria-disabled="true"' : ''}>${label}</button>`;
  const field = (id, label, extra = '') => `<label class="nj-f"><span>${label}</span><input id="${id}" ${extra}></label>`;
  const note = (t) => `<p class="nj-note">${t}</p>`;

  /* ---------- R1  Start: landing, mobile number and OTP on one screen ---------- */
  T.start = () => page(1, `
    <div class="nj-hero">
      <h1>Loan Against Mutual Funds</h1>
      <p>Borrow against the mutual funds you already hold. Your units stay invested and keep earning – you pay interest only on what you withdraw.</p>
      <ul class="nj-pts"><li>Up to <b>75%</b> of your eligible portfolio</li><li>Interest from <b>11% p.a.</b></li><li>Money in your account the same day</li></ul>
    </div>
    <div class="nj-card">
      <h2>Start in a minute</h2>
      ${field('nj-mob', 'Mobile number linked to your mutual funds', 'type="tel" inputmode="numeric" maxlength="10" placeholder="10 digit mobile number"')}
      <div class="nj-otp" hidden>
        ${field('nj-otp', 'Enter the OTP', 'type="tel" inputmode="numeric" maxlength="6" placeholder="6 digit OTP"')}
        <p class="nj-hint">OTP sent to <b id="nj-mobm"></b> · <a class="nj-link" data-cta="resend">Resend</a></p>
        <p class="nj-hint nj-demo">Prototype: use OTP <b>${OTP_RULES.demoOtp}</b></p>
      </div>
      <p class="nj-err" id="nj-e1" role="alert"></p>
      ${cta('Continue', 'start', true)}
      ${note('By continuing you agree to the Terms of Use and the Privacy Policy.')}
    </div>`, 'nj-2col');

  /* ---------- R2  Your details: PAN, DOB and the MF Central consent together ---------- */
  T.details = () => page(1, `
    <div class="nj-card nj-mid">
      <h2>Your details</h2>
      <p class="nj-sub">We need your PAN to find the mutual funds held against it.</p>
      ${field('nj-pan', 'PAN', 'maxlength="10" placeholder="ABCDE1234F" style="text-transform:uppercase"')}
      ${field('nj-dob', 'Date of birth', 'placeholder="DD/MM/YYYY" maxlength="10" inputmode="numeric"')}
      <label class="nj-chk"><input type="checkbox" id="nj-con"><span>I allow Shriram Credit to fetch my mutual fund portfolio from <b>MF Central</b> and to run a credit check. The units stay in my name.</span></label>
      <p class="nj-err" id="nj-e2" role="alert"></p>
      ${cta('Fetch my portfolio', 'fetch', true)}
      ${note('MF Central is the registrars’ own platform (CAMS and KFintech). You will be asked for an OTP there.')}
    </div>`);

  /* ---------- R3  Fetching: MF Central, the BRE and the offer in one progress screen ---------- */
  const STAGES = ['Connecting to MF Central', 'Reading your mutual fund holdings', 'Checking each fund against our approved list',
    'Working out your credit limit', 'Preparing your offer'];
  T.fetching = () => page(1, `
    <div class="nj-card nj-mid nj-fetch">
      <h2>Getting your portfolio</h2>
      <p class="nj-sub">This takes a few seconds. Please do not close this window.</p>
      <ul class="nj-prog">${STAGES.map((t, i) => `<li data-i="${i}"><i></i><span>${t}</span></li>`).join('')}</ul>
    </div>`);

  /* ---------- R4  Your offer: credit limit, loan amount and fund selection on one screen ---------- */
  const fundRow = (f) => `
    <li class="nj-fund${f.ne ? ' ne' : ''}" data-id="${f.id}" data-max="${String(f.cl).replace(/,/g, '')}">
      <label><input type="checkbox" ${f.ne ? 'disabled' : ''}>
        <span class="nj-fn">${img('funds/' + f.ico + '.png')}<span class="nj-ft"><b>${f.name}</b>
          <em>${UNITS(f.units)} units · ${rs(AMT(f.value))}${f.ne ? ' · not eligible' : ' · up to ' + rs(LIMIT(f.cl))}</em></span></span></label>
      <span class="nj-fv">${f.ne ? '–' : rs(LIMIT(f.cl))}</span></li>`;
  T.offer = () => page(2, `
    <div class="nj-offer">
      <div class="nj-card nj-lim">
        <span class="nj-cap">You can borrow up to</span>
        <h2 id="nj-amt">${rs(PORTFOLIO.creditLimit)}</h2>
        <input type="range" id="nj-range" min="10000" max="${String(PORTFOLIO.creditLimit).replace(/,/g, '')}" step="100" value="${String(PORTFOLIO.creditLimit).replace(/,/g, '')}">
        <div class="nj-mm"><span>${rs('10,000')}</span><span id="nj-max">${rs(PORTFOLIO.creditLimit)}</span></div>
        <dl class="nj-terms"><div><dt>Interest</dt><dd>${PORTFOLIO.interest}</dd></div>
          <div><dt>Tenure</dt><dd>${PORTFOLIO.tenure} months</dd></div>
          <div><dt>Processing fee</dt><dd id="nj-fee">${rs(PORTFOLIO.fee)}</dd></div></dl>
        ${note('Interest is charged only on what you actually withdraw.')}
      </div>
      <div class="nj-card nj-funds">
        <h3>Funds to pledge <span id="nj-fc"></span></h3>
        <p class="nj-sub">All eligible funds are selected. Untick any you would rather keep free.</p>
        <ul class="nj-flist">${FUNDS.map(fundRow).join('')}</ul>
      </div>
    </div>
    <div class="nj-foot"><div><span>Loan amount</span><b id="nj-foot-amt">${rs(PORTFOLIO.creditLimit)}</b></div>${cta('Continue', 'review')}</div>`, 'nj-wide');

  /* ---------- R5  Review and confirm ---------- */
  T.review = () => page(2, `
    <div class="nj-card nj-mid">
      <h2>Review your loan</h2>
      <dl class="nj-rows" id="nj-sum"></dl>
      <label class="nj-chk"><input type="checkbox" id="nj-con2"><span>I have read the Key Fact Statement and agree to pledge the selected mutual fund units as security for this loan.</span></label>
      <p class="nj-err" id="nj-e5" role="alert"></p>
      ${cta('Agree and continue', 'verify', true)}
      ${note('Nothing is pledged yet. You will confirm the pledge with an OTP after the checks below.')}
    </div>`);

  /* ---------- R6  Verify yourself: the five KYC checks as one list ---------- */
  const CHECKS = [
    ['email', 'Email address', 'We send the sanction letter and statements here', CUSTOMER.email],
    ['pan', 'PAN', 'Verified from the income tax records', CUSTOMER.pan],
    ['aadhaar', 'Aadhaar', 'Through DigiLocker – takes about a minute', 'Not started'],
    ['photo', 'Live photo', 'A quick selfie to match your Aadhaar photo', 'Not started'],
    ['bank', 'Bank account', 'Where the money is sent and the EMI is collected', 'Not started'],
  ];
  T.verify = () => page(3, `
    <div class="nj-card nj-mid">
      <h2>Verify yourself</h2>
      <p class="nj-sub">Five quick checks. Start any one – the rest can follow in any order.</p>
      <ul class="nj-checks">${CHECKS.map(([k, t, s, v]) => `
        <li data-k="${k}"><span class="nj-ci"></span>
          <div><b>${t}</b><em>${s}</em><small>${v}</small></div>
          <button type="button" class="nj-go">Start</button></li>`).join('')}</ul>
      <p class="nj-err" id="nj-e6" role="alert"></p>
      ${cta('Continue', 'sign', true)}
    </div>`);

  /* ---------- R7  Pledge and sign: pledge OTP, agreement and e-mandate together ---------- */
  T.sign = () => page(4, `
    <div class="nj-card nj-mid">
      <h2>Pledge and sign</h2>
      <p class="nj-sub">Three confirmations, one after the other.</p>
      <ol class="nj-sign">
        <li data-k="pledge"><div><b>Pledge your units</b><em>An OTP from the registrar marks the lien on the selected funds</em></div><button type="button" class="nj-go">Send OTP</button></li>
        <li data-k="agree"><div><b>Sign the loan agreement</b><em>Aadhaar e-sign through the signing partner</em></div><button type="button" class="nj-go">Sign</button></li>
        <li data-k="mandate"><div><b>Set up the e-mandate</b><em>NPCI auto-debit for the monthly interest</em></div><button type="button" class="nj-go">Set up</button></li>
      </ol>
      <p class="nj-err" id="nj-e7" role="alert"></p>
      ${cta('Submit application', 'submit', true)}
    </div>`);

  /* ---------- R8  Submitted ---------- */
  T.submitted = () => page(4, `
    <div class="nj-card nj-mid nj-done">
      <span class="nj-tick">${ICON.check}</span>
      <h2>Your loan is submitted</h2>
      <p class="nj-sub">We are opening your loan account. You will get an SMS and an email the moment the limit is live – usually within a few minutes.</p>
      <dl class="nj-rows" id="nj-sum2"></dl>
      ${cta('Go to my loans', 'loans')}
    </div>`);

  /* ---------- R9  Your loans ---------- */
  T.loans = () => page(0, `
    <div class="nj-card nj-mid">
      <h2>Your loans</h2>
      <div class="nj-loan">
        <div><span>Available to withdraw</span><b id="nj-av"></b></div>
        <div><span>Outstanding</span><b>${rs('0')}</b></div>
        <div><span>Interest</span><b>${PORTFOLIO.interest}</b></div>
      </div>
      <div class="nj-acts">${cta('Withdraw money', 'withdraw')}<button class="nj-cta ghost" data-cta="statement">View statement</button></div>
      ${note('You are charged interest only on the amount you withdraw, from the day you withdraw it.')}
    </div>`);

  /* ================= flow and behaviour =================================================================
     The revamp screens are registered with the main engine, so the CTA → next screen wiring, the screen
     list and the Prev / Next bar all work exactly as they do for the live journey. */
  L.SCREENS.push(...SCREENS);
  const go = L.go, F = L.FLOW, B = L.BEHAVIOUR;
  F[S.r2] = { fetch: S.r3 };
  F[S.r4] = { review: S.r5 };
  F[S.r5] = { verify: S.r6 };
  F[S.r6] = { sign: S.r7 };
  F[S.r7] = { submit: S.r8 };
  F[S.r8] = { loans: S.r9 };

  const $ = (q) => document.querySelector(q);
  const num = (v) => Number(String(v).replace(/[^\d]/g, '')) || 0;
  const KEY = 'nj.loan', PKEY = 'nj.pledge';
  const setLoan = (v, p) => { try { sessionStorage.setItem(KEY, String(v)); sessionStorage.setItem(PKEY, String(p)); } catch (e) {} };
  const getLoan = () => { try { return Number(sessionStorage.getItem(KEY)) || num(PORTFOLIO.creditLimit); } catch (e) { return num(PORTFOLIO.creditLimit); } };
  const getPledge = () => { try { return Number(sessionStorage.getItem(PKEY)) || 0; } catch (e) { return 0; } };
  // a CTA is live only when the screen says so; the off class carries the not-allowed cursor (standing rule)
  const arm = (btn, ok) => { if (!btn) return; btn.classList.toggle('off', !ok); btn.setAttribute('aria-disabled', String(!ok)); };

  /* R1 – mobile, then the OTP on the same screen */
  B[S.r1] = () => {
    const mob = $('#nj-mob'), box = $('.nj-otp'), otp = $('#nj-otp'), btn = $('[data-cta="start"]'), err = $('#nj-e1');
    let stage = 1;
    const sync = () => arm(btn, stage === 1 ? mob.value.length === 10 : otp.value.length === 6);
    const clean = (el) => { el.value = el.value.replace(/\D/g, ''); err.textContent = ''; sync(); };
    mob.oninput = () => clean(mob); otp.oninput = () => clean(otp);
    btn.onclick = () => {
      if (btn.classList.contains('off')) return;
      if (stage === 1) {
        stage = 2; box.hidden = false; btn.textContent = 'Verify and continue';
        $('#nj-mobm').textContent = '+91 ' + mob.value.replace(/^(\d{2})\d{4}(\d{4})$/, '$1XXXX$2');
        otp.focus(); sync(); return;
      }
      if (otp.value !== OTP_RULES.demoOtp) { err.textContent = 'Incorrect OTP. Please try again.'; return; }
      go(S.r2);
    };
    const rs2 = $('[data-cta="resend"]'); if (rs2) rs2.onclick = () => { err.textContent = ''; otp.value = ''; sync(); };
    sync();
  };

  /* R2 – PAN, date of birth and the consent */
  B[S.r2] = () => {
    const pan = $('#nj-pan'), dob = $('#nj-dob'), con = $('#nj-con'), btn = $('[data-cta="fetch"]'), err = $('#nj-e2');
    const okPan = () => /^[A-Z]{5}\d{4}[A-Z]$/.test(pan.value.toUpperCase());
    const sync = () => arm(btn, okPan() && /^\d{2}\/\d{2}\/\d{4}$/.test(dob.value) && con.checked);
    pan.oninput = () => { pan.value = pan.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); err.textContent = ''; sync(); };
    dob.oninput = () => {                                   // DD/MM/YYYY typed without the slashes
      const d = dob.value.replace(/\D/g, '').slice(0, 8);
      dob.value = d.length > 4 ? d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4) : d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
      err.textContent = ''; sync();
    };
    con.onchange = sync;
    btn.onclick = (e) => { if (btn.classList.contains('off')) { e.preventDefault(); e.stopImmediatePropagation(); } };
    sync();
  };

  /* R3 – the progress list ticks itself off, then the offer */
  B[S.r3] = () => {
    const li = [...document.querySelectorAll('.nj-prog li')];
    li.forEach((el, i) => setTimeout(() => {
      li.forEach((o, j) => o.classList.toggle('on', j === i));
      if (i) li[i - 1].classList.add('done');
      if (i === li.length - 1) setTimeout(() => { el.classList.add('done'); go(S.r4); }, 900);
    }, 700 * i));
  };

  /* R4 – the slider, the fee and the fund list all move together */
  B[S.r4] = () => {
    const range = $('#nj-range'), amt = $('#nj-amt'), foot = $('#nj-foot-amt'), fee = $('#nj-fee'), fc = $('#nj-fc');
    const boxes = [...document.querySelectorAll('.nj-fund:not(.ne) input')];
    boxes.forEach((b) => { b.checked = true; });
    const cap = () => boxes.reduce((a, b) => a + (b.checked ? num(b.closest('.nj-fund').dataset.max) : 0), 0);
    // Pledge value = the market value of the units pledged. At the cap that is the current value of every selected
    // fund; below the cap the prototype scales it by the same ratio (the live rule is per fund, DISC-614).
    const mktOf = (el) => { const f = FUNDS.find((x) => x.id === el.closest('.nj-fund').dataset.id); return f ? num(String(f.value).split('.')[0]) + (Number(String(f.value).replace(/,/g, '').split('.')[1] || 0) / 100) : 0; };
    const mkt = () => boxes.reduce((a, b) => a + (b.checked ? mktOf(b) : 0), 0);
    // the knob can only sit on a multiple of ₹100, so it is positioned from the floored value while the
    // amount itself stays exact – the cap is the sum of the selected funds' limits (as the live journey, DISC-607)
    let cur = cap();
    const paint = () => {
      const max = Math.max(10000, cap());
      if (cur > max) cur = max;
      range.max = max; range.value = Math.floor(cur / 100) * 100;
      amt.innerHTML = rs(inr(cur)); foot.innerHTML = rs(inr(cur)); fee.innerHTML = rs(inr(L.processingFee(cur)));
      range.style.setProperty('--p', ((cur - 10000) / Math.max(1, max - 10000)) * 100 + '%');
      fc.textContent = boxes.filter((b) => b.checked).length + ' of ' + boxes.length + ' selected';
      $('#nj-max').innerHTML = rs(inr(max));
      const c = cap();
      setLoan(cur, c ? mkt() * (cur / c) : 0);
    };
    range.oninput = () => { cur = num(range.value); paint(); };
    boxes.forEach((b) => { b.onchange = () => { cur = cap(); paint(); }; });   // ticking a fund re-takes the full cap
    paint();
  };

  /* R5 – the summary is built from what was chosen on R4 */
  B[S.r5] = () => {
    const loan = getLoan(), feeV = L.processingFee(loan), pledge = getPledge() || loan / 0.75;
    const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    $('#nj-sum').innerHTML = row('Loan amount', rs(inr(loan))) + row('Pledge value', rs(AMT(pledge)))
      + row('Interest rate', PORTFOLIO.interest) + row('Monthly interest', rs(AMT(loan * 11 / 100 / 12)))
      + row('Tenure', PORTFOLIO.tenure + ' months') + row('Processing fee', rs(inr(feeV)) + ' + GST')
      + row('Repayment', 'Interest only, 5th of every month');
    const con = $('#nj-con2'), btn = $('[data-cta="verify"]');
    con.onchange = () => arm(btn, con.checked);
    btn.onclick = (e) => { if (btn.classList.contains('off')) { e.preventDefault(); e.stopImmediatePropagation(); } };
  };

  /* R6 and R7 – a list of steps; the CTA opens only when every one is done */
  const checklist = (sel, ctaSel, label) => () => {
    const items = [...document.querySelectorAll(sel + ' li')], btn = document.querySelector(ctaSel);
    const sync = () => arm(btn, items.every((x) => x.classList.contains('done')));
    items.forEach((x) => {
      const b = x.querySelector('.nj-go');
      b.onclick = () => {
        x.classList.add('done'); b.textContent = label; b.disabled = true;
        const small = x.querySelector('small'); if (small) small.textContent = 'Done';
        sync();
      };
    });
    btn.onclick = (e) => { if (btn.classList.contains('off')) { e.preventDefault(); e.stopImmediatePropagation(); } };
    sync();
  };
  B[S.r6] = checklist('.nj-checks', '[data-cta="sign"]', 'Done');
  B[S.r7] = checklist('.nj-sign', '[data-cta="submit"]', 'Done');

  /* R8 and R9 */
  B[S.r8] = () => {
    const loan = getLoan(), row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    $('#nj-sum2').innerHTML = row('Loan amount', rs(inr(loan))) + row('Interest rate', PORTFOLIO.interest)
      + row('Application number', 'SCCLMF' + new Date().getFullYear() + '1000102');
  };
  B[S.r9] = () => { const el = $('#nj-av'); if (el) el.innerHTML = rs(inr(getLoan())); };

  window.REVAMP = { T, SCREENS, S };
})();
