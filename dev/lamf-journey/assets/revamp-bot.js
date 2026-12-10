/* LAMF LOS – the assistant built into the revamped journey (DISC-628). Source file.

   The revamp is not only a shorter journey: every screen carries a help bot, so a customer who is unsure
   never has to leave the page or call the branch. It is deliberately a *scripted* assistant, not a language
   model – every answer is written here and reviewed, and it answers from the customer's own live figures
   (their credit limit, their funds, the LTV of each category, the fee slab that applies to them).

   Three parts:
     1. a launcher on every revamp screen, with a one-line nudge the first time a screen is opened;
     2. suggested questions that change with the screen – what people actually ask at that point;
     3. a free-text box that matches on keywords, and falls back to the contact details.

   Classes and ids use the njb- prefix (DISC-626 / DISC-627: rv- belongs to the review Comments panel and
   calc- to the Calculator – a new global class must carry a prefix nothing else uses). */
(function () {
  const L = window.LAMF, R = window.REVAMP; if (!L || !R) return;
  const { rs, inr, AMT, LIMIT, UNITS, FUNDS, PORTFOLIO, ICON } = L;
  const S = R.S;

  const money = (v) => rs(inr(v));
  const num = (v) => Number(String(v).replace(/[^\d.]/g, '')) || 0;
  const eligible = FUNDS.filter((f) => !f.ne), notEl = FUNDS.filter((f) => f.ne);
  const loan = () => { try { return Number(sessionStorage.getItem('nj.loan')) || num(PORTFOLIO.creditLimit); } catch (e) { return num(PORTFOLIO.creditLimit); } };

  /* ---------- what the assistant knows -------------------------------------------------------------
     Each entry: id, the chip label, the words that pick it out of free text, and the answer.
     An answer may end with { go: 'screen name' } chips so the customer can act on it straight away. */
  const KB = [
    { id: 'what', q: 'What is this loan?', keys: ['what is this loan', 'what is the loan', 'about this loan', 'how does it work', 'how does this work', 'explain the loan', 'lamf', 'loan against mutual'],
      a: () => `A <b>Loan Against Mutual Funds</b> is an overdraft secured by the units you already hold.
        Your units are <b>pledged, not sold</b> – they stay in your name and keep earning. You draw what you need from
        the limit and pay interest only on what you have drawn.` },
    { id: 'limit', q: 'How is my limit worked out?', keys: ['limit', 'how much can i', 'how much do i get', 'eligib', 'calculat', 'borrow'],
      a: () => `We take every fund in your portfolio, keep the ones on our approved list, and apply the LTV of each
        fund's category:<ul><li>Equity funds – <b>45%</b> of their value</li><li>Debt funds – <b>75%</b> of their value</li></ul>
        Adding those up gives your limit of <b>${money(num(PORTFOLIO.creditLimit))}</b>, from
        ${eligible.length} eligible funds worth ${rs(PORTFOLIO.eligible)}.` },
    { id: 'notel', q: 'Why is a fund not eligible?', keys: ['not eligible', 'ineligib', 'greyed', 'why cant i pledge', 'excluded'],
      a: () => `${notEl.length} of your ${FUNDS.length} funds cannot be pledged. A fund is left out when it is not on
        the lender-approved list – usually international or sector funds, where the value moves too sharply to lend against.
        Yours are:<ul>${notEl.map((f) => `<li>${f.name}</li>`).join('')}</ul>They stay untouched and you keep them in full.` },
    { id: 'ltv', q: 'What does LTV mean?', keys: ['ltv', 'loan to value', '45', '75', 'percentage'],
      a: () => `Loan to Value – how much we lend against ₹100 of a fund. Debt funds move slowly, so we lend <b>75%</b>;
        equity funds move more, so we lend <b>45%</b>. The gap is the cushion that keeps your loan safe if markets fall.` },
    { id: 'interest', q: 'What will the interest cost me?', keys: ['interest', 'rate', 'emi', 'monthly', 'cost', 'charge'],
      a: () => `The rate is <b>${PORTFOLIO.interest}</b>, charged only on what you actually withdraw, from the day you
        withdraw it. On the <b>${money(loan())}</b> you have selected that is about
        <b>${rs(AMT(loan() * 11 / 100 / 12))} a month</b> if you draw the whole amount. Draw nothing and you pay nothing.` },
    { id: 'fee', q: 'What are the charges?', keys: ['fee', 'charges', 'processing', 'stamp', 'gst', 'hidden'],
      a: () => `One <b>processing fee</b> of ${money(L.processingFee(loan()))} + GST on your limit, and it already
        includes lien marking, lien removal and stamp duty. The rate depends on the amount:
        <ul><li>Below ₹1,50,000 – ₹1,499 flat</li><li>₹1,50,000 to ₹10,00,000 – 1%</li>
        <li>Above ₹10,00,000 to ₹50,00,000 – 0.8%</li><li>Above ₹50,00,000 – 0.5%</li></ul>There is nothing else.` },
    { id: 'units', q: 'Do I lose my units?', keys: ['lose', 'sold', 'sell', 'my units', 'ownership', 'dividend', 'return'],
      a: () => `No. A <b>lien</b> is marked on the units with the registrar – they stay in your folio, in your name, and
        keep earning returns and dividends. You cannot redeem the pledged units while the loan is open. Repay, and the
        lien is removed, usually the same day.` },
    { id: 'pledge', q: 'What happens when I pledge?', keys: ['pledge', 'lien', 'mark', 'registrar', 'otp'],
      a: () => `The registrar (CAMS or KFintech) sends an OTP to the mobile number registered against your folio.
        Entering it marks the lien on the funds you chose. It is done in seconds and you will get a confirmation from
        the registrar as well as from us.` },
    { id: 'kyc', q: 'Why do you need my PAN and Aadhaar?', keys: ['pan', 'aadhaar', 'kyc', 'document', 'privacy', 'safe', 'data', 'digilocker'],
      a: () => `RBI rules require a lender to verify who you are. Your PAN finds the mutual funds held against it, and
        your Aadhaar is read from <b>DigiLocker</b> – the government's own wallet – so you never have to upload or post a
        document. We only receive the fields you tick, and we never see your DigiLocker password or your Aadhaar OTP.` },
    { id: 'time', q: 'How long does this take?', keys: ['how long', 'time', 'quick', 'fast', 'when will i get', 'disburse'],
      a: () => `About ten minutes end to end if your KYC is in order – and this journey has it in
        <b>${R.SCREENS.length} steps</b>. Once the pledge and the agreement are done, the limit is live and money reaches
        your bank the same day.` },
    { id: 'repay', q: 'How do I repay?', keys: ['repay', 'prepay', 'foreclos', 'part payment', 'close', 'penalty'],
      a: () => `Interest is collected by auto-debit on the <b>5th of every month</b>. The principal you repay whenever you
        like – in part or in full – with <b>no prepayment charge</b>. When the balance is nil you can close the loan and the
        lien is removed.` },
    { id: 'market', q: 'What if the market falls?', keys: ['market', 'fall', 'drop', 'margin', 'shortfall', 'risk'],
      a: () => `We track the value of the pledged units. If it falls far enough that your drawn amount breaches the agreed
        LTV, we send a <b>margin call</b> – you then either repay part of the loan or pledge more units. The 45% and 75%
        limits exist to make that rare.` },
    { id: 'next', q: 'What do I do now?', keys: ['what do i do', 'what should i do', 'what next', 'next step', 'now what', 'how do i proceed', 'proceed', 'continue', 'how to', 'what i need to do', 'what need to do', 'help me with this page', 'guide'],
      a: function () { return stepHtml(this._screen, 'next'); } },
    { id: 'error', q: 'What is the error?', keys: ['error', 'wrong', 'problem', 'not working', 'doesnt work', "doesn't work", 'stuck', 'blocked', 'disabled', 'grey', 'why cant', "why can't", 'cannot continue', 'not able', 'issue', 'fix', 'invalid'],
      a: function () { return stepHtml(this._screen, 'error'); } },
    { id: 'human', q: 'I want to talk to someone', keys: ['human', 'agent', 'call', 'phone', 'contact', 'branch', 'help me'],
      a: () => `Of course. Call us on <b>1800-410-5988</b>, Monday to Saturday, 9am to 7pm, or write to
        <b>lamf@shriramcredit.in</b>. If you are in the middle of an application, quote your mobile number and we will
        pick it up where you left it – nothing you have entered is lost.` },
  ];
  const BY_ID = KB.reduce((a, x) => (a[x.id] = x, a), {});

  /* ---------- what the assistant offers on each screen ---------- */
  const ON = {
    [S.r1]: { tip: 'New to this? Ask me anything – I am here on every step.', chips: ['what', 'time', 'units'] },
    [S.r2]: { tip: 'Wondering why we ask for your PAN?', chips: ['kyc', 'what', 'human'] },
    [S.r4]: { tip: 'I can explain how your limit was worked out.', chips: ['limit', 'notel', 'ltv', 'interest'] },
    [S.r5]: { tip: 'Check the charges before you agree – ask me.', chips: ['fee', 'interest', 'repay'] },
    [S.r6]: { tip: 'Your documents come from DigiLocker – nothing to upload.', chips: ['kyc', 'time', 'human'] },
    [S.r7]: { tip: 'Pledging marks a lien. Your units are not sold.', chips: ['pledge', 'units', 'market'] },
    [S.r8]: { tip: 'Anything you would like to know about repayment?', chips: ['repay', 'interest', 'human'] },
    [S.r9]: { tip: 'Draw only what you need – interest follows what you draw.', chips: ['interest', 'repay', 'market'] },
  };
  const DEFAULT = { tip: 'Need a hand?', chips: ['what', 'limit', 'human'] };

  /* ---------- the panel ---------- */
  /* ---------- reading the screen: what to do now, and what is wrong (DISC-632) --------------------
     The two questions a customer actually asks are "what do I do now?" and "what is this error?".
     Both are answered from the live screen, in plain words, as one instruction – and the field it is
     about is highlighted so there is nothing to hunt for.
     Each screen returns { do, why, next, el } for the one thing that is still missing, or null when
     the page is complete. */
  const val = (id) => { const e = document.getElementById(id); return e ? e.value : ''; };
  const STEP = {
    [S.r1]: () => {
      const box = document.querySelector('.nj-otp');
      if (box && !box.hidden) {
        const o = val('nj-otp');
        if (o.length !== 6) return { do: 'Please enter the 6 digit OTP we sent to your mobile, then tap <b>Verify and continue</b>.',
          why: o ? 'You have typed ' + o.length + ' digit' + (o.length === 1 ? '' : 's') + ' so far.' : 'The OTP box is still empty.',
          next: 'If the message has not come, tap Resend.', el: '#nj-otp' };
        return null;
      }
      const m = val('nj-mob');
      if (m.length !== 10) return { do: 'Please enter your valid 10 digit mobile number and tap the <b>Continue</b> button.',
        why: m ? 'You have typed ' + m.length + ' digit' + (m.length === 1 ? '' : 's') + '; a mobile number has 10.'
               : 'Use the number that is registered with your mutual funds.',
        next: 'We will send you an OTP on that number.', el: '#nj-mob' };
      return null;
    },
    [S.r2]: () => {
      const pan = val('nj-pan'), dob = val('nj-dob'), con = document.getElementById('nj-con');
      if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan.toUpperCase()))
        return { do: 'Please enter your 10 character PAN, exactly as printed on your PAN card.',
          why: pan ? 'A PAN looks like ABCDE1234F – five letters, four numbers, one letter. Yours reads ' + esc(pan) + '.'
                   : 'Your mutual funds are held against your PAN, so we need it to find them.',
          next: 'Your date of birth comes next.', el: '#nj-pan' };
      if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dob))
        return { do: 'Please enter your date of birth as DD/MM/YYYY.',
          why: 'Just type the 8 numbers – the slashes appear on their own.',
          next: 'Then tick the box below it.', el: '#nj-dob' };
      if (con && !con.checked)
        return { do: 'Please tick the box to allow us to fetch your portfolio, then tap <b>Fetch my portfolio</b>.',
          why: 'We are allowed to look up your mutual funds only after you say yes.',
          next: 'Fetching takes a few seconds.', el: '#nj-con' };
      return null;
    },
    [S.r5]: () => {
      const c = document.getElementById('nj-con2');
      return c && !c.checked ? { do: 'Please tick the box to agree, then tap <b>Agree and continue</b>.',
        why: 'The tick confirms that you agree to pledge the funds you selected.',
        next: 'Next are the five quick checks.', el: '#nj-con2' } : null;
    },
    [S.r6]: () => {
      const left = [...document.querySelectorAll('.nj-checks li')].filter((x) => !x.classList.contains('done'));
      return left.length ? { do: 'Please tap <b>Start</b> on each check that is still open, then tap <b>Continue</b>.',
        why: 'Still to do: ' + left.map((x) => x.querySelector('b').textContent).join(', ') + '.',
        next: 'You can do them in any order.', el: '.nj-checks li:not(.done)' } : null;
    },
    [S.r7]: () => {
      const left = [...document.querySelectorAll('.nj-sign li')].filter((x) => !x.classList.contains('done'));
      return left.length ? { do: 'Please finish the steps in the list, then tap <b>Submit application</b>.',
        why: 'Still to do: ' + left.map((x) => x.querySelector('b').textContent).join(', ') + '.',
        next: 'Each one takes a few seconds.', el: '.nj-sign li:not(.done)' } : null;
    },
  };
  // what each screen is for, when nothing is missing
  const DONE_STEP = {
    [S.r4]: { do: 'Choose how much you want, then tap <b>Continue</b>.', why: 'Drag the slider, or untick any fund you would rather keep free.', next: 'You will see the full summary next.' },
    [S.r8]: { do: 'Your application is submitted – nothing more to do.', why: 'We are opening your loan account now.', next: 'Tap Go to my loans to see it.' },
    [S.r9]: { do: 'Tap <b>Withdraw money</b> when you need funds.', why: 'Interest starts only on what you withdraw.', next: 'Nothing is charged until then.' },
  };
  const liveError = () => {
    const el = [...document.querySelectorAll('.nj-err')].find((e) => e.textContent.trim());
    return el ? el.textContent.trim() : '';
  };
  const ERR_HELP = {
    'Incorrect OTP. Please try again.': {
      do: 'The OTP does not match. Please check the message again and enter the latest 6 digits.',
      why: 'A digit is wrong, or an older OTP was typed – a new OTP replaces the old one.',
      next: 'No message? Tap Resend and wait a few seconds.', el: '#nj-otp' },
  };
  // highlight the field the customer has to act on, so it cannot be missed
  const point = (sel) => {
    if (!sel) return;
    const el = document.querySelector(sel); if (!el) return;
    document.querySelectorAll('.njb-point').forEach((x) => x.classList.remove('njb-point'));
    el.classList.add('njb-point');
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {}
    setTimeout(() => el.classList.remove('njb-point'), 6000);
  };
  const diagnose = (screen) => {
    const msg = liveError();
    if (msg) {
      const h = ERR_HELP[msg] || { do: 'Please correct the field the message points at and try again.',
        why: 'The screen is showing: “' + esc(msg) + '”.', next: 'The button opens as soon as it is right.' };
      return Object.assign({ head: 'The screen is showing: “' + esc(msg) + '”' }, h);
    }
    const miss = (STEP[screen] || (() => null))();
    if (miss) return miss;
    if (DONE_STEP[screen]) return DONE_STEP[screen];
    const cta = document.querySelector('.nj-cta:not(.ghost)');
    return { do: cta ? 'Everything on this page is filled in – tap <b>' + cta.textContent.trim() + '</b>.' : 'Nothing is pending on this page.',
      why: 'No error is showing.', next: 'You can carry on.' };
  };
  const stepHtml = (screen, lead) => {
    const d = diagnose(screen);
    point(d.el);
    return (d.head && lead === 'error' ? `<b>${d.head}</b>` : '')
      + `<p class="njb-do">${d.do}</p>`
      + (d.why ? `<div class="njb-fix"><span>Why</span>${d.why}</div>` : '')
      + (d.next ? `<div class="njb-fix"><span>Next</span>${d.next}</div>` : '')
      + (d.el ? `<p class="njb-hl">I have highlighted it on the page for you.</p>` : '');
  };

  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let open = false;

  /* ---------- voice (DISC-632) ------------------------------------------------------------------
     Speaking out uses the browser's own speech synthesis; listening uses its speech recognition
     (Chrome and Edge; Safari and Firefox have no recognition, so the microphone is simply not shown).
     Nothing is recorded or sent anywhere – the browser does both on the device. An answer is read out
     when the customer asked by voice, or when they turn the speaker on. */
  const TTS = window.speechSynthesis;
  const STT = window.SpeechRecognition || window.webkitSpeechRecognition;
  let speakOn = false;                       // the speaker toggle in the header
  const plain = (html) => {
    const d = document.createElement('div'); d.innerHTML = html;
    d.querySelectorAll('.njb-fix span').forEach((x) => { x.textContent = x.textContent + ': '; });
    return (d.textContent || '').replace(/\s+/g, ' ').replace(/₹\s?/g, 'rupees ').trim();
  };
  const speak = (html) => {
    if (!TTS || !speakOn) return;
    try {
      TTS.cancel();
      const u = new SpeechSynthesisUtterance(plain(html));
      u.rate = 1.02; u.pitch = 1; u.lang = 'en-IN';
      const v = TTS.getVoices().find((x) => /en[-_]IN/i.test(x.lang)) || TTS.getVoices().find((x) => /^en/i.test(x.lang));
      if (v) u.voice = v;
      TTS.speak(u);
    } catch (e) {}
  };
  const stopSpeaking = () => { try { if (TTS) TTS.cancel(); } catch (e) {} };

  const mount = (screen) => {
    if (document.getElementById('njb')) return;
    const cfg = ON[screen] || DEFAULT;
    const wrap = document.createElement('div');
    wrap.id = 'njb';
    wrap.innerHTML = `
      <div class="njb-tip" id="njb-tip">${cfg.tip}<button type="button" class="njb-tipx" aria-label="Close">×</button></div>
      <button type="button" class="njb-launch" id="njb-launch" aria-label="Open the assistant" aria-expanded="false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-9 9 8.9 8.9 0 0 0 1.2 4.5L3 21l4.7-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8.5" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="15.5" cy="12" r="1.1" fill="currentColor"/></svg>
        <span>Help</span></button>
      <section class="njb-panel" id="njb-panel" role="dialog" aria-label="Shriram assistant" hidden>
        <header><span class="njb-av">S</span><div><b>Shriram Assistant</b><em>Ask by typing or by voice</em></div>
          <button type="button" class="njb-sp" id="njb-sp" aria-pressed="false" title="Read the answers out loud">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path class="njb-wave" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>
          <button type="button" class="njb-x" aria-label="Close">×</button></header>
        <div class="njb-log" id="njb-log"></div>
        <div class="njb-chips" id="njb-chips"></div>
        <form class="njb-ask" id="njb-ask">
          <button type="button" class="njb-mic" id="njb-mic" aria-label="Ask by voice" title="Ask by voice" hidden>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
          <input id="njb-in" placeholder="Ask a question…" autocomplete="off" aria-label="Ask a question">
          <button type="submit" aria-label="Send">→</button></form>
        <p class="njb-foot">Prototype assistant – scripted answers, reviewed by the product team. It never sees your OTP or your PIN.</p>
      </section>`;
    document.body.appendChild(wrap);

    const log = wrap.querySelector('#njb-log'), chips = wrap.querySelector('#njb-chips');
    const panel = wrap.querySelector('#njb-panel'), launch = wrap.querySelector('#njb-launch');
    const tip = wrap.querySelector('#njb-tip');

    const say = (who, html) => {
      const el = document.createElement('div');
      el.className = 'njb-m ' + who;
      el.innerHTML = html;
      log.appendChild(el); log.scrollTop = log.scrollHeight;
      return el;
    };
    const showChips = (ids) => {
      chips.innerHTML = ids.map((i) => `<button type="button" data-id="${i}">${BY_ID[i].q}</button>`).join('');
      chips.querySelectorAll('button').forEach((b) => { b.onclick = () => answer(BY_ID[b.dataset.id].q, b.dataset.id); });
    };
    const answer = (asked, id, byVoice) => {
      if (byVoice) { speakOn = true; const sp = wrap.querySelector('#njb-sp'); sp.classList.add('on'); sp.setAttribute('aria-pressed', 'true'); }
      say('me', esc(asked));
      const typing = say('bot njb-typing', '<i></i><i></i><i></i>');
      setTimeout(() => {
        typing.remove();
        const hit = id ? BY_ID[id] : match(asked);
        const html = hit ? hit.a.call({ _screen: screen })
          : `I am not sure about that one yet. The quickest way is to call <b>1800-410-5988</b> (Mon–Sat, 9am–7pm)
             or write to <b>lamf@shriramcredit.in</b>. You can also pick one of the questions below.`;
        say('bot', html); speak(html);
        showChips(['next'].concat((ON[screen] || DEFAULT).chips, 'error', 'human')
          .filter((v, i, a2) => a2.indexOf(v) === i && v !== (hit && hit.id)).slice(0, 4));
      }, 420);
    };
    // the longest phrase that appears wins, so “what is the error” beats a short generic key
    const match = (text) => {
      const t = ' ' + text.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
      let best = null, score = 0;
      KB.forEach((k) => {
        k.keys.forEach((w) => { if (t.indexOf(w) >= 0 && w.length > score) { score = w.length; best = k; } });
      });
      return score ? best : null;
    };

    const setOpen = (on) => {
      open = on; panel.hidden = !on; launch.setAttribute('aria-expanded', String(on));
      if (!on) stopSpeaking();
      wrap.classList.toggle('on', on); tip.hidden = true;
      if (on && !log.childElementCount) {
        say('bot', `Hello. Ask me what to do on this page and I will tell you in one line – and show you where.`
          + (STT ? ` Tap the microphone and just ask, and I will answer out loud.` : ''));
        showChips(['next'].concat(cfg.chips, 'error').filter((v, i, a) => a.indexOf(v) === i).slice(0, 4));
        setTimeout(() => wrap.querySelector('#njb-in').focus(), 60);
      }
    };
    // the speaker: read the answers out loud
    const sp = wrap.querySelector('#njb-sp');
    if (!TTS) sp.hidden = true;
    sp.onclick = () => {
      speakOn = !speakOn; sp.classList.toggle('on', speakOn); sp.setAttribute('aria-pressed', String(speakOn));
      if (!speakOn) stopSpeaking();
      else { const last = [...log.querySelectorAll('.njb-m.bot')].pop(); if (last) speak(last.innerHTML); }
    };
    // the microphone: ask by voice, and the answer comes back spoken
    const mic = wrap.querySelector('#njb-mic');
    if (STT) {
      mic.hidden = false;
      let rec = null, listening = false;
      mic.onclick = () => {
        if (listening && rec) { rec.stop(); return; }
        try { rec = new STT(); } catch (e) { return; }
        rec.lang = 'en-IN'; rec.interimResults = true; rec.maxAlternatives = 1;
        const inp = wrap.querySelector('#njb-in');
        rec.onstart = () => { listening = true; mic.classList.add('on'); inp.placeholder = 'Listening…'; stopSpeaking(); };
        rec.onresult = (e) => {
          const t = [...e.results].map((r) => r[0].transcript).join('').trim();
          inp.value = t;
          if (e.results[e.results.length - 1].isFinal && t) { rec.stop(); inp.value = ''; answer(t, null, true); }
        };
        rec.onerror = (e) => {
          listening = false; mic.classList.remove('on'); inp.placeholder = 'Ask a question…';
          say('bot', e.error === 'not-allowed'
            ? 'I could not use the microphone – the browser has blocked it. Allow microphone access for this page, or just type your question.'
            : 'I did not catch that. Please try again, or type your question.');
        };
        rec.onend = () => { listening = false; mic.classList.remove('on'); inp.placeholder = 'Ask a question…'; };
        rec.start();
      };
    }
    // an error appearing on the screen is exactly when help is wanted
    const errEl = document.querySelector('.nj-err');
    if (errEl) new MutationObserver(() => {
      if (!errEl.textContent.trim() || open) return;
      tip.innerHTML = 'Something went wrong? Tap me and I will tell you what to do.<button type="button" class="njb-tipx" aria-label="Close">×</button>';
      tip.classList.add('njb-alert'); tip.hidden = false;
      tip.querySelector('.njb-tipx').onclick = (e) => { e.stopPropagation(); tip.hidden = true; };
    }).observe(errEl, { childList: true, characterData: true, subtree: true });

    launch.onclick = () => setOpen(!open);
    wrap.querySelector('.njb-x').onclick = () => setOpen(false);
    tip.querySelector('.njb-tipx').onclick = (e) => { e.stopPropagation(); tip.hidden = true; };
    tip.onclick = () => setOpen(true);
    wrap.querySelector('#njb-ask').onsubmit = (e) => {
      e.preventDefault();
      const i = wrap.querySelector('#njb-in'), v = i.value.trim();
      if (!v) return; i.value = ''; answer(v);
    };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false); });
    // the nudge shows once per screen, then gets out of the way
    setTimeout(() => { if (!open) tip.hidden = false; }, 1200);
    setTimeout(() => { if (!open) tip.hidden = true; }, 9000);
  };

  // mount on every revamp screen, after that screen's own behaviour has run
  R.SCREENS.forEach((scr) => {
    const prev = L.BEHAVIOUR[scr];
    L.BEHAVIOUR[scr] = () => { if (prev) prev(); mount(scr); };
  });
  window.REVAMP_BOT = { KB, ON, mount };
})();
