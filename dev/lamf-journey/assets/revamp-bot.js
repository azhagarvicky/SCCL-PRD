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
    { id: 'what', q: 'What is this loan?', keys: ['what is', 'how does it work', 'explain', 'lamf', 'loan against'],
      a: () => `A <b>Loan Against Mutual Funds</b> is an overdraft secured by the units you already hold.
        Your units are <b>pledged, not sold</b> – they stay in your name and keep earning. You draw what you need from
        the limit and pay interest only on what you have drawn.` },
    { id: 'limit', q: 'How is my limit worked out?', keys: ['limit', 'how much can i', 'eligib', 'calculat', 'borrow'],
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
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  let open = false;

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
        <header><span class="njb-av">S</span><div><b>Shriram Assistant</b><em>Answers from your own application</em></div>
          <button type="button" class="njb-x" aria-label="Close">×</button></header>
        <div class="njb-log" id="njb-log"></div>
        <div class="njb-chips" id="njb-chips"></div>
        <form class="njb-ask" id="njb-ask"><input id="njb-in" placeholder="Ask a question…" autocomplete="off" aria-label="Ask a question">
          <button type="submit" aria-label="Send">${ICON.check ? '→' : '→'}</button></form>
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
    const answer = (asked, id) => {
      say('me', esc(asked));
      const typing = say('bot njb-typing', '<i></i><i></i><i></i>');
      setTimeout(() => {
        typing.remove();
        const hit = id ? BY_ID[id] : match(asked);
        say('bot', hit ? hit.a()
          : `I am not sure about that one yet. The quickest way is to call <b>1800-410-5988</b> (Mon–Sat, 9am–7pm)
             or write to <b>lamf@shriramcredit.in</b>. You can also pick one of the questions below.`);
        showChips((hit ? (ON[screen] || DEFAULT).chips.filter((c) => c !== hit.id) : (ON[screen] || DEFAULT).chips)
          .concat('human').filter((v, i, a2) => a2.indexOf(v) === i).slice(0, 4));
      }, 420);
    };
    const match = (text) => {
      const t = ' ' + text.toLowerCase() + ' ';
      let best = null, score = 0;
      KB.forEach((k) => {
        const n = k.keys.reduce((a, w) => a + (t.indexOf(w) >= 0 ? w.length : 0), 0);
        if (n > score) { score = n; best = k; }
      });
      return score ? best : null;
    };

    const setOpen = (on) => {
      open = on; panel.hidden = !on; launch.setAttribute('aria-expanded', String(on));
      wrap.classList.toggle('on', on); tip.hidden = true;
      if (on && !log.childElementCount) {
        say('bot', `Hello. I can explain anything on this page – the figures I use are your own.`);
        showChips(cfg.chips);
        setTimeout(() => wrap.querySelector('#njb-in').focus(), 60);
      }
    };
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
