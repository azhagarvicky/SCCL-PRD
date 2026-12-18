/* ==========================================================
   LAMF Online Journey – shared components, data & templates
   Every screen HTML calls LAMF.render(...) with a template.
   Edit a component here once → it changes on all screens.
   ========================================================== */
(function () {
  const IMG = 'assets/img/';

  /* DISC-552: note every element that gets a click action, so a click on a CTA / link with NO defined action
     can open the Work in progress page (wip.html) instead of doing nothing. Must run before any listener is added. */
  (function () {
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (type, fn, opt) {
      if (/^(click|mousedown|mouseup|pointerdown|pointerup|touchstart|touchend)$/.test(type) && this instanceof Element) this.__lamfClick = 1;   // DISC-579: any press listener counts as an action
      return add.call(this, type, fn, opt);
    };
  })();

  /* ---------------- Screen register (sort order) ---------------- */
  const SCREENS = [
    '01) LAMF Landing Page',
    '02) Enter MF linked Mobile Number',
    '03) Enter OTP for MF linked Mobile Number Verification',
    '04) Enter PAN Details',
    '05) LOS to MF Central Redirection consent page',
    '06) LOS to MF Central Redirection loading page',
    '07) MF Central Data Check Mock',
    '07.1) PAN and Mobile Number Combination No Data Available',
    '07.2) MF Central OTP Page',
    '07.3) MF Central Select AMCs Page',
    '07.4) MF Central Portfolio Fetching Page',
    '07.5) MF Central Portfolio Discovery Complete Page',
    '08) MF Central to LOS Redirecting Page',
    '09) MF Central to LOS Fetching Mutual Fund Portfolio Page',
    '10) MF Central to LOS Analysing Mutual Fund Portfolio Page',
    '11) MF Central to LOS Generating Loan Page',
    '12) Curated Offers Page',
    '12.1.1) How is it calculated_All Portfolio',
    '12.1.2) How is it calculated_Eligible Portfolio',
    '12.1.3) How is it calculated_Non Eligible Portfolio',
    '12.2) Curated offers page for dorpoff view',
    '12.2) Refresh portfolio',
    '12.3) Curated Offers Page Credit line',   // DISC-580: Credit line product – a copy of 12, changed page by page later
    '12.4) Curated Offers Page Not eligible minimum credit limit',   // DISC-581
    '12.5) Curated Offers Page Not eligible age',   // DISC-581
    '12.6) Curated Offers Page No product',   // DISC-589: no product card (product expired / not mapped to SCCL LOS)
    '13.1) Mutual Fund Selection Location access',
    '13.2) Mutual Fund Selection Page',
    '13.3) Mutual Fund Selection page if location disabled',
    '13.4) Mutual Fund Selection page if location disabled & proceed',
    '13.5) Mutual Fund Selection page loan amount edit',
    '13.6) Mutual Fund Selection page loan amount edit as fund wise',
    '14) Loan Application Summary',
    '14.1) Loan Application Summary Credit line',   // DISC-594: Credit line product – Application details as the UAT (01-12-2026)
    '16.1) KYC Verification Page',
    '16.2) KYC Verification Page view details popup',
    '16.3) KYC Verification Page Email verification popup',
    '16.4) KYC Verification Page email verification completed',
    '16.5.1) KYC Verification Page Aadhar verification',
    '16.5.2) KYC Verification Page Aadhar verification Enter aadhar',
    '16.5.3) KYC Verification Page Aadhar verification Enter aadhar OTP',
    '16.5.4) KYC Verification Page Aadhar verification Enter PIN',
    '16.5.4.1) KYC Verification Page Aadhar verification DigiLocker consent',
    '16.5.4.2) KYC Verification Page Aadhar verification DigiLocker processing',
    '16.5.4.3) KYC Verification Page Aadhar verification DigiLocker redirecting to requester',
    '16.5.4.4) KYC Verification Page Aadhar verification redirecting from DigiLocker to Digio',
    '16.5.5) KYC Verification Page Aadhar verification Fetching',
    '16.5.6) KYC Verification Page Aadhar verification process done in digilocker yet to redirect to los',
    '16.5.7) KYC Verification Page Aadhar verification process done in digilocker  to los auto redirection',
    '16.5.8) KYC Verification Page Aadhar verification process done in digilocker  redirected to los but status getting updated',
    '16.5.9) KYC Verification Page Aadhar verification completed',
    '16.6) KYC Verification Page Photo verification Mock',
    '16.6.1) KYC Verification Page Photo verification failed',
    '16.7) KYC Verification Page Bank details',
    '16.8) KYC Verification Page KYC completed',
    '17) Customer Details Page',
    '18) Pledging of Mutual Fund Page',
    '18.1) Pledging of Mutual Fund OTP popup',
    '18.2) Pledging of Mutual Fund Successfully pledged',
    '19) Agreement and E-Mandate Page',
    '20) Sanction Letter Page',
    '21) Loan Agreement e-Sign Page',
    '21.1) Loan Agreement e-Sign OTP popup',
    '21.2) Loan Agreement e-Sign Signed Successfully',
    '21.3) Loan Agreement Signed Successfully',
    '19.1) Agreement and E-Mandate Page Loan Agreement signed',
    '22) E-Mandate Page',
    '22.1) E-Mandate NPCI Simulation Page',
    '22.2) E-Mandate Authenticated Successfully',
    '19.2) Agreement and E-Mandate Page E-Mandate failed',
    '23) Loan Application Submitted Page',
    '24) Your Loans Page',
  ];
  /* In the local copy each screen is its own .html file. In the cloud copy
     (single page, see cloud.html) screens are hash routes on one page. */
  const SPA = () => !!window.LAMF_SPA;
  const href = (name) => (SPA() ? '#' + encodeURIComponent(name) : encodeURIComponent(name + '.html'));
  /* The Shriram Credit logo on every screen goes back to the prototype home page */
  const home = () => (SPA() ? '#' : 'index.html');
  const logoLink = (inner) => `<a class="logo" href="${home()}" title="Home">${inner}</a>`;

  /* ---------------- Demo customer data ---------------- */
  const CUSTOMER = {
    mobile: '9597001623', mobileMasked: '+9195XXXX1623', mobileMasked2: '+919XXXX1623',
    pan: 'CBOPA 8195 B', email: 'azhagarsamy.s@shriramcredit.in',
  };
  const PORTFOLIO = {
    // total / nonEligible / eligible / creditLimit / fee are all worked out from FUNDS just below (DISC-620) – these are placeholders
    total: '', nonEligible: '', eligible: '', creditLimit: '', fee: '',
    interest: '11.00% p.a.', tenure: '12 - 72',   // DISC-565: tenure = min – max of the LMS product, as the UAT card; DISC-607: rate 11%
    lastUpdated: '21-09-2026 16:11:46', count: 13, eligibleCount: 9, neCount: 4,
  };
  /* Order = MF Central response order (Curated offers / All tab) */
  const FUNDS = [
    { id: 'axis', isin: 'INF846K011A2', type: 'Debt', ico: 'axis', name: 'Axis Quant Fund', sel: 'Axis Quant Fund - Regular Plan - Growth', units: '67891.247', nav: '105.4514', value: '71,59,227.04', selValue: '71,59,227.04', ltv: 75 },
    { id: 'canara', isin: 'INF760K01FR2', type: 'Equity', ico: 'canara', name: 'CANARA ROBECO LARGE CAP FUND', sel: 'CANARA ROBECO LARGE CAP FUND - DIRECT PLAN - GROWTH OPTION', units: '16000.568', nav: '210.5684', value: '33,69,214.00', selValue: '33,69,214', ltv: 45 },
    { id: 'edus', isin: 'INF754K01LB7', type: 'Debt', ico: 'edelweiss', name: 'Edelweiss US Technology Equity Fund of Fund', units: '67989.436', nav: '210.8764', value: '1,43,37,367.50', cl: '0', ne: true },
    { id: 'icici', isin: 'INF109KA1CB6', type: 'Debt', ico: 'icici', name: 'ICICI Prudential Global Stable Equity Fund (FOF)', sel: 'ICICI Prudential Global Stable Equity Fund (FOF) - Growth', units: '93001.867', nav: '201.1543', value: '1,87,07,725.46', selValue: '1,87,07,725.46', ltv: 75 },
    { id: 'hsbc', isin: 'INF917K01QC7', type: 'Equity', ico: 'hsbc', name: 'HSBC Small Cap Fund', sel: 'HSBC Small Cap Fund - Regular Growth', units: '99000.769', nav: '115.6435', value: '1,14,48,795.43', selValue: '1,14,48,795.43', ltv: 45 },
    { id: 'ednifty', isin: 'INF754K01MD1', type: 'Debt', ico: 'edelweiss2', name: 'Edelweiss NIFTY PSU Bond Plus SDL Apr 2026 50:50 Index Fund', sel: 'Edelweiss NIFTY PSU Bond Plus SDL Apr 2026 50:50 Index Fund - Direct Plan - Growth', units: '78975.346', nav: '66.6463', value: '52,63,414.60', selValue: '52,63,414.6', ltv: 75 },
    { id: 'nippontw', isin: 'INF204KC1279', type: 'Equity', ico: 'nippon', name: 'Nippon India Taiwan Equity fund- Regular Plan- Growth Option-', sel: 'Nippon India Taiwan Equity fund- Regular Plan- Growth Option', units: '65789.564', nav: '351.6743', value: '2,31,36,498.87', selValue: '2,31,36,498.87', ltv: 45 },
    { id: 'motnasdaq', isin: 'INF247L01718', type: 'Debt', ico: 'motilal', name: 'Motilal Oswal Nasdaq 100 Fund of Fund', units: '87966.345', nav: '182.8745', value: '1,60,86,801.36', cl: '0', ne: true },
    { id: 'kotak', isin: 'INF178L01BY0', type: 'Debt', ico: 'kotak', name: 'Kotak Corporate Bond Fund- Direct Plan- Growth Option-', sel: 'Kotak Corporate Bond Fund- Direct Plan- Growth Option', units: '99892.678', nav: '55.8542', value: '55,79,425.62', selValue: '55,79,425.62', ltv: 75 },
    { id: 'sbi', isin: 'INF200K01636', type: 'Debt', ico: 'sbi', name: 'SBI SAVINGS FUND', sel: 'SBI SAVINGS FUND - REGULAR PLAN - GROWTH', units: '97001.785', nav: '29.6782', value: '28,78,838.38', selValue: '28,78,838.38', ltv: 75 },
    { id: 'nipponhy', isin: 'INF204K01FW1', type: 'Equity', ico: 'nippon2', name: 'Nippon India Aggressive Hybrid Fund', units: '7890.867', nav: '42.1346', value: '3,32,478.52', cl: '0', ne: true },
    { id: 'whiteoak', isin: 'INF03VN01837', type: 'Equity', ico: 'whiteoak', name: 'Whiteoak Capital Large & Mid Cap Fund Regular Plan Growth', sel: 'Whiteoak Capital Large & Mid Cap Fund Regular Plan Growth', units: '98000.346', nav: '118.5457', value: '1,16,17,519.62', selValue: '1,16,17,519.62', ltv: 45 },
    { id: 'motbse', isin: 'INF247L01BF2', type: 'Equity', ico: 'motilal2', name: 'Motilal Oswal BSE Enhanced Value Index Fund', units: '9870.978', nav: '55.2573', value: '5,45,443.59', cl: '0', ne: true },
  ];
  // How is it calculated (DISC-620, owner 08-12-2026). Everything on 12.1.1 – 12.1.3 is worked out from the
  // MF Central response: the fund name, folio, pledgeable units and NAV are fetched; nothing below is a fixed number.
  //   Current Value (per fund) = Pledgeable Units × NAV
  //   Credit Limit  (per fund) = Current Value × the LTV % of that fund's category (equity 45%, debt 75%), rounded down
  //                              – a non-eligible fund gets no LTV, so its credit limit is 0
  //   Total Portfolio Value        = sum of every fund's Current Value
  //   Eligible Portfolio Value     = sum of the eligible funds' Current Value
  //   Non-Eligible Portfolio Value = sum of the non-eligible funds' Current Value
  //   Credit Limit Available       = sum of every fund's Credit Limit  (= “Your maximum credit limit is”)
  const _amt = (v) => Number(String(v).replace(/[^\d.]/g, '')) || 0;
  const _2 = (n) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const _r2 = (n) => Math.round(n * 100) / 100;
  FUNDS.forEach((f) => {
    f.value = _2(_r2(_amt(f.units) * _amt(f.nav)));                                      // units × NAV
    f.cl = f.ne ? '0' : Math.floor(_amt(f.value) * f.ltv / 100).toLocaleString('en-IN');  // current value × LTV %
  });
  const _sum = (fn) => _r2(FUNDS.filter(fn).reduce((a, f) => a + _amt(f.value), 0));
  PORTFOLIO.total = _2(_sum(() => true));
  PORTFOLIO.eligible = _2(_sum((f) => !f.ne));
  PORTFOLIO.nonEligible = _2(_sum((f) => f.ne));
  PORTFOLIO.creditLimit = FUNDS.reduce((a, f) => a + _amt(f.cl), 0).toLocaleString('en-IN');
  const F = Object.fromEntries(FUNDS.map((f) => [f.id, f]));
  // Units shown on Curated offers page (2 decimals, as in screenshot)

  /* ---------------- Icons ---------------- */
  const S = (p, vb = '0 0 24 24', extra = '') => `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
  const ICON = {
    gauge: S('<path d="M3.5 17.5a9 9 0 1 1 17 0z" /><path d="M12 14l4.5-5" /><path d="M6.5 14h1.5M16 14h1.5"/>'),
    user: S('<circle cx="12" cy="8" r="4.2"/><path d="M4 20.5c1.2-3.8 4.4-5.5 8-5.5s6.8 1.7 8 5.5"/>'),
    logout: S('<path d="M10 4H5v16h5"/><path d="M14 8l4 4-4 4M18 12H9"/>'),
    back: S('<path d="M20 12H4M10 6l-6 6 6 6"/>'),
    check: S('<path d="M5 12.5l4.5 4.5L19 7.5"/>', '0 0 24 24', 'stroke="#fff" stroke-width="2.6"'),
    doc: S('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
    bank: S('<path d="M3 10h18L12 4z"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
    chev: S('<path d="M6 15l6-6 6 6"/>', '0 0 24 24', 'stroke-width="1.8"'),
    close: S('<circle cx="12" cy="12" r="9.5"/><path d="M9 9l6 6M15 9l-6 6"/>', '0 0 24 24', 'stroke="#555" stroke-width="1.3"'),
    pencilSolid: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zM20.7 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>`,
    pencil: S('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', '0 0 24 24', 'stroke-width="1.5"'),
    phone: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="#555"><path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14zM12 13h5v5h-5z"/></svg>`,
    refresh: S('<path d="M20 11a8 8 0 0 0-14.3-4.3L4 8.5M4 4v4.5h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.3L20 15.5M20 20v-4.5h-4.5"/>', '0 0 24 24', 'stroke-width="2"'),
    shield: `<svg viewBox="0 0 24 24" fill="#FFCB08"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="#fff" stroke-width="2" fill="none"/></svg>`,
    tick: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#111"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" stroke-width="2.4" fill="none"/></svg>`,
    pin: S('<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>'),
    coins: S('<ellipse cx="9" cy="7" rx="6" ry="2.5"/><path d="M3 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7"/><path d="M9 13.5v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4c0-1.4-2.7-2.5-6-2.5"/>', '0 0 24 24', 'stroke="#FFCB08" stroke-width="1.5"'),
    bolt: S('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', '0 0 24 24', 'stroke="#FFCB08" stroke-width="1.5"'),
    // landing step icons (yellow outline)
    s1: S('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
    s2: S('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    s3: S('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="10" r="2.5"/><path d="M8 16.5c.8-1.8 2.2-2.6 4-2.6s3.2.8 4 2.6"/>'),
    s4: S('<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2"/>'),
    s5: S('<path d="M3 17c2-1 3-6 4-9s2-3 2 0-2 9-1 9 2-4 3-4 1 3 2 3 1-1 2-1"/><path d="M3 21h18"/>'),
    s6: S('<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/><path d="M6 6l9-3 1 3"/>'),
    s7: S('<path d="M2 17h4l5 2 7-3a1.5 1.5 0 0 0-1-2.8L13 14"/><path d="M6 15l3-2h4a1 1 0 0 1 0 2h-3"/><path d="M16 3v6M13.5 6.5L16 9l2.5-2.5"/>'),
    s8: S('<path d="M11 17l2 2a1.4 1.4 0 0 0 2-2"/><path d="M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1.4 1.4 0 0 1-2-2l2.8-2.8a3.9 3.9 0 0 1 4.8-.6l.5.3a3 3 0 0 0 2 .4H21v7h-1.5"/><path d="M3 5h2.5l3 1.5M3 12h1.5l6 6"/><path d="M3 5v7"/>'),
  };

  /* ---------------- Small helpers ---------------- */
  const rs = (v) => `<span class="rs">₹</span> ${v}`;
  /* DISC-622 – one number format everywhere (owner, 08-12-2026):
       UNITS  – units always carry 3 decimals and no thousands separator (67891.247)
       AMT    – an amount (market / current / pledge value) always carries 2 decimals, rounded
       LIMIT  – a credit limit / max limit carries no decimals at all: the decimals are dropped,
                not rounded (₹ 12,345.67 is shown as ₹ 12,345) */
  const _n = (v) => Number(String(v).replace(/[^\d.-]/g, '')) || 0;
  const UNITS = (v) => _n(v).toFixed(3);
  const AMT = (v) => _n(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const LIMIT = (v) => Math.floor(_n(v)).toLocaleString('en-IN');
  const i = () => `<span class="i">i</span>`;
  const img = (f, cls = '', style = '') => `<img src="${IMG}${f}" class="${cls}" style="${style}" alt="">`;

  /* ---------------- Headers ---------------- */
  const header = (type = 'app') => {
    if (type === 'site') return `
      <header class="hdr site">
        ${logoLink(img('shriram-logo.png'))}
        <nav class="site-nav"><a>About Us</a><a>Product &amp; Services</a><a>Investors</a><a>Learning Lounge</a><a>Careers</a></nav>
        <div class="site-right"><div class="phones"><a class="phone" href="tel:18004105988"><span style="width:15px;height:15px;display:inline-block">${ICON.phone}</span>1800-410-5988</a><a class="phone" href="tel:+918981003538"><span style="width:15px;height:15px;display:inline-block">${ICON.phone}</span>+91 898-100-3538</a></div><a class="btn btn-primary site-login" data-cta="login">Login</a></div>
      </header>`;
    const right = type === 'logout' ? `<a class="logout" data-logout title="Logout" style="width:22px;height:22px;display:block;cursor:pointer">${ICON.logout}</a>`
      : `<a data-credit title="Credit score" style="cursor:pointer">${ICON.gauge}</a><a data-profile title="Profile" style="cursor:pointer">${ICON.user}</a>`;
    return `<header class="hdr">${logoLink(img('shriram-logo.png'))}<div class="hdr-icons">${right}</div></header>`;
  };

  /* ---------------- Stepper ---------------- */
  const STEPS = ['Selection of Mutual Fund', 'KYC Verification & Bank details', 'Pledging of Mutual Fund', 'Agreement & E-Mandate'];
  const stepper = (active = 1) => {
    let h = '<div class="stepper">';
    STEPS.forEach((s, k) => {
      const n = k + 1, cls = n < active ? 'done' : n === active ? 'active' : '';
      h += `<div class="step ${cls}"><span class="dot">${n < active ? ICON.check : n}</span>${s.replace('&', '&amp;')}</div>`;
      if (n < 4) h += `<div class="step-line ${n < active ? 'done' : ''}"></div>`;
    });
    return h + '</div>';
  };

  /* ---------------- Fund cards ---------------- */
  const fundHead = (f, name) => `
    <div class="fund-head"><span class="fund-ico">${img('funds/' + f.ico + '.png')}</span>
      <div><div class="fund-name">${name || f.name}</div><div class="folio">Folio No. 14816008</div></div></div>`;

  // Curated offers list card (No. of Units + Current Value)
  const offerCard = (f) => `
    <div class="fund-card"><div class="body">${fundHead(f)}
      <div class="fund-cols"><div><div class="lbl">No. of Units</div><div class="val">${UNITS(f.units)}</div></div>
      <div><div class="lbl">Current Value ${cq('fv:' + f.id)}</div><div class="val">${rs(AMT(f.value))}</div></div></div></div></div>`;

  // "How is it calculated" card (Pledgeable Units / Current Value / Credit Limit)
  const calcCard = (f) => `
    <div class="fund-card">${f.ne ? '<div class="ne-strip">Not Eligible</div>' : ''}<div class="body">${fundHead(f)}
      <div class="fund-cols three"><div><div class="lbl">Pledgeable Units</div><div class="val">${UNITS(f.units)}</div></div>
      <div><div class="lbl">Current Value ${cq('fv:' + f.id)}</div><div class="val">${rs(AMT(f.value))}</div></div>
      <div><div class="lbl">Credit Limit ${cq('fc:' + f.id)}</div><div class="val">${rs(LIMIT(f.cl))}</div></div></div></div></div>`;

  // MF Selection card. opts: {checked, amount, editing}
  const selectCard = (f, o = {}) => {
    const amt = o.editing
      ? `<span class="amt-edit"><span class="rs">₹</span> <input class="amt-in" inputmode="numeric" value="${o.editing}"><button type="button" class="ok" data-cta="ok-amount" aria-label="Confirm amount">${ICON.check}</button></span>`
      : `<span class="amt">${rs(o.amount || '0')}<button type="button" class="pen" data-cta="edit-amount" aria-label="Edit selected amount">${ICON.pencil}</button></span>`;
    return `
    <div class="fund-card sel-card" data-fund="${f.id}" data-max="${num(f.cl)}" data-ltv="${f.ltv || 0}"><div class="body">
      <div class="sel-top">
        <span class="cbx ${o.checked ? 'on' : ''}" data-cta="pick-fund" role="checkbox" tabindex="0" aria-checked="${!!o.checked}">${o.checked ? ICON.check : ''}</span>
        ${fundHead(f, f.sel)}
        <div class="sel-amt"><div class="lbl">Selected Amount ${i()}</div>${amt}</div>
      </div>
      <div class="fund-cols three sel-cols"><div><div class="lbl">No of Units ${i()}</div><div class="val">${UNITS(f.units)}</div></div>
      <div><div class="lbl">Current Value ${i()}</div><div class="val">${rs(AMT(f.selValue))}</div></div>
      <div><div class="lbl">Max Limit ${i()}</div><div class="val">${rs(LIMIT(f.cl))}</div></div></div></div></div>`;
  };

  /* ---------------- Modals ---------------- */
  const closeBtn = `<button class="close" aria-label="Close">${ICON.close}</button>`;
  const withModal = (bg, modal, dark) => `<div class="blur-bg">${bg}</div><div class="overlay ${dark ? 'dark' : ''}">${modal}</div>`;
  const loader = (title, variant = 1) => {
    const rows = variant === 1
      ? `<div class="skel-row" style="margin-left:22px"><span class="skel-sq" style="width:44px;height:44px"></span><div style="display:grid;gap:9px"><span class="skel-bar" style="width:90px"></span><span class="skel-bar" style="width:107px"></span></div></div>
         <div class="skel-row dark"><span class="skel-sq" style="width:56px;height:56px"></span><div style="display:grid;gap:12px"><span class="skel-bar" style="width:113px"></span><span class="skel-bar" style="width:139px"></span></div></div>`
      : variant === 2
      ? `<div class="skel-row" style="margin-left:22px"><span class="skel-sq" style="width:44px;height:44px"></span><div style="display:grid;gap:9px"><span class="skel-bar" style="width:90px"></span><span class="skel-bar" style="width:107px"></span></div></div>
         <div class="skel-row dark"><span class="skel-sq" style="width:56px;height:56px"></span><div style="display:grid;gap:12px"><span class="skel-bar" style="width:76px"></span><span class="skel-bar" style="width:2px"></span></div></div>`
      : `<div class="skel-row" style="margin-left:22px"><span class="skel-sq" style="width:44px;height:44px"></span><div style="display:grid;gap:9px"><span class="skel-bar" style="width:90px"></span><span class="skel-bar" style="width:107px"></span></div></div>
         <div class="skel-row dark"><span class="skel-sq" style="width:56px;height:56px"></span><div style="display:grid;gap:12px"><span class="skel-bar" style="width:119px"></span><span class="skel-bar" style="width:66px"></span></div></div>`;
    return `<div class="modal loader-modal"><div class="skel">${rows}</div><h3>${title}</h3><p>This might take a min, thanks for your patience</p></div>`;
  };

  /* ======================================================
     PAGE TEMPLATES
     ====================================================== */
  const T = {};

  /* 01 Landing */
  T.landing = () => `
    ${header('site')}
    <section class="hero"><div class="hero-in">
      <div class="hero-l">
        <span class="safe-pill"><span class="sh">${ICON.shield}</span>100% Safe and Compliant</span>
        <h1>Get <em>Loan Against Mutual Fund</em> for Personal Needs</h1>
        <p class="tag">Smart investors pledge. They don't sell.</p>
        <p class="desc">A Loan Against Mutual Fund (LAMF) is a secured loan where you pledge or lien mark your Mutual Fund units as collateral to get access to capital - without redeeming your investments.</p>
        <ul class="feat">
          <li>${ICON.tick}Interest rate starting at 10.5% p.a.*</li><li>${ICON.tick}Continue earning returns on your investments</li>
          <li>${ICON.tick}100% paperless process</li><li>${ICON.tick}Interest only repayment and EMI options available</li>
          <li>${ICON.tick}Instant loan approval</li><li>${ICON.tick}RBI regulated NBFC with 25+ years of legacy</li>
        </ul>
        <a class="btn btn-primary hero-cta" data-cta="check-eligibility">Check your eligibility in 2 minutes</a>
        <p class="hero-existing">Are you an existing customer? <a data-cta="login">Login / Resume your application</a></p>
      </div>
      <div class="hero-r">${img('hero-person.png', 'hero-img')}</div>
    </div></section>
    <section class="how">
      <h2><span class="ul">How to Apply for a Loan Against<svg viewBox="0 0 610 14" preserveAspectRatio="none"><path d="M2 9 C 150 3, 420 3, 606 10" stroke="#FFCB08" stroke-width="3" fill="none" stroke-linecap="round"/></svg></span><br>Mutual Fund (LAMF)?</h2>
      <p class="how-sub">Getting a Loan Against Mutual Fund for personal needs with Shriram Credit is a paperless process that ensures minimal turnaround time. Here is how it works — from checking eligibility to getting funds credited to your bank account.</p>
      <div class="steps-grid">
        ${[['s1', 'Check your eligibility, credit limit, and interest rates.'], ['s2', 'Select Mutual Fund units to pledge.'], ['s3', 'Complete your KYC verification.'], ['s4', 'Pledge your selected Mutual Fund units.'],
           ['s5', 'e-Sign the loan agreement.'], ['s6', 'Your loan account is ready to use.'], ['s7', 'Withdraw funds as needed.'], ['s8', 'Repay the loan at your convenience and regain complete control of your Mutual Fund holdings.']]
          .map(([ic, t], k) => `<div class="step-card"><span class="sc-ico">${ICON[ic]}</span><b>STEP ${k + 1}</b><p>${t}</p></div>`).join('')}
      </div>
      <div style="text-align:center"><a class="btn btn-primary start-app" data-cta="start-application">Start Your Application</a></div>
    </section>
    <footer class="site-foot"><div class="foot-in">
      <div>${logoLink(img('shriram-logo.png', '', 'height:50px;mix-blend-mode:multiply'))}</div>
      <div><h4>Subsidiaries</h4><a>Shriram Asset Management Co. Ltd.</a><a>Shriram Fortune Solutions Ltd.</a><a>Shriram Insight Share Brokers Ltd.</a><a>Shriram Wealth Ltd.</a><a>Way2Wealth Brokers Pvt. Ltd.</a></div>
      <div><h4>Others</h4><a>About Us</a><a>Product &amp; Services</a><a>Investors</a><a>Learning Lounge</a><a>Careers</a><a>Our Partners</a><a>RBI Sachet</a><a>Terms And Conditions</a><a>Privacy Policy</a></div>
      <div><h4>Contact Us</h4><p>Shriram House, No.4, Burkit Road, T.Nagar,<br>Chennai-600017.<br>Email ID: Info@Shriramcredit.In</p></div>
    </div></footer>`;

  /* 02 Mobile number modal */
  T.mobileModal = () => `
    <div class="modal m-mobile">${closeBtn}
      <h3>Enter your MF linked Mobile Number</h3>
      <input class="input" id="mobile" placeholder="9876543210" maxlength="10" inputmode="numeric" autocomplete="off">
      <p class="field-err" id="mobile-err"></p>
      <div class="m-foot">
        <label class="chk"><input type="checkbox" id="consent"><span>By proceeding, I agree to <a href="https://www.shriramcredit.in/terms-and-conditions" target="_blank" rel="noopener">T&amp;C</a> and <a href="https://www.shriramcredit.in/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a> of Shriram Credit.</span></label>
        <button class="btn btn-disabled btn-block" data-cta="continue">Continue</button>
      </div>
    </div>`;

  /* 03 OTP modal */
  T.otpModal = () => `
    <div class="modal m-otp">${closeBtn}
      <h3>Enter OTP</h3>
      <p class="sent">A 6-digit OTP has been sent by Shriram Credit to<br><span id="otp-mobile">${CUSTOMER.mobileMasked}</span> <a class="edit" data-cta="edit-mobile"><span style="width:12px;height:12px;display:inline-block">${ICON.pencilSolid}</span> Edit</a></p>
      <div class="otp">${'<input maxlength="1" inputmode="numeric" autocomplete="off">'.repeat(6)}</div>
      <p class="otp-hint">Please use OTP <b>${OTP_RULES.demoOtp}</b> to proceed</p>
      <p class="resend">Didn't Receive OTP? <span id="resend"></span></p>
      <p class="field-err" id="otp-err"></p>
      <div class="m-foot">
        <label class="chk"><input type="checkbox" id="experian-consent"><span>I hereby consent to appoint Shriram Credit as my authorised representative to receive my credit information from Experian for the purpose of providing/ evaluating loan offers.</span></label>
        <button class="btn btn-disabled btn-block" data-cta="submit-otp">Submit OTP</button>
      </div>
    </div>`;

  /* 04 PAN details */
  T.pan = () => `
    ${header('logout')}
    <main class="pan-bg"><div class="card pan-card">
      <h3>PAN Details</h3><p class="sub">Please verify your PAN to get the best loan offers</p>
      <label class="field-lbl">Mobile Number</label><input class="input readonly" value="${store.get(K.mobile) || CUSTOMER.mobile}" readonly>
      <label class="field-lbl">Name as per PAN <span class="lbl-err" id="pan-name-err"></span></label><input class="input" id="pan-name" maxlength="150" autocomplete="off">
      <label class="field-lbl">DOB <span class="lbl-err" id="pan-dob-err"></span></label><div class="dob"><input class="input" id="pan-dob" placeholder="DD/MM/YYYY" maxlength="10" inputmode="numeric" autocomplete="off"><span id="pan-dob-cal" title="Select date" style="cursor:pointer">${ICON.calendar}</span><input type="date" id="pan-dob-picker" tabindex="-1" aria-hidden="true" style="position:absolute;right:0;bottom:0;width:1px;height:1px;opacity:0;border:0;padding:0"></div>
      <label class="field-lbl">PAN Number <span class="lbl-err" id="pan-no-err"></span></label><input class="input" id="pan-no" placeholder="ABCDE 1234 F" maxlength="12" autocomplete="off">
      <button class="btn btn-primary bold btn-block" data-cta="continue">Continue</button>
    </div></main>`;

  /* 05 Consent page (Check credit limit) */
  T.consent = () => `
    ${header('app')}
    <main class="consent">
      <aside class="c-left">
        <div class="c-top">
          <p class="rate">Interest rates starting from 10.5% p.a.*</p>
          <h2>Get a Loan up to 75% of your eligible Mutual Fund portfolio</h2>
          <p class="pt"><span>${ICON.coins}</span>Interest-only EMI payments</p>
          <p class="pt"><span>${ICON.bolt}</span>Disbursal in 2 hours post application</p>
        </div>
        <div class="c-how"><p class="hw">How it works</p><h4>Apply for loan within mins.</h4>
          <ol>${['Check your eligibility, credit limit, and interest rates.', 'Select mutual fund units to pledge.', 'Complete your KYC verification.', 'Pledge your selected mutual fund units.', 'Your loan amount is approved, Sanction Letter with Key Fact Statement (KFS) is issued.', 'e-Sign the loan agreement.', 'Your loan account is ready to use.', 'Withdraw funds as needed.', 'Repay the loan at your convenience and regain complete control of your mutual fund holdings.']
            .map((t, k) => `<li><b>0${k + 1}</b><span>${t}</span></li>`).join('')}</ol></div>
      </aside>
      <section class="c-right"><div class="card cl-card">
        <h3>Credit Limit Against Mutual Fund</h3>
        <p class="sub">Mutual fund will be fetched from MF Central to determine the eligible credit limit and best loan offers</p>
        <label class="field-lbl">PAN Number</label><input class="input readonly" value="${CUSTOMER.pan}" readonly>
        <label class="chk sm"><input type="checkbox"><span>I authorize Shriram Credit to fetch my mutual fund portfolio holdings from MF Central to assess my eligibility and credit limit for a Loan Against Mutual Funds.</span></label>
        <button class="btn btn-disabled btn-block" data-cta="check-credit-limit">Check Credit Limit</button>
      </div></section>
    </main>`;

  /* 06 MF Central redirect modal */
  T.mfcModal = () => `
    <div class="modal m-mfc">${closeBtn}
      ${img('mfcentral-logo.png', 'mfc-logo')}
      <p class="redir">Redirecting to MF Central in <span id="mfc-sec">5</span> seconds</p>
      <div class="prog"><span></span></div>
      <h4>Here’s what you need to do</h4>
      <div class="todo"><span>1</span><p>Enter the 6-digit OTP received from MF Central on your mobile number.</p></div>
      <div class="todo"><span>2</span><p>Select all the AMCs and continue</p></div>
      <div class="note"><b>Note</b> You’ll return to the process automatically after completing this step.</div>
    </div>`;

  /* 07 Prototype only (DISC-157, DISC-158): stands in for MF Central's check of the PAN and mobile number combination */
  T.dataMockModal = () => `
    <div class="modal pan-mock">
      <span class="sim-tag">Prototype only</span>
      <h3>Mock MF Central Data Check</h3>
      <p>For review only: choose whether MF Central has data for this PAN and mobile number.</p>
      <div class="pan-mock-btns">
        <button class="btn btn-primary bold" data-r="yes">Data available</button>
        <button class="btn btn-outline" data-r="no">Data not available</button>
      </div></div>`;

  /* 07.1 PAN and mobile number combination – no data available (DISC-157) */
  T.notLinked = () => `
    ${header('app')}
    <main><div class="card nl-card">
      ${img('mfc-not-linked.png', 'nl-art')}
      <p class="nl-t">The identifier below isn’t linked to the PAN you entered</p>
      <div class="nl-row"><span class="nl-ph">${ICON.phone}</span><b id="nl-mobile">${CUSTOMER.mobileMasked2}</b>
        <a class="nl-ref" data-cta="refresh"><span>${ICON.refresh}</span>Refresh</a></div>
    </div></main>`;

  /* 07 MF Central mock */
  /* 07.2 – 07.5 MF Central pages (DISC-159) – laid out as in the owner's UAT screenshots; OTP 000000 in the prototype */
  const mfcLogo = img('mfc-wordmark.png', 'mfc-wm');
  T.mfMock = () => `
    <main class="mfc-page"><div class="mfc-col">
      ${mfcLogo}
      <div class="mfc-use"><div class="mfc-use-h"><span class="mfc-ring"></span><div><small>Usecase:</small><b>Loan Against Mutual Funds</b></div></div>
        <p>By authenticating, you authorize <b>requesting platform</b> registered with SEBI/RBI to securely access your mutual fund portfolio data from MF Central for <b>Loan Against Mutual Funds</b></p></div>
      <div class="mfc-box mock-card">
        <p class="mfc-otp-l"><span class="mfc-shield">⛨</span> Enter your 6-digit OTP</p>
        <div class="otp mfc-otp" style="justify-content:center">${'<input maxlength="1" inputmode="numeric">'.repeat(6)}</div>
        <p class="otp-hint" style="margin:12px auto 0">Please use OTP <b>${OTP_RULES.demoOtp}</b> to proceed</p>
        <p class="field-err" id="demo-otp-err" style="text-align:center"></p>
        <button class="mfc-btn" data-cta="submit">Authenticate with OTP</button>
      </div>
      <div class="mfc-box mfc-sec"><h4><span class="mfc-shield blue">⛨</span> Secure Authentication for Portfolio Access</h4>
        <ul><li><i class="r">!</i>We do not store your OTP or sensitive credentials</li>
        <li><i class="s">★</i>Data is end to end encrypted and securely shared only on authentication of OTP by Investor</li>
        <li><i class="g">i</i>Access is limited to Personal Finance Management only</li>
        <li><i class="t">✓</i>Consent artifact is valid for one time data sharing</li>
        <li><i class="t">✓</i>MF Central follows an every time consent model for sharing the data</li></ul></div>
    </div></main>`;

  const AMCS = [['amc-dsp.png', 'DSP Mutual Fund', '₹20,008.48'], ['amc-hdfc.png', 'HDFC Mutual Fund', '₹88.9'], ['amc-ppfas.png', 'PPFAS Mutual Fund', '₹972.45'], ['amc-shriram.png', 'Shriram Mutual Fund', '₹0']];
  T.mfcAmc = () => `
    <main class="mfc-page"><div class="mfc-card amc-card">
      ${mfcLogo}
      <span class="mfc-pill">▭ Usecase: Loan Against Mutual Funds</span>
      <h3>Select AMCs for Loan Assessment</h3>
      <label class="amc-all"><input type="checkbox" id="amc-all"><span>Select All AMCs</span></label>
      ${AMCS.map(([lg, n, v], k) => `<label class="amc-row"><input type="checkbox" data-amc="${k}"><span class="amc-box">${img(lg, 'amc-lg')}<b>${n}</b><span class="amc-v"><small>MARKET VALUE</small>${v}</span></span></label>`).join('')}
      <button class="mfc-btn2" data-cta="continue" disabled>Continue to Portfolio Import</button>
    </div></main>`;

  T.mfcFetching = () => `
    <main class="mfc-page">${mfcLogo}<div class="mfc-grad-panel"><div class="mfc-card mfc-center fetch-card">
      ${img('mfc-fetch.png', 'mfc-fetch-ic')}
      <h2>Fetching Your Portfolio...</h2>
      <p>Connecting to MF Central and<br>fetching your investment data</p>
      <div class="mfc-step"><span>Connecting to MF Central</span><i class="spin"></i><div class="bar p"><b></b></div></div>
      <div class="mfc-step"><span>Fetching your portfolio</span><i>⛉</i><div class="bar g"><b></b></div></div>
      <p class="mfc-proc"><i></i><i></i><i></i> Processing portfolio data</p>
      <p class="mfc-foot"><i class="g"></i>256-bit encryption <i></i>ISO 27001 compliant</p>
    </div></div></main>`;

  T.mfcDone = () => `
    <main class="mfc-page mfc-grad">${mfcLogo}<div class="mfc-card mfc-center done-card">
      ${img('mfc-success.png', 'mfc-ok')}
      <h2>Portfolio Discovery Complete!</h2>
      <p>Your mutual fund portfolio has been successfully fetched and will now be sent to the Requested Platform.</p>
      <div class="mfc-okbar"><span>✓</span><div><b>Data fetched successfully</b><small>All portfolio information secured</small></div></div>
      <div class="mfc-redir">Redirecting in <span id="mfc-left">3</span>s →</div>
      <p class="mfc-foot"><i class="g"></i>256-bit encryption <i></i>ISO 27001 compliant</p>
    </div></main>`;

  /* 08 Redirecting */
  T.redirecting = () => `${header('app')}<p class="redirecting">Redirecting to Dashboard...</p>`;

  /* 12 Curated offers */
  /* Product card (DISC-175). Processing fee on the sanctioned limit (shown without GST; GST is charged extra):
     up to ₹ 10 lakh – 1% or ₹ 999, whichever is higher; ₹ 10 lakh to ₹ 50 lakh – 0.8%; more than ₹ 50 lakh – 0.5% */
  // DISC-606: processing fee slabs on the credit limit shown on the card – inclusive of Lien Marking, Lien Removal
  // and Stamp Duty, exclusive of GST. Below ₹1,50,000 it is a flat ₹1,499 (1% of 1,50,000 is 1,500, so the slabs join).
  const processingFee = (limit) => {
    const n = Number(String(limit).replace(/[^\d]/g, '')) || 0;
    if (n < 150000) return 1499;             // below ₹1,50,000 – flat
    if (n <= 1000000) return n * 0.01;       // ₹1,50,000 – ₹10,00,000
    if (n <= 5000000) return n * 0.008;      // above ₹10,00,000 – ₹50,00,000
    return n * 0.005;                        // above ₹50,00,000
  };
  PORTFOLIO.fee = Math.round(processingFee(PORTFOLIO.creditLimit)).toLocaleString('en-IN');   // DISC-607

  /* ---------- “?” calculation explainer (DISC-621) ----------------------------------------------------------
     Every figure that is worked out on the Curated Offers (Sl. No 16) and How is it calculated (Sl. No 16.1)
     pages carries a small “?”. Clicking it opens a panel with: where each input comes from, the formula, the
     arithmetic with the real numbers, the rounding applied, and the result. A review aid for the UAT. */
  // DISC-622: the “?” is a UAT review aid – shown on the development site (…/SCCL-PRD/dev/) and on a local
  // preview only, never on production.
  const CQ_ON = /\/SCCL-PRD\/dev\//.test(location.pathname) || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.host);
  const cq = (k) => (CQ_ON ? `<button type="button" class="cq" data-cq="${k}" aria-label="How this is calculated">?</button>` : '');
  const _dec = (n, d) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const MFC = 'fetched from MF Central';
  const _rows = (fn) => FUNDS.filter(fn);
  const _list = (fs, pick) => fs.map((f) => `<tr><td>${f.name}</td><td>${pick(f)}</td></tr>`).join('');

  const CALC = (k) => {
    const [kind, id] = k.split(':');
    const f = id ? FUNDS.find((x) => x.id === id) : null;
    if (kind === 'fv') {
      const raw = _amt(f.units) * _amt(f.nav);
      return { t: 'Current Value', s: f.name,
        inputs: [['Pledgeable Units', f.units + ' (' + MFC + ')'], ['NAV', '₹ ' + f.nav + ' (' + MFC + ')']],
        formula: 'Current Value = Pledgeable Units × NAV',
        work: [[f.units + ' × ' + f.nav, _dec(raw, 4)]],
        round: 'Rounded to 2 decimals.', out: rs(f.value) };
    }
    if (kind === 'fc') {
      if (f.ne) return { t: 'Credit Limit', s: f.name,
        inputs: [['Fund Type', f.type + ' (' + MFC + ')'], ['Eligible', 'No – this fund is not on the SCCL approved list']],
        formula: 'A non-eligible fund gets no LTV, so it adds nothing to the credit limit.',
        work: [], round: '', out: '₹ 0' };
      const raw = _amt(f.value) * f.ltv / 100;
      return { t: 'Credit Limit', s: f.name,
        inputs: [['Current Value', rs(f.value) + ' (units × NAV)'], ['Fund Type', f.type + ' (' + MFC + ')'],
                 ['LTV %', f.ltv + '% – ' + (f.type === 'Equity' ? 'equity funds are at 45%' : 'debt funds are at 75%')]],
        formula: 'Credit Limit = Current Value × LTV %',
        work: [[f.value + ' × ' + f.ltv + '%', _dec(raw, 2)]],
        round: 'Rounded <b>down</b> to the rupee.', out: rs(f.cl) };
    }
    if (kind === 'tpv' || kind === 'elp' || kind === 'nep') {
      const which = kind === 'tpv' ? () => true : kind === 'elp' ? (x) => !x.ne : (x) => x.ne;
      const fs = _rows(which), tot = fs.reduce((a, x) => a + _amt(x.value), 0);
      const name = { tpv: 'Total Portfolio Value', elp: 'Eligible Portfolio Value', nep: 'Non-Eligible Portfolio Value' }[kind];
      const of = { tpv: 'every fund in the portfolio', elp: 'the funds that are eligible for the LAMF journey', nep: 'the funds that are not eligible' }[kind];
      return { t: name, s: fs.length + ' of the ' + FUNDS.length + ' funds – ' + of,
        inputs: [], formula: name + ' = the sum of the Current Value of ' + of,
        tlabel: 'Funds included', table: ['Fund', 'Current Value', _list(fs, (x) => rs(x.value))],
        work: [['Sum of the ' + fs.length + ' values', _dec(tot, 2)]],
        round: 'No rounding – the values are already in paise.', out: rs(_dec(tot, 2)) };
    }
    if (kind === 'cl') {
      const fs = _rows((x) => !x.ne), tot = fs.reduce((a, x) => a + _amt(x.cl), 0);
      return { t: 'Credit Limit Available', s: 'Also shown as “Your maximum credit limit is” and as the Credit Limit on the product card',
        inputs: [], formula: 'Credit Limit Available = the sum of every fund’s Credit Limit (current value × LTV %)',
        tlabel: 'Each fund’s credit limit', table: ['Fund', 'Credit Limit', _list(fs, (x) => rs(x.cl)) +
          `<tr><td>The other ${FUNDS.length - fs.length} funds (not eligible)</td><td>₹ 0</td></tr>`],
        work: [['Sum of the ' + fs.length + ' credit limits', tot.toLocaleString('en-IN')]],
        round: 'No further rounding – the total is the plain sum.', out: rs(PORTFOLIO.creditLimit) };
    }
    if (kind === 'fee') {
      const n = _amt(PORTFOLIO.creditLimit), raw = processingFee(PORTFOLIO.creditLimit);
      const band = n < 150000 ? '₹ 1,499 flat (limit below ₹ 1,50,000)'
        : n <= 1000000 ? '1% (₹ 1,50,000 – ₹ 10,00,000)'
        : n <= 5000000 ? '0.8% (above ₹ 10,00,000 – ₹ 50,00,000)' : '0.5% (above ₹ 50,00,000)';
      return { t: 'Processing Fee', s: 'Inclusive of Lien Marking, Lien Removal and Stamp Duty · exclusive of GST',
        inputs: [['Sanctioned Amount', rs(PORTFOLIO.creditLimit) + ' – the credit limit on the card'], ['Slab', band]],
        formula: 'Processing Fee = Sanctioned Amount × the slab rate',
        tlabel: 'Processing fee slabs', table: ['Sanctioned Amount', 'Processing Fee',
          '<tr><td>Below ₹ 1,50,000</td><td>₹ 1,499 flat</td></tr>' +
          '<tr><td>₹ 1,50,000 – ₹ 10,00,000</td><td>1%</td></tr>' +
          '<tr><td>Above ₹ 10,00,000 – ₹ 50,00,000</td><td>0.8%</td></tr>' +
          '<tr><td>Above ₹ 50,00,000</td><td>0.5%</td></tr>'],
        work: [[PORTFOLIO.creditLimit + ' × ' + band.split(' ')[0], _dec(raw, 2)]],
        round: 'Rounded to the nearest rupee.', out: rs(inr(Math.round(raw))) };
    }
    return null;
  };

  const calcPopup = (k) => {
    const c = CALC(k); if (!c) return;
    const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
    document.body.insertAdjacentHTML('beforeend', `<div class="overlay cq-ov"><div class="modal cq-panel">
      <button type="button" class="cq-x" data-x aria-label="Close">${ICON.close || '✕'}</button>
      <span class="pill">How this is calculated</span>
      <h3>${c.t}</h3>${c.s ? `<p class="cq-sub">${c.s}</p>` : ''}
      ${c.inputs && c.inputs.length ? `<h4>Inputs</h4><table class="cq-t">${c.inputs.map((x) => row(x[0], x[1])).join('')}</table>` : ''}
      <h4>Formula</h4><p class="cq-f">${c.formula}</p>
      ${c.table ? `<h4>${c.tlabel}</h4><table class="cq-t cq-l"><tr><th>${c.table[0]}</th><th>${c.table[1]}</th></tr>${c.table[2]}</table>` : ''}
      ${c.work && c.work.length ? `<h4>Working</h4><table class="cq-t">${c.work.map((x) => row(x[0], '= ' + x[1])).join('')}</table>` : ''}
      ${c.round ? `<h4>Rounding</h4><p class="cq-f">${c.round}</p>` : ''}
      <div class="cq-out"><span>Shown on the page</span><b>${c.out}</b></div>
      <p class="cq-note">Prototype review aid – this panel is not part of the live journey.</p>
    </div></div>`);
    const ov = document.querySelector('.cq-ov');
    document.body.classList.add('modal-open'); document.documentElement.classList.add('modal-open');
    const shut = () => { ov.remove(); document.body.classList.remove('modal-open'); document.documentElement.classList.remove('modal-open'); };
    ov.querySelector('[data-x]').onclick = shut;
    ov.onclick = (e) => { if (e.target === ov) shut(); };
  };
  const wireCq = () => document.querySelectorAll('[data-cq]').forEach((b) => { b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); calcPopup(b.dataset.cq); }; });

  const OFFER_TIPS = {
    rate: 'The interest rate applicable to your loan. Interest is charged only on the amount you withdraw from your sanctioned credit limit.',
    fee: 'A one-time processing fee charged on your sanctioned loan limit at the time of loan disbursal, inclusive of Lien Marking, Lien Removal and Stamp Duty. Taxes, if applicable, will be charged extra.',
    tenure: 'The repayment period applicable to your loan facility. The tenure shown is indicative and subject to the terms of your loan agreement.',
  };
  // Banner ticker (DISC-172): three messages scroll up one after another, 3 seconds each, then repeat
  const TICKER = ['Borrow only what you need and pay interest only on the utilised amount', 'Avail a loan of up to 75% of your eligible Mutual Fund portfolio', 'Quick digital process with fast loan disbursal'];
  // DISC-533 (prototype only): a product created and approved in the LMS prototype (lms-app) with "SCCL LOS" access switched on in its
  // Update Product Access Policy pop-up is offered here too, first, as in the UAT (rate = the product's minimum rate, tenure = its tenure).
  // DISC-573: the tenure months an LMS product allows – Discrete: the chosen months (e.g. 12, 24, 36); Range: every month min – max
  const lmsMonths = (t) => {
    if (t['t-tt'] === 'Discrete') return (t.chips || []).map(Number).filter(Boolean).sort((a, b) => a - b);
    const m = []; for (let v = +t['t-te1']; v <= +t['t-te2']; v += 1) m.push(v); return m;
  };
  // Curated Offers card: one month → “12”; several → “min - max” (e.g. 12 - 36), as the UAT card
  const lmsTenureText = (t) => { const m = lmsMonths(t); return !m.length ? '' : m.length === 1 ? String(m[0]) : `${m[0]} - ${m[m.length - 1]}`; };
  // DISC-589: a product card is shown only for an LMS product that is Active, mapped to SCCL LOS and within its validity (Valid From – Valid Till);
  // an expired product or one not mapped to SCCL LOS gets no card (UAT 01-12-2026)
  const todayIso = () => { const d = new Date(), z = (v) => (v < 10 ? '0' : '') + v; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  const lmsOffers = () => { try { const t = todayIso(); return (JSON.parse(localStorage.getItem('lms-products-v4')) || []).filter((x) => x.status === 'Active' && (x.lsp || []).indexOf('SCCL LOS') >= 0 && x.terms
    && (!x.till || x.till >= t) && (!x.from || x.from <= t)); } catch (e) { return []; } };
  // DISC-563: the live product card has no “KFS document” row (UAT 29-11-2026) – kept only on the drop-off view (16.3), not re-checked yet
  const lmsOffer = (x) => {
    const t = x.terms, ten = lmsTenureText(t);
    return `<div class="offer" title="${String(x.name).replace(/"/g, '&quot;')} (${x.code})"><div class="offer-in">
          <div class="offer-row"><span class="ol">Credit Limit ${cq('cl')}</span><a class="ov" data-cta="how-calculated">${rs(PORTFOLIO.creditLimit)}</a></div>
          <div class="offer-grid">
            <div><span>Interest Rate</span><u class="tip" tabindex="0" data-tip="${OFFER_TIPS.rate}">${Number(t['t-ri1']).toFixed(2)}% p.a.</u></div>
            <div style="text-align:center"><span>Processing Fee ${cq('fee')}</span><u class="tip tip-c" tabindex="0" data-tip="${OFFER_TIPS.fee}">${rs(inr(processingFee(PORTFOLIO.creditLimit)))}</u></div>
            <div style="text-align:right"><span>Tenure in Months</span><u class="tip tip-r" tabindex="0" data-tip="${OFFER_TIPS.tenure}">${ten}</u></div>
          </div></div>
        <button class="offer-btn" data-cta="start-application" data-lms="${x.code}">Start Application</button></div>`;
  };
  // DISC-581: not eligible – credit limit below the minimum (₹10,000; maximum ₹2,00,00,000): red banner on the card, no Start Application.
  // Sample values as the owner's UAT screenshot (29-11-2026).
  const LMS_LOGIN = ['lms-app', 'login.html'].join('/');   // DISC-592
  const LIMIT_MIN = 10000, LIMIT_MAX = 20000000, NE_LIMIT = { limit: '3,400', rate: '11.00% p.a.', fee: '1,499' };
  T.curated = (o = {}) => `
    ${header('app')}
    <div class="info-banner ticker"><div class="tk-win"><div class="tk-list">${[...TICKER, TICKER[0]].map((t) => `<span>${img('banner-icon.png')}${t}</span>`).join('')}</div></div></div>
    <main class="wrap-980 curated">
      <h3 class="co-t">Curated offers for you</h3>
      <p class="co-s">Processing fee and monthly EMI shown are indicative. Final values will depend on the actual loan amount availed.</p>
      ${o.noProduct ? '<div class="offers offers-none"></div>' : `<div class="offers ${!o.dropoff && !o.minLimit && lmsOffers().length ? 'two' : ''}">${o.dropoff || o.minLimit ? '' : lmsOffers().map(lmsOffer).join('')}
      <div class="offer ${o.dropoff ? 'drop' : ''} ${o.minLimit ? 'offer-ne' : ''}">
        ${o.dropoff ? '<div class="offer-prog">1/4 Complete your application to get cash</div>' : ''}
        ${o.minLimit ? `<div class="offer-err" role="alert">Minimum ${rs(inr(LIMIT_MIN))} credit limit required</div>` : ''}
        <div class="offer-in">
          <div class="offer-row"><span class="ol">Credit Limit ${o.minLimit ? '' : cq('cl')}</span><a class="ov" data-cta="how-calculated">${rs(o.minLimit ? NE_LIMIT.limit : PORTFOLIO.creditLimit)}</a></div>
          <div class="offer-grid">
            <div><span>Interest Rate</span><u class="tip" tabindex="0" data-tip="${OFFER_TIPS.rate}">${o.minLimit ? NE_LIMIT.rate : PORTFOLIO.interest}</u></div>
            <div style="text-align:center"><span>Processing Fee ${o.minLimit ? '' : cq('fee')}</span><u class="tip tip-c" tabindex="0" data-tip="${OFFER_TIPS.fee}">${rs(o.minLimit ? NE_LIMIT.fee : inr(processingFee(PORTFOLIO.creditLimit)))}</u></div>
            <div style="text-align:right"><span>Tenure in Months</span><u class="tip tip-r" tabindex="0" data-tip="${OFFER_TIPS.tenure}">${PORTFOLIO.tenure}</u></div>
          </div>
        </div>
        ${o.dropoff ? `<a class="kfs-row" data-cta="kfs-document"><span class="kfs-ico">${ICON.doc}</span>KFS document<span class="kfs-chev">›</span></a>` : ''}
        ${o.dropoff ? `<div class="offer-2btn"><button class="discard" data-cta="discard">Discard</button><button class="btn-primary" data-cta="continue">Continue</button></div>`
                    : o.minLimit ? '' : `<button class="offer-btn" data-cta="start-application">Start Application</button>`}
      </div></div>`}
      <p class="tpv">Total Portfolio Value ${cq('tpv')} <span>${rs(PORTFOLIO.total)}</span></p>
      <p class="lu">Last updated: ${PORTFOLIO.lastUpdated} <a class="rf" data-cta="refresh-portfolio"><span>${ICON.refresh}</span>Refresh portfolio</a></p>
      <div class="mobile-strip"><span>${CUSTOMER.mobileMasked2}</span><span>13 Security<span class="dotsep">•</span>${rs(PORTFOLIO.total)}</span></div>
      ${FUNDS.map(offerCard).join('')}
    </main>`;

  /* 12.1.x How is it calculated */
  T.calc = (tab = 'all') => {
    const byCL = (a, b) => parseInt(b.cl.replace(/,/g, '')) - parseInt(a.cl.replace(/,/g, ''));
    const list = tab === 'all' ? FUNDS : tab === 'eligible' ? FUNDS.filter((f) => !f.ne).sort(byCL) : FUNDS.filter((f) => f.ne);
    const n = tab === 'all' ? 13 : tab === 'eligible' ? 9 : 4;
    const tabBtn = (k, l) => `<button class="tab ${tab === k ? 'on' : ''}" data-cta="tab-${k}">${l}</button>`;
    return `
    ${header('app')}
    <div class="wrap-980"><a class="back" data-cta="back">${ICON.back}Loan Against Mutual Funds</a></div>
    <main class="wrap-680 calc">
      <div class="cl-hero"><div><p>Your maximum credit limit is ${cq('cl')}</p><h2>${rs(PORTFOLIO.creditLimit)}</h2></div>${img('coins.png', 'coins')}</div>
      <p class="cl-desc">We determine your credit limit based on your eligible mutual fund portfolio and our lending policies. This is the maximum amount you can borrow.</p>
      <div class="cl-rows">
        <div><b>Total Portfolio Value ${cq('tpv')}</b><b>${rs(PORTFOLIO.total)}</b></div>
        <div><span>Non-Eligible Portfolio Value ${cq('nep')}</span><span>- ${rs(PORTFOLIO.nonEligible)}</span></div>
        <div><span>Eligible Portfolio Value ${cq('elp')}</span><span>${rs(PORTFOLIO.eligible)}</span></div>
        <div><span>Credit Limit Available ${cq('cl')}</span><span>${rs(PORTFOLIO.creditLimit)}</span></div>
      </div>
      <div class="tabs">${tabBtn('all', 'All')}${tabBtn('eligible', 'Eligible Portfolio')}${tabBtn('ne', 'Non-Eligible Portfolio')}</div>
      <div class="mobile-strip sm"><span>${CUSTOMER.mobileMasked2}</span><span>${n} Security</span></div>
      ${list.map(calcCard).join('')}
    </main>`;
  };

  /* 12.2 Refresh portfolio modal */
  T.refreshModal = () => `
    <div class="modal m-refresh">${closeBtn}
      <h3>Refresh all linked portfolios to continue</h3>
      <p>Please refresh your portfolio to view the current value of your investments and continue with the application.</p>
      <div class="rf-box"><div><b>${CUSTOMER.mobileMasked2}</b><span>Last refreshed Today</span></div><a class="link-yellow" data-cta="refresh-portfolio">Refresh Portfolio</a></div>
    </div>`;

  /* 13.x MF Selection. o = {loan, sliderPct, editLoan, mv, count, selected:{id:amt}, editing:{id:val}, ctaDisabled, cta} */
  const SEL_ORDER = ['icici', 'axis', 'kotak', 'nippontw', 'whiteoak', 'hsbc', 'ednifty', 'canara', 'sbi'];
  T.selection = (o = {}) => {
    const sel = o.selected || {};
    return `
    <div class="sticky-top">${header('app')}${stepper(1)}</div>
    <main class="wrap sel-page">
      <a class="back" data-cta="back">${ICON.back}Back</a>
      <div class="loan-box">
        <p class="lb-t">Loan Amount</p>
        ${(() => {   // DISC-612: a real slider – drag it and the amount and the Continue CTA follow at once; the pencil opens the edit box
          const amt = o.editLoan ? num(o.editLoan) : num(o.loan || '2,00,00,000');
          return `<p class="lb-v" id="lb-show"${o.editLoan ? ' hidden' : ''}><span id="lb-amt">${rs(inr(amt))}</span><button type="button" class="pen" data-cta="edit-loan" aria-label="Edit loan amount">${ICON.pencilSolid}</button></p>
        <div class="lb-edit" id="lb-edit"${o.editLoan ? '' : ' hidden'}><span class="rs">₹</span><input id="lb-input" inputmode="numeric" value="${o.editLoan || amt}"><a class="link-yellow" data-cta="update-loan">Update</a></div>
        <div class="slider"><input type="range" id="lb-range" min="${LOAN_MIN}" max="${LOAN_MAX}" step="${LOAN_STEP}" value="${amt}" aria-label="Loan amount">
          <div class="ends"><span>${rs('10,000')}</span><span>${rs('2,00,00,000')}</span></div></div>`; })()}
      </div>
      <h2 class="fs-t">Funds selected for pledging</h2>
      <p class="fs-s">Current market value of units selected for pledging <b id="fs-mv">${rs(AMT(o.mv || '2,66,66,667.21'))}</b> <span class="gap"></span>No. of funds selected <b id="fs-n">${o.count ?? 3}</b></p>
      <label class="sel-all"><span class="cbx part" id="sel-all" data-cta="select-all" role="checkbox" tabindex="0"><i></i></span>Select All</label>
      <div class="mobile-strip"><span>${CUSTOMER.mobileMasked2}</span><span>9 Fund<span class="dotsep">•</span>${rs(PORTFOLIO.eligible)}</span></div>
      ${SEL_ORDER.map((id) => selectCard(F[id], { checked: id in sel || (o.editing && id in o.editing), amount: sel[id], editing: o.editing && o.editing[id] })).join('')}
      <div style="height:30px"></div>
    </main>
    <div class="cta-bar"><button class="btn ${o.ctaDisabled ? 'btn-disabled' : 'btn-primary'}" data-cta="continue-to-apply">Continue to apply ${rs(o.cta || '2,00,00,000')}</button></div>`;
  };
  // DISC-612: the loan amount box on the Mutual Fund Selection page. The amount moves in hundreds – a typed value is
  // rounded DOWN to the nearest ₹100 (2345489 → 23,45,400) – and it starts at the maximum the product allows.
  const LOAN_MIN = 10000, LOAN_MAX = 20000000, LOAN_STEP = 100;
  const num = (v) => Number(String(v).replace(/[^\d]/g, '')) || 0;
  const toHundreds = (n) => Math.max(LOAN_MIN, Math.min(LOAN_MAX, Math.floor(n / LOAN_STEP) * LOAN_STEP));
  const wireLoanBox = () => {
    const range = document.getElementById('lb-range'); if (!range) return;
    const amtEl = document.getElementById('lb-amt'), show = document.getElementById('lb-show');
    const box = document.getElementById('lb-edit'), input = document.getElementById('lb-input');
    const cta = document.querySelector('[data-cta="continue-to-apply"]');
    const paint = () => { const p = ((range.value - LOAN_MIN) / (LOAN_MAX - LOAN_MIN)) * 100;
      range.style.setProperty('--p', p + '%'); };
    const setAmount = (n, moveSlider) => {
      const v = toHundreds(n);
      if (moveSlider) range.value = v;
      if (amtEl) amtEl.innerHTML = rs(inr(v));
      if (cta) cta.innerHTML = `Continue to apply ${rs(inr(v))}`;   // updates while the slider is being dragged
      paint();
      return v;
    };
    paint();
    range.addEventListener('input', () => setAmount(range.value, false));   // 'input' – live, not on release
    const openEdit = () => { show.hidden = true; box.hidden = false; input.value = num(range.value);
      if (cta) { cta.classList.add('btn-disabled'); cta.classList.remove('btn-primary'); cta.setAttribute('aria-disabled', 'true'); }
      input.focus(); input.select(); };
    const closeEdit = (v) => { setAmount(v, true); box.hidden = true; show.hidden = false;
      if (cta) { cta.classList.remove('btn-disabled'); cta.classList.add('btn-primary'); cta.removeAttribute('aria-disabled'); } };
    document.querySelectorAll('[data-cta="edit-loan"]').forEach((b) => { b.onclick = openEdit; });
    document.querySelectorAll('[data-cta="update-loan"]').forEach((b) => { b.onclick = (e) => { e.preventDefault(); closeEdit(num(input.value)); }; });
    if (input) {
      input.addEventListener('input', () => { input.value = input.value.replace(/[^\d]/g, '').slice(0, 9); });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); closeEdit(num(input.value)); } });
    }
  };

  const SEL_DEFAULT = { selected: { icici: '1,40,30,794', axis: '53,69,420', kotak: '5,99,786' } };

  // DISC-608: the browser's own location prompt, drawn as the browser the reviewer is using shows it (UAT 06-12-2026):
  // Chrome stacks three full-width buttons, Edge puts Block / Just this Time / Allow in a row. Everything else gets the
  // Chrome layout. The three choices map to the same CTAs either way – allow, allow once, block.
  const isEdge = () => /\bEdg\//.test(navigator.userAgent);
  T.locationPopup = () => {
    const head = `<button class="x" data-cta="loc-close" aria-label="Close">✕</button><div class="t">uatlamf.shriramcredit.in wants to</div>
      <div class="row"><span style="width:16px;height:16px;display:block">${ICON.pin}</span>Know your location</div>`;
    if (isEdge()) {
      return `<div class="perm perm-edge">${head}
        <div class="btns"><button data-cta="loc-block">Block</button><button data-cta="loc-once">Just this Time</button><button data-cta="loc-allow">Allow</button></div></div>`;
    }
    return `<div class="perm perm-chrome">${head}
      <div class="btns"><button data-cta="loc-allow">Allow while visiting the site</button>
        <button data-cta="loc-once">Allow this time</button>
        <button data-cta="loc-block">Never allow</button></div></div>`;
  };

  T.locationToast = () => `<div class="toast"><span class="ico">i</span>Kindly provide location access in order to proceed with the loan application. <a class="link-yellow" data-cta="refresh">Refresh</a></div>`;

  T.ongoingModal = () => `
    <div class="modal m-ongoing"><p>You have an ongoing loan application, would you like to proceed further with it?</p>
      <div class="two"><button class="btn btn-outline" data-cta="go-dashboard">No, Take me to the dashboard</button><button class="btn btn-primary" data-cta="yes-continue">Yes, Continue</button></div></div>`;

  // DISC-534 (prototype only): when the customer starts from an offer of a product created in the LMS prototype, the summary follows
  // that product (UAT): Tenure drop-down = every month from min to max (Range, default the max) or only the months set (Discrete);
  // Repayment Type = a drop-down when the product allows both Interest Only (Balloon Type) and Fully Amortized, else the one type;
  // Disbursement Type Revolving → "Line of Credit"; Interest Rate = the product's minimum rate.
  const lmsProduct = () => { try { const c = sessionStorage.getItem('lamf.lmsOffer'); return c ? (JSON.parse(localStorage.getItem('lms-products-v4')) || []).filter((x) => x.code === c)[0] : null; } catch (e) { return null; } };
  const lmsSummary = () => {
    const x = lmsProduct();
    if (!x || !x.terms) return `<div class="kv big"><b>Tenure</b><span>12 months</span></div>
        <div class="kv big"><b>Disbursement Type</b><span>Multiple</span></div>
        <div class="kv big"><b>Repayment Type</b><span>Interest Only</span></div>
        <div class="sum-2"><div><span>Interest Rate ${i()}</span><em>10.5% p.a</em></div>`;
    const t = x.terms, k = x.coll || {};
    const months = lmsMonths(t);
    const opt = (v, sel) => `<option${sel ? ' selected' : ''}>${v}</option>`;
    const rep = [k.bt && 'Interest Only', k.fa && 'Fully Amortized'].filter(Boolean);
    const disb = ({ 'Revolving Overdraft': 'Line of Credit', 'Single Disbursement': 'Single', 'Multiple Disbursement': 'Multiple' })[x.disb] || 'Multiple';
    // DISC-573: one tenure (e.g. only 12) → shown as text; several (e.g. 12, 24, 36) → drop-down with exactly those months
    return `<div class="kv big"><b>Tenure (in months)</b>${months.length > 1 ? `<span class="sum-sel"><select aria-label="Tenure in months">${months.map((m, j) => opt(m, j === months.length - 1)).join('')}</select></span>` : `<span>${months[0] || 12}</span>`}</div>
        <div class="kv big"><b>Disbursement Type</b><span>${disb}</span></div>
        <div class="kv big"><b>Repayment Type</b>${rep.length > 1 ? `<span class="sum-sel"><select aria-label="Repayment Type">${rep.map((r, j) => opt(r, !j)).join('')}</select></span>` : `<span>${rep[0] || 'Interest Only'}</span>`}</div>
        <div class="sum-2"><div><span>Interest Rate ${i()}</span><em>${+t['t-ri1']}% p.a</em></div>`;
  };
  /* 14 Summary */
  T.summary = () => `
    <div class="sticky-top">${header('app')}${stepper(1)}</div>
    <main class="wrap sum-page">
      <a class="back" data-cta="back">${ICON.back}Back</a>
      <div class="wrap-840 sum">
        <h3>Application details</h3>
        <div class="sum-box"><div><span>Loan amount</span><b>${rs('1,55,36,100')}</b></div><div style="text-align:right"><span>Pledge Value</span><b>${rs('2,07,14,800.22')}</b></div></div>
        ${lmsSummary()}<div><span>Monthly Interest ${i()}</span><em>${rs('1,35,940.88')}</em></div></div>
        <h3>Charges (Inclusive of GST)</h3>
        <div class="kv"><span class="g">Processing fee ${i()}</span><em>${rs('91,664')}</em></div>
        <div class="kv"><span class="g">Stamp duty ${i()}</span><span>${rs('236')}</span></div>
        <div class="kv"><span class="g">Lien Marking Charges ${i()}</span><span>${rs('531')}</span></div>
        <div class="kv"><span class="g">Lien Removal Charges ${i()}</span><span>${rs('118')}</span></div>
        <h3>Repayment details</h3>
        <div class="kv"><span class="g">Interest autopay</span><span>5th of every month</span></div>
      </div>
      <div style="height:30px"></div>
    </main>
    <div class="cta-bar"><button class="btn btn-primary" style="width:178px" data-cta="continue">Continue</button></div>`;

  // DISC-615: the tenure control is a styled dropdown as the UAT, not the browser's own select – a box with a
  // chevron that flips when open, and a white panel listing the months.
  const tenureSelect = (months, sel) => `<span class="sum-dd" data-dd>
      <button type="button" class="sum-dd-b" data-dd-b aria-haspopup="listbox" aria-expanded="false"><span data-dd-v>${sel}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <span class="sum-dd-p" data-dd-p role="listbox" hidden>${months.map((m) => `<button type="button" role="option" data-dd-o="${m}" aria-selected="${m === sel}">${m}</button>`).join('')}</span></span>`;
  const wireDropdowns = () => {
    document.querySelectorAll('[data-dd]').forEach((dd) => {
      const btn = dd.querySelector('[data-dd-b]'), panel = dd.querySelector('[data-dd-p]'), val = dd.querySelector('[data-dd-v]');
      const open = (on) => { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); dd.classList.toggle('open', on); };
      btn.onclick = (e) => { e.stopPropagation(); open(panel.hidden); };
      panel.querySelectorAll('[data-dd-o]').forEach((o) => { o.onclick = (e) => { e.stopPropagation();
        val.textContent = o.dataset.ddO;
        panel.querySelectorAll('[data-dd-o]').forEach((x) => x.setAttribute('aria-selected', String(x === o)));
        open(false); dd.dispatchEvent(new CustomEvent('dd-change', { detail: o.dataset.ddO, bubbles: true })); }; });
      document.addEventListener('click', () => open(false));
      dd.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
    });
  };

  /* 14.1 Summary – Credit line product (DISC-594, UAT 01-12-2026).
     Differences from 14: Disbursement Type “Line of Credit”; Tenure drop-down 12 – 72; one “Processing Fee*” row
     (₹ 4,000 + GST) with the note that it already covers Lien Marking, Lien Removal and Stamp Duty – so no separate
     “Charges” block; and a “Due Date” row instead of the “Repayment details” block. Values are the UAT ones. */
  // DISC-615: the amount and the pledge value come from what the customer selected on the Mutual Fund Selection
  // page (stored there); the monthly interest and the processing fee are worked out from that amount.
  const CL_SUM = { rate: 11, months: [12, 24, 36, 48, 60, 72], tenure: 36, due: '5th of every month' };
  const SUM_LOAN = 'lamf.sumLoan', SUM_PLEDGE = 'lamf.sumPledge';
  const clSummary = () => {
    const loan = store.get(SUM_LOAN) || 20000000;
    const pledge = store.get(SUM_PLEDGE) || loan / 0.75;
    return { loan, pledge, monthly: (loan * CL_SUM.rate / 100) / 12, fee: processingFee(loan) };
  };
  T.summaryCl = () => `
    <div class="sticky-top">${header('app')}${stepper(1)}</div>
    <main class="wrap sum-page">
      <a class="back" data-cta="back">${ICON.back}Back</a>
      <div class="wrap-840 sum">
        <h3>Application details</h3>
        ${(() => { const c = clSummary(); return `
        <div class="sum-box"><div><span>Loan amount</span><b>${rs(inr(c.loan))}</b></div><div style="text-align:right"><span>Pledge Value</span><b>${rs(AMT(c.pledge))}</b></div></div>
        <div class="kv big"><b>Tenure (in months)</b>${tenureSelect(CL_SUM.months, CL_SUM.tenure)}</div>
        <div class="kv big"><b>Disbursement Type</b><span>Line of Credit</span></div>
        <div class="kv big"><b>Repayment Type</b><span>Interest Only</span></div>
        <div class="sum-2"><div><span>Interest Rate ${i()}</span><em>${CL_SUM.rate}% p.a</em></div><div><span>Monthly Interest ${i()}</span><em>${rs(AMT(c.monthly))}</em></div></div>
        <div class="kv big"><b>Processing Fee*</b><span>${rs(inr(c.fee))} + GST</span></div>`; })()}
        <p class="sum-pf-note">*One-time processing fee, inclusive of Lien Marking, Lien Removal, Stamp Duty</p>
        <div class="kv big"><b>Due Date</b><span>${CL_SUM.due}</span></div>
      </div>
      <div style="height:30px"></div>
    </main>
    <div class="cta-bar"><button class="btn btn-primary" style="width:178px" data-cta="continue">Continue</button></div>`;

  /* 16.x KYC. o = {email:'input'|'filled'|'done', aadhaar:'pending'|'start'|'status'|'done', photo:'pending'|'start'|'done', photoErr, bank, bankForm, cont:'on'|'off'} */
  const kycRow = (n, title, state, extra = '') => {
    const done = state === 'done';
    if (state === 'openPending') {     // current step, still pending, with its action (Bank Details form, Agreement & E-Mandate)
      return `<div class="kyc-row open"><div class="kyc-h"><span class="kn act">${n}</span><span class="kt">${title}</span><span class="badge pending">Pending</span></div>${extra}</div>`;
    }
    if (state === 'doneOpen') {        // complete, with its details still shown (verified bank account)
      return `<div class="kyc-row open"><div class="kyc-h"><span class="kn done">${ICON.check}</span><span class="kt">${title}</span><span class="badge complete">Complete</span></div>${extra}</div>`;
    }
    const badge = state === 'done' ? '<span class="badge complete">Complete</span>' : state === 'pending' ? '<span class="badge pending">Pending</span>' : '';
    return `<div class="kyc-row ${state === 'pending' || done ? '' : 'open'}">
      <div class="kyc-h"><span class="kn ${done ? 'done' : state !== 'pending' ? 'act' : ''}">${done ? ICON.check : n}</span><span class="kt">${title}</span>${badge}</div>${extra}</div>`;
  };
  const DL = img('digilocker-logo.png', 'dl-inline');
  T.kyc = (o = {}) => {
    const email = o.email || 'input';
    const aad = o.aadhaar || 'pending';
    const photo = o.photo || 'pending';
    const emailExtra = email === 'done' ? '' : `
      <input class="input kyc-in ${email === 'filled' ? 'autofill' : ''}" value="${email === 'filled' ? CUSTOMER.email : ''}">
      <p class="kyc-note">We will use this email address for all official communications related to your loan application and account.</p>
      <button class="btn btn-primary bold kyc-btn" data-cta="verify-email">Verify</button>`;
    const aadExtra = aad === 'start' ? `<button class="btn btn-primary bold kyc-btn" data-cta="start-kyc">Start KYC</button>`
      : aad === 'status' ? `<button class="btn kyc-btn status-btn"><b>Getting status</b><small>This might take up to 2m:58s</small></button>
          <p class="kyc-italic">Your Aadhaar details are being fetched from DigiLocker. This process may take a few minutes. Please keep this tab open and avoid refreshing the page.</p>` : '';
    const photoExtra = photo === 'start' ? `<button class="btn btn-primary bold kyc-btn sm" data-cta="start-photo">Start</button>` : '';
    const failNote = (msg) => (msg ? `<p class="field-err kyc-fail">${msg}</p>` : '');
    const bankRow = o.bank   // 16.8: verified bank account shown as a card
      ? kycRow(5, 'Bank Details', 'doneOpen', `<div class="kyc-bank">${o.bank.logo ? img(o.bank.logo, 'kb-logo') : `<span class="kb-logo kb-gen">${ICON.bank}</span>`}<span>${o.bank.name} <span class="kb-n">${o.bank.account.slice(-4)}</span></span><b>IFSC</b><span class="kb-n">${o.bank.ifsc}</span><span class="kb-ok">${ICON.check}</span></div>`)
      : o.bankForm ? kycRow(5, 'Bank Details', 'openPending', o.bankForm) : kycRow(5, 'Bank Details', 'pending');
    return `
    <div class="sticky-top">${header('app')}${stepper(2)}</div>
    <main class="wrap kyc-page">
      <a class="back" data-cta="back">${ICON.back}Back</a>
      <div class="loan-strip">Your loan amount is ${rs('1,55,36,100')} <a class="link-yellow sm" data-cta="view-details">View details</a></div>
      <h1 class="kyc-title">KYC Verification <small>This step is required as per our lending guidelines.</small></h1>
      ${kycRow(1, 'Email Verification', email === 'done' ? 'done' : 'open', emailExtra)}
      ${kycRow(2, 'PAN Verification', 'done')}
      ${kycRow(3, 'Aadhaar Verification with ' + DL, aad === 'done' ? 'done' : aad === 'pending' ? 'pending' : 'open', aadExtra)}
      ${kycRow(4, 'Photo Verification', photo === 'done' ? 'done' : photo === 'start' ? 'open' : 'pending', photoExtra + failNote(o.photoErr))}
      ${bankRow}
      ${o.cont ? `<button class="btn ${o.cont === 'on' ? 'btn-primary' : 'btn-disabled'} bold kyc-btn kyc-cont" data-cta="kyc-continue">Continue</button>` : ''}
    </main>`;
  };

  /* 16.2 Loan details popup */
  const ldCard = (f, u, cv, sa, ml) => `
    <div class="fund-card"><div class="body">
      <div class="sel-top">${fundHead(f, f.sel)}<div class="sel-amt"><div class="lbl">Selected Amount ${i()}</div><span class="amt">${rs(sa)}</span></div></div>
      <div class="fund-cols three sel-cols" style="margin-left:0"><div><div class="lbl">Selected Units ${i()}</div><div class="val">${UNITS(u)}</div></div>
      <div><div class="lbl">Current Value ${i()}</div><div class="val">${rs(AMT(cv))}</div></div>
      <div><div class="lbl">Max Limit ${i()}</div><div class="val">${rs(LIMIT(ml))}</div></div></div></div></div>`;
  T.loanDetailsModal = () => `
    <div class="modal m-ld">${closeBtn}
      <h3>Loan details</h3>
      <div class="ld-3"><div><span>Loan Amount</span><b>${rs('1,55,36,100')}</b></div><div><span>Market Value of MF selected</span><b>${rs('2,07,14,799.99')}</b></div><div><span>No. of MF selected</span><b>2</b></div></div>
      <h3>Mutual Fund selected for pledging</h3>
      ${ldCard(F.icici, '93001.86', '1,87,07,725.33', '1,40,30,794', '1,40,30,794')}
      ${ldCard(F.axis, '19033.17', '20,07,074.66', '15,05,306', '53,69,420')}
    </div>`;

  /* 16.3 Email OTP popup */
  T.emailOtpModal = () => `
    <div class="modal m-eotp">
      <h3>Enter OTP</h3>
      <p class="sent">A 6-digit OTP has been sent to your registered email address<br><b>${CUSTOMER.email}</b></p>
      <div class="otp big">${'<input maxlength="1" inputmode="numeric">'.repeat(6)}</div>
      <p class="otp-hint">Please use OTP <b>${OTP_RULES.demoOtp}</b> to proceed</p>
      <p class="field-err" id="demo-otp-err"></p>
      <p class="resend">Didn’t receive OTP? <b>0:29</b> <span class="mut">Resend OTP</span></p>
      <button class="btn btn-disabled btn-block" data-cta="submit-otp">Submit OTP</button>
    </div>`;

  /* 16.5.1 / 16.5.5 Digio gateway (simulated third-party screen) */
  T.digio = (fetching) => `
    <main class="digio-bg"><div class="digio">
      <div class="dg-h">${img('digio-logo.png', '', 'height:30px')}<span class="dg-r">${img('digio-icons.png', '', 'height:30px')}<span class="sec">Secured by <b>digio</b></span></span></div>
      <div class="dg-body ${fetching ? 'dim' : ''}">
        ${img('digio-digilocker.png', 'dg-dl')}
        <h4>${fetching ? 'Securely fetching documents' : 'Steps to securely fetch documents'}</h4>
        <div class="dg-steps">
          <div class="dg-s">${img('digio-step1.png')}<b>Enter Aadhaar number</b></div>
          <div class="dg-s">${img('digio-step2.png')}<b>Enter OTP and PIN (optional)</b></div>
          <div class="dg-s top">${img('digio-step3.png')}<div><b>Select requested documents:</b>
            <div class="dg-docs"><span class="blue">Issued Documents &nbsp;(2)</span><span class="sa">Select All <i class="cb b ${fetching ? '' : 'on'}"></i></span>
            <span>Aadhaar Card</span><i class="cb g on"></i><span>PAN Verification Record</span><i class="cb g on"></i></div></div></div>
          <div class="dg-s">${img('digio-step4.png')}<b>Document fetch from DigiLocker</b></div>
        </div>
        ${fetching ? '' : `
        <div class="dg-req"><div class="rq"><b>Requested:</b> Aadhaar Card <span class="sep"></span> PAN Card</div>
          <div class="consent-txt">I provide my consent to share my Aadhaar Number, Date of Birth and Name from my Aadhaar eKYC information with the Income Tax Department, All States for the purpose of fetching my PAN Verification Record into DigiLocker.</div></div>`}
      </div>
      ${fetching ? `<div class="dg-fetch">${img('digio-fetch.png', 'spin-img')}<h4>Securely fetching documents</h4><p>Please do not refresh or close the window</p></div>`
        : `<div class="dg-auth"><label><i class="cb b on" id="dg-auth" role="checkbox" aria-checked="true" tabindex="0"></i><span>By proceeding further I hereby authorize Digio to pull my documents from Digilocker and share with <b class="blue">SHRIRAM CREDIT COMPANY LIMITED</b></span></label></div>
           <div class="dg-btns"><button class="dg-cancel" data-cta="cancel">Cancel</button><button class="dg-proceed" data-cta="proceed">Proceed</button></div>`}
    </div></main>`;

  /* 16.5.2 – 16.5.4 DigiLocker sign-in through Meri Pehchaan (the government's single sign-on, shown inside the
     Digio gateway). Rebuilt from the UAT screenshots of 06-12-2026 (DISC-616): the Meri Pehchaan logo, a white card
     with a purple foot, the Digio heading and the green CTA, and “Return to Digio” underneath. */
  const EYE = `<button type="button" class="mp-eye" aria-label="Show value"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20L20 4"/></svg></button>`;
  T.digilocker = (step) => {
    let card;
    if (step === 'aadhaar') card = `
      <h3>Digio</h3>
      <p class="mp-p">You are about to link your DigiLocker account with Digio application of Digiotech Solutions Pvt. Ltd.. You will be signed up for DigiLocker account if it does not exist.</p>
      <div class="mp-f"><input id="mp-aadhaar" type="password" inputmode="numeric" maxlength="12" placeholder="Enter Aadhaar or VID Number*" aria-label="Enter Aadhaar or VID Number">${EYE}</div>
      <button class="mp-btn" data-cta="next">Next</button>`;
    else if (step === 'otp') card = `
      <h3>Digio</h3>
      <p class="mp-p">DigiLocker has sent you an OTP to your registered mobile (xxxxxx1623)</p>
      <div class="mp-f"><input id="mp-otp" type="password" inputmode="numeric" maxlength="6" aria-label="OTP">${EYE}</div>
      <p class="mp-note">Wait few minutes for the OTP,<br><b>do not refresh or close!</b></p>
      <p class="otp-hint">Please use OTP <b>${OTP_RULES.demoOtp}</b> to proceed</p>
      <p class="field-err" id="demo-otp-err"></p>
      <button class="mp-btn" data-cta="submit">Continue</button>`;
    else card = `
      <h3 class="mp-h2">You are already registered with DigiLocker.</h3>
      <p class="mp-p">Please enter your 6 digit DigiLocker Security PIN</p>
      <div class="mp-f"><input id="mp-pin" type="password" inputmode="numeric" maxlength="6" placeholder="6 digit security PIN*" aria-label="6 digit security PIN">${EYE}</div>
      <a class="mp-link" data-cta="forgot-pin">Forgot security PIN?</a>
      <button class="mp-btn" data-cta="done">Continue</button>`;
    // The sign-in runs on Meri Pehchaan (accounts.digitallocker.gov.in). Its wordmark is drawn here as text –
    // a stand-in until the real logo image is supplied, the same as the UPI app marks (DISC-596).
    return `<main class="mp-bg">
      <div class="mp-top"><span class="mp-logo"><svg viewBox="0 0 26 40" aria-hidden="true"><path d="M3 2h7c7 0 12 6 12 18S17 38 10 38H3z" fill="#C0392B"/><path d="M8 2h3v36H8z" fill="#2C3E7B"/></svg>
        <span class="mp-wm"><b>Meri</b><em>Pehchaan</em><i>NATIONAL SINGLE SIGN-ON</i></span></span></div>
      <div class="mp-card mp-${step}">${card}</div>
      <a class="mp-return" data-cta="return-digio">Return to Digio</a></main>`;
  };


  /* 16.5.4.1 – 16.5.4.4 DigiLocker consent form and the hand back to Digio (DISC-624).
     After the Security PIN the customer lands on DigiLocker's own consent form (consent.digilocker.gov.in),
     ticks the two issued documents and clicks Allow. DigiLocker then processes the request, hands back to the
     requester (api.digitallocker.gov.in) and Digio takes over (ext.digio.in) before fetching the documents
     (16.5.5). Built from the UAT screenshots of 08-12-2026. Simulated third-party screens – see SIMULATED. */
  const DLI = {
    shield: `<svg viewBox="0 0 44 50" class="dlc-shield" aria-hidden="true"><path d="M22 1 2 8v18c0 12 8.5 19.5 20 23 11.5-3.5 20-11 20-23V8z" fill="#17A34A"/><path d="M13 25l6.5 6.5L31 19" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="#3c3c3c" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6"/></svg>`,
    cal: `<svg viewBox="0 0 24 24" fill="none" stroke="#3c3c3c" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`,
    help: `<svg viewBox="0 0 24 24" fill="none" stroke="#3c3c3c" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9.3 9.2a2.8 2.8 0 1 1 3.2 3.1v1.4" stroke-linecap="round"/><circle cx="12.4" cy="16.6" r="0.9" fill="#3c3c3c" stroke="none"/></svg>`,
    pen: `<svg viewBox="0 0 24 24" fill="none" stroke="#1668dc" stroke-width="1.6" aria-hidden="true"><path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14 6l4 4"/></svg>`,
    chev: `<svg viewBox="0 0 24 24" fill="none" stroke="#3c3c3c" stroke-width="1.8" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  // the consent form asks for the two issued documents, masked as DigiLocker shows them
  const panMask = () => 'XX' + String(CUSTOMER.pan).replace(/\s/g, '').slice(-6);
  const plus30 = () => {   // “Consent validity date (Today + 30 days)” – worked out, never a fixed date
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const d = new Date(); d.setDate(d.getDate() + 30);
    return ('0' + d.getDate()).slice(-2) + '-' + M[d.getMonth()] + '-' + d.getFullYear();
  };
  T.dlConsent = () => `
    <main class="dlc-bg">
      <div class="dlc-head">${img('digio-digilocker.png', 'dlc-logo')}${DLI.shield}</div>
      <div class="dlc-card">
        <p class="dlc-lead">Please provide your consent to share the following with <b>Shriram Credit</b>:</p>
        <div class="dlc-docs">
          <div class="dlc-dh"><span class="dlc-cv">${DLI.chev}</span><span>Issued Documents (2)</span>
            <span class="dlc-sa">Select all <i class="dlc-cb" id="dlc-all" role="checkbox" aria-checked="false" tabindex="0"></i></span></div>
          <div class="dlc-d"><span>Aadhaar Card ( XX0326 )</span><i class="dlc-cb" data-doc="aadhaar" role="checkbox" aria-checked="false" tabindex="0"></i></div>
          <div class="dlc-d"><span>PAN Verification Record ( ${panMask()} )</span><i class="dlc-cb" data-doc="pan" role="checkbox" aria-checked="false" tabindex="0"></i></div>
        </div>
        <div class="dlc-row"><span class="dlc-ico">${DLI.user}</span><div><b>Profile information</b><p>Name, Date of Birth, Gender</p></div></div>
        <div class="dlc-row"><span class="dlc-ico">${DLI.cal}</span><div><b>Consent validity date <em>(Today + 30 days)</em></b><p>${plus30()}</p></div>
          <a class="dlc-edit" data-cta="edit-validity">Edit ${DLI.pen}</a></div>
        <div class="dlc-row"><span class="dlc-ico">${DLI.help}</span><div><b>Purpose</b><p>Mutual fund account opening</p></div>
          <span class="dlc-cv dlc-pc">${DLI.chev}</span></div>
        <p class="dlc-law">Consent validity is subject to applicable laws.</p>
        <p class="dlc-law">By clicking 'Allow', you are giving consent to share with <b>Shriram Credit</b> .</p>
        <div class="dlc-btns"><button class="dlc-deny" data-cta="deny">Deny</button><button class="dlc-allow off" data-cta="allow">Allow</button></div>
      </div>
    </main>`;
  T.dlProcessing = () => `
    <main class="dlx-bg"><div class="dlx-card">${img('digio-digilocker.png', 'dlx-logo')}
      <div class="dlx-flow">
        <span class="dlx-b"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" aria-hidden="true"><path d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V7.5z" stroke-linejoin="round"/><path d="M14 3v4.5h4.5" stroke-linejoin="round"/><path d="M8.5 12.5h7M8.5 16h4.5" stroke-linecap="round"/></svg></span>
        <span class="dlx-dash"></span>
        <span class="dlx-b"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.7" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5" stroke-linejoin="round"/><path d="M5.5 10v7M9.8 10v7M14.2 10v7M18.5 10v7M3 20h18" stroke-linecap="round"/></svg></span>
      </div>
      <p>Processing your Request</p><p>please wait....</p></div></main>`;
  T.dlHandback = () => `
    <main class="dlx-bg"><div class="dlx-card">${img('digio-digilocker.png', 'dlx-logo')}
      <p class="dlx-h">Redirecting back to Requester...</p>
      <button class="dlx-btn" data-cta="continue">Continue</button>
      <small>Please click continue if you are not automatically redirected.</small></div></main>`;
  T.dlReturn = () => `
    <main class="dlr-bg"><div class="dlr"><span class="dlr-dots"><i></i><i></i><i></i><i></i></span><p>Redirecting from Digilocker...</p></div></main>`;

  /* 16.5.6 Digio exit */
  T.digioExit = () => `<main class="exit-bg"><div class="exit"><span class="ok-c">${ICON.check}</span><p>KYC process completed</p><small>Do not close the window. You will be redirected.</small></div></main>`;

  /* 16.5.7 LOS auto redirect */
  T.kycRedirect = () => `<main class="kyc-redir">${img('kyc-success.png', '', 'height:72px;mix-blend-mode:multiply')}<h4>KYC successfully completed.</h4><p>Redirecting you back to the process in 1 seconds</p></main>`;

  /* ======================================================
     16.6 – 24: Photo Verification, Bank Details, Customer Details, Pledging, Agreement & E-Mandate,
     Sanction letter, e-Sign, E-Mandate, Application submitted, Your loans.
     Taken from the Apply for New Loan prototype (lamf-existing-customer) and set for a new customer:
     every detail is captured in this journey (no record on file). Drafted for review page by page (DISC-171).
     ====================================================== */
  const APP = { loan: '1,55,36,100', amount: 15536100, pledge: '2,07,14,800.22' };
  const inr = (n) => Math.round(n).toLocaleString('en-IN');
  /* Details from PAN (screen 04) and Aadhaar (DigiLocker); the rest is entered on screen 17 */
  const KYC_PROFILE = {
    salutation: '', name: 'AZHAGARSAMY SUBBURAJ', dob: '14/05/1988', gender: 'Male', mother: '', father: '', marital: '',
    purpose: '', qualification: '', occupation: '', business: '', income: '', source: '', independent: '', pep: false, tax: false,
    addr1: '13/33, Kamaraj 3rd Street', addr2: 'Choolaimedu', addr3: 'Chennai, Tamil Nadu, 600094', landmark: 'N/A', pincode: '600094', city: 'Chennai',
  };
  const BANK_DEMO = { holder: 'AZHAGARSAMY SUBBURAJ', account: '001201548736', ifsc: 'ICIC0002692', name: 'ICICI Bank', type: 'Savings', logo: 'funds/icici.png' };

  /* 16.6 Photo verification mock (stands in for the live photo check): Success / Failure */
  T.kycMock = () => `
    ${header('app')}
    <main><div class="card mock-card kyc-mock">
      <h2>Mock Photo Verification Page</h2>
      <h4>Photo verification</h4>
      <p class="mock-p">Prototype only: choose the result to see how the journey continues.</p>
      <div class="mock-2btn">
        <button class="btn btn-primary bold" data-cta="mock-success">Success</button>
        <button class="btn btn-outline" data-cta="mock-failure">Failure</button>
      </div>
    </div></main>`;

  /* 16.7 Bank Details form: enter manually or fetch with a UPI ID (demo IFSC / UPI lookups – no bank service is called) */
  const IFSC_BANKS = { ICIC: 'ICICI Bank', HDFC: 'HDFC Bank', SBIN: 'State Bank of India', UTIB: 'Axis Bank', KKBK: 'Kotak Mahindra Bank', PUNB: 'Punjab National Bank', BARB: 'Bank of Baroda', CNRB: 'Canara Bank', IDIB: 'Indian Bank', IOBA: 'Indian Overseas Bank' };
  T.bankForm = (holder = '') => `
    <div class="bk-form">
      <p class="bk-note"><b>Note:</b> The bank account holder name must match the name as per PAN. In case of a mismatch, the loan cannot be disbursed to this account.</p>
      <p class="bk-l">Select one option to fetch your bank details</p>
      <div class="bk-opts">
        <button class="bk-opt on" data-bk="manual"><span class="bk-dot"></span>Enter manually</button>
        <button class="bk-opt" data-bk="upi"><span class="bk-dot"></span>Fetch the details using UPI ID</button>
      </div>
      <div class="bk-manual">
        <div class="bk-grid">
          <div><label class="field-lbl">Account number<i class="req">*</i></label><input class="input" id="bk-acc" type="password" inputmode="numeric" maxlength="18" autocomplete="off"><p class="field-err" data-bk-err="acc"></p></div>
          <div><label class="field-lbl">Confirm Account Number<i class="req">*</i></label><input class="input" id="bk-acc2" inputmode="numeric" maxlength="18" autocomplete="off"><p class="field-err" data-bk-err="acc2"></p></div>
          <div><label class="field-lbl">IFSC code<i class="req">*</i></label><input class="input" id="bk-ifsc" maxlength="11" placeholder="e.g. HDFC0001234" autocomplete="off"><p class="field-err" data-bk-err="ifsc"></p></div>
          <div><label class="field-lbl">Bank name</label><input class="input readonly" id="bk-bank" readonly tabindex="-1" placeholder="Filled from IFSC"></div>
          <div><label class="field-lbl">Bank branch</label><input class="input readonly" id="bk-branch" readonly tabindex="-1" placeholder="Filled from IFSC"></div>
          <div><label class="field-lbl">Account type<i class="req">*</i></label><select class="input an-select" id="bk-type"><option value="">Select</option><option>Savings</option><option>Current</option></select><p class="field-err" data-bk-err="type"></p></div>
          <div><label class="field-lbl">Account holder name<i class="req">*</i></label><input class="input" id="bk-holder" value="${holder}" maxlength="60" autocomplete="off"><p class="field-err" data-bk-err="holder"></p></div>
        </div>
      </div>
      <div class="bk-upi" hidden>
        ${T.upiWays()}
      </div>
      <button class="btn btn-primary bold kyc-btn" data-cta="verify-bank">Verify Bank Account</button>
    </div>`;

  /* DISC-595: the UPI option of the Bank Details step (every product / journey – one shared form) gives three ways to share the UPI ID:
     Enter UPI ID, Scan QR, or Select a UPI app (which redirects to that app to approve the request). */
  // Brand marks drawn in the prototype's own colours – stand-ins until the official logo files are shared (then they go in assets/img/upi/).
  const UPI_LOGOS = {
    'Google Pay': `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-width="7" stroke-linecap="round">
        <path d="M9.06 22.69A15 15 0 0 1 22.69 9.06" stroke="#4285F4"/><path d="M25.31 9.06A15 15 0 0 1 38.94 22.69" stroke="#EA4335"/>
        <path d="M38.94 25.31A15 15 0 0 1 25.31 38.94" stroke="#FBBC04"/><path d="M22.69 38.94A15 15 0 0 1 9.06 25.31" stroke="#34A853"/></g></svg>`,
    PhonePe: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#5F259F"/>
        <text x="24" y="31" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="#fff">Pe</text></svg>`,
    Paytm: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#fff" stroke="#e4e6eb"/>
        <text x="24" y="28" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700">
        <tspan fill="#002970">Pay</tspan><tspan fill="#00BAF2">tm</tspan></text></svg>`,
    BHIM: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#fff" stroke="#e4e6eb"/>
        <text x="24" y="27" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" fill="#F37021">B</text>
        <rect x="14" y="31" width="20" height="3.4" rx="1.7" fill="#1A8A3B"/></svg>`,
    'Amazon Pay': `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#fff" stroke="#e4e6eb"/>
        <text x="24" y="26" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" fill="#232F3E">pay</text>
        <path d="M12 32c7 4.6 17 4.6 24 0" fill="none" stroke="#FF9900" stroke-width="3" stroke-linecap="round"/>
        <path d="M36 32l-1.6-2.6M36 32l-3 .6" fill="none" stroke="#FF9900" stroke-width="3" stroke-linecap="round"/></svg>`,
    'Other UPI app': `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#F3F4F6" stroke="#e4e6eb"/>
        <path d="M24 15v18M15 24h18" fill="none" stroke="#5A6472" stroke-width="3.4" stroke-linecap="round"/></svg>`,
  };
  const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'Amazon Pay', 'Other UPI app'];
  // Prototype QR: a fixed pattern with the three finder squares – it stands in for the real UPI QR and is not scannable.
  const upiQr = () => {
    const N = 25, cells = [];
    const fin = (ox, oy) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { const e = x === 0 || x === 6 || y === 0 || y === 6, c = x > 1 && x < 5 && y > 1 && y < 5; if (e || c) cells.push([ox + x, oy + y]); } };
    fin(0, 0); fin(N - 7, 0); fin(0, N - 7);
    const inFin = (x, y) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
    let s = 7;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { s = (s * 1103515245 + 12345) & 0x7fffffff; if (!inFin(x, y) && (s >> 16) % 100 < 45) cells.push([x, y]); }
    return `<svg viewBox="0 0 ${N} ${N}" role="img" aria-label="Sample UPI QR code">
      <rect width="${N}" height="${N}" fill="#fff"/>${cells.map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1" fill="#111"/>`).join('')}</svg>`;
  };
  T.upiWays = () => `
    <p class="bk-l bk-upi-l">How would you like to share your UPI ID?</p>
    <div class="bk-opts bk-ways">
      <button class="bk-opt on" data-upi-way="enter"><span class="bk-dot"></span>Enter UPI ID</button>
      <button class="bk-opt" data-upi-way="qr"><span class="bk-dot"></span>Scan QR</button>
      <button class="bk-opt" data-upi-way="app"><span class="bk-dot"></span>Select UPI app</button>
    </div>
    <div class="bk-way" data-way="enter">
      <div class="bk-grid">
        <div><label class="field-lbl">UPI ID<i class="req">*</i></label><input class="input" id="bk-upi" placeholder="e.g. name@okhdfcbank" autocomplete="off"><p class="field-err" data-bk-err="upi"></p></div>
      </div>
    </div>
    <div class="bk-way" data-way="qr" hidden>
      <div class="bk-qr">${upiQr()}<span class="bk-qr-tag">Sample QR · prototype</span></div>
      <p class="bk-upi-note">Scan this QR with any UPI app and approve the request, then tap <b>Verify Bank Account</b>.</p>
    </div>
    <div class="bk-way" data-way="app" hidden>
      <div class="bk-apps">${UPI_APPS.map((n) => `<button type="button" class="bk-app" data-upi-app="${n}"><i>${UPI_LOGOS[n]}</i><span>${n}</span></button>`).join('')}</div>
      <p class="bk-upi-note">You will be taken to the app you choose. Approve the request there to share your bank details.</p>
    </div>`;

  /* 17 Customer details: Personal Details, Other Details, KYC Address.
     Name, DOB, Gender and the KYC address come from PAN / Aadhaar (shown as text); the rest is entered here. */
  const CD_OPTIONS = {
    salutation: ['Mr', 'Mrs', 'Ms'],
    marital: ['Single', 'Married'],
    purpose: ['Home Renovation', 'Vacation', 'Medical Emergency', 'Education', 'Buying of Vehicle', 'Land Purchases', 'Emergency fund requirement'],
    qualification: ['Below High School', 'High School', 'Graduate', 'Post Graduate', 'Professional', 'Others'],
    occupation: ['Salaried', 'Self Employed', 'Student', 'Retired', 'Home maker', 'Other'],        // Other → “Please specify occupation”
    business: ['Retail & Manufacturing', 'Medical & Health', 'Agriculture', 'Real Estate / Construction', 'Banking / Finance', 'Information Technology',
      'Hotel Industry', 'Others (E-commerce, Education, Export-Import, Services etc.)', 'Investment Income', 'Rental Income', 'Pension'],
    income: ['Up to Rs. 5 Lakhs', 'Rs. 5 Lakhs to Rs. 10 Lakhs', 'Rs. 10 Lakhs to Rs. 25 Lakhs', 'Above Rs. 25 Lakhs'],
    source: ['Salary', 'Business Income', 'Rental Income', 'Investments', 'Agriculture', 'Others'],
    independent: ['Yes', 'No'],
  };
  const CD_FIELDS = {       // key → [label, type]  (type: select | text | show)
    personal: [['salutation', 'Salutation', 'select'], ['name', 'Name', 'show'], ['dob', 'Date of Birth', 'show'], ['gender', 'Gender', 'show'],
      ['mother', 'Mother’s Name', 'text'], ['father', 'Father’s Name', 'text'], ['marital', 'Marital Status', 'select']],
    other: [['purpose', 'Loan Purpose', 'select'], ['qualification', 'Qualification', 'select'], ['occupation', 'Occupation', 'select'], ['occupationOther', 'Please specify occupation', 'text'], ['business', 'Nature of Business', 'select'],
      ['income', 'Annual Income', 'select'], ['source', 'Source of Income', 'select'], ['independent', 'Is the applicant financially independent?', 'select']],
    address: [['addr1', 'Address Line 1', 'show'], ['addr2', 'Address Line 2', 'show'], ['addr3', 'Address Line 3', 'show'], ['landmark', 'Landmark', 'show'],
      ['pincode', 'Pincode', 'show'], ['city', 'City', 'show']],
  };
  const cdField = (p, [key, label, type]) => {
    const v = p[key] || '';
    if (type === 'show') return `<div class="cd-f"><span class="cd-l">${label}</span><p class="cd-v">${v}</p></div>`;
    const input = type === 'select'
      ? `<select class="input cd-in an-select" data-k="${key}"><option value="">Select</option>${CD_OPTIONS[key].map((o) => `<option value="${o.replace(/&/g, '&amp;')}" ${o === v ? 'selected' : ''}>${o.replace(/&/g, '&amp;')}</option>`).join('')}</select>`
      : `<input class="input cd-in" data-k="${key}" value="${v}" maxlength="60" autocomplete="off">`;
    const hide = key === 'occupationOther' && p.occupation !== 'Other' ? ' hidden' : '';
    return `<div class="cd-f"${key === 'occupationOther' ? ' data-other-of="occupation"' : ''}${hide}><label class="cd-l">${label}<i>*</i></label>${input}<p class="field-err" data-err="${key}"></p></div>`;
  };
  const cdSection = (id, title, body) => `
    <section class="cd-sec open" data-sec="${id}">
      <button class="cd-h" data-toggle="${id}"><span class="kn done">${ICON.check}</span><span class="kt">${title}</span><span class="cd-chev">${ICON.chev}</span></button>
      <div class="cd-body">${body}</div>
    </section>`;
  T.custDetails = (p = KYC_PROFILE) => `
    <div class="sticky-top">${header('app')}${stepper(2)}</div>
    <main class="wrap kyc-page cd-page">
      <a class="back" data-cta="back">${ICON.back}Back</a>
      <div class="loan-strip">Your loan amount is ${rs(APP.loan)} <a class="link-yellow sm" data-cta="view-details">View details</a></div>
      ${cdSection('personal', 'Personal Details', `<div class="cd-grid">${CD_FIELDS.personal.map((f) => cdField(p, f)).join('')}</div>`)}
      ${cdSection('other', 'Other Details', `<div class="cd-grid">${CD_FIELDS.other.map((f) => cdField(p, f)).join('')}</div>
        <label class="chk cd-chk"><input type="checkbox" data-k="pep" ${p.pep ? 'checked' : ''}><span>I am not a politically exposed person ${i()}</span></label>
        <label class="chk cd-chk"><input type="checkbox" data-k="tax" ${p.tax ? 'checked' : ''}><span>I am a tax resident of India only</span></label>
        <p class="field-err" data-err="decl"></p>`)}
      ${cdSection('address', 'KYC Address', `<div class="cd-grid">${CD_FIELDS.address.map((f) => cdField(p, f)).join('')}</div>`)}
      <div class="cd-cta"><button class="btn btn-primary bold" data-cta="confirm-continue">Confirm and Continue</button></div>
    </main>`;

  /* 18 Pledging of Mutual Fund (stepper step 3). o = {status:'pending'|'pledged'} */
  T.pledge = (o = {}) => `
    <div class="sticky-top">${header('app')}${stepper(3)}</div>
    <main class="wrap pl-page">
      <a class="back" data-cta="back">${ICON.back}Back</a>
      <h3 class="pl-t">Please review and confirm the following details</h3>
      <div class="pl-sum"><div><span>Loan Amount</span><b>${rs(APP.loan)}</b></div><div><span>Total Pledge Value</span><b>${rs(APP.pledge)}</b></div></div>
      <div class="pl-card">
        <div class="pl-row">
          <span class="pl-logo">${img('mfcentral-logo.png')}</span>
          <div><p class="pl-n">MF Central</p><p class="pl-v">Value of Securities <b>${rs(APP.pledge)}</b></p></div>
          <span class="pl-badge ${o.status === 'pledged' ? 'ok' : ''}">${o.status === 'pledged' ? 'Pledged' : 'Pending'}</span>
        </div>
        <div class="pl-btns">
          <button class="pl-view" data-cta="view-securities">View Securities</button>
          ${o.status === 'pledged' ? '<button class="pl-go done" disabled>Pledged</button>' : '<button class="pl-go" data-cta="pledge-securities">Pledge Securities</button>'}
        </div>
      </div>
      <p class="pl-otp-note">An OTP will be sent to ${CUSTOMER.mobileMasked2}</p>
    </main>`;
  /* 18.1 Pledge OTP popup (MF Central OTP; demo OTP 000000) */
  T.pledgeOtpModal = () => `
    <div class="modal m-otp m-plotp">${closeBtn}
      <h3>Enter OTP to pledge your Mutual Fund</h3>
      <p class="sent">OTP has been sent by MF Central to <b>${CUSTOMER.mobileMasked2}</b></p>
      <div class="otp">${'<input maxlength="1" inputmode="numeric" autocomplete="off">'.repeat(6)}</div>
      <p class="resend">Didn’t receive OTP? <b>00:30</b></p>
      <p class="otp-hint">Please use OTP <b>${OTP_RULES.demoOtp}</b> to proceed</p>
      <p class="field-err" id="demo-otp-err"></p>
      <button class="btn btn-disabled btn-block" data-cta="submit-pledge-otp">Submit OTP</button>
    </div>`;
  /* 18.2 Successfully pledged popup */
  T.pledgedModal = () => `
    <div class="modal m-pledged">
      <span class="pl-tick"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#12A150"/><path d="M6.8 12.4l3.4 3.4 7-7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      <h3>Successfully pledged!</h3>
      <p>You will be redirected in <span id="pl-count">3</span> seconds.</p>
    </div>`;

  /* 19 Agreement & E-Mandate (stepper step 4). em = '' | 'failed' | 'done' */
  T.agreement = (signed = false, em = '') => `
    <div class="sticky-top">${header('app')}${stepper(4)}</div>
    <main class="wrap kyc-page ag-page">
      ${signed ? kycRow(1, 'Loan Agreement', 'done') : kycRow(1, 'Loan Agreement', 'openPending', '<button class="btn btn-primary bold kyc-btn" data-cta="sign-agreement">Sign Agreement</button>')}
      ${!signed ? kycRow(2, 'E-Mandate', 'pending')
        : em === 'done' ? kycRow(2, 'E-Mandate', 'done')
        : kycRow(2, 'E-Mandate', 'openPending', `<button class="btn btn-primary bold kyc-btn" data-cta="setup-emandate">Set up E-Mandate</button>${em === 'failed' ? '<p class="field-err kyc-fail">E-Mandate was not authenticated. Please try again.</p>' : ''}`)}
    </main>`;

  /* 20 Sanction letter (e-Sanction Letter + KFS) and 21 loan agreement e-sign (Digio look-alike, prototype only).
     Full text from the shared UAT PDFs (assets/docs/*.txt), filled with this application's details. */
  const inWords = (n) => {
    const a = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE', 'THIRTEEN', 'FOURTEEN', 'FIFTEEN', 'SIXTEEN', 'SEVENTEEN', 'EIGHTEEN', 'NINETEEN'];
    const b = ['', '', 'TWENTY', 'THIRTY', 'FORTY', 'FIFTY', 'SIXTY', 'SEVENTY', 'EIGHTY', 'NINETY'];
    const two = (x) => (x < 20 ? a[x] : `${b[Math.floor(x / 10)]}${x % 10 ? ' ' + a[x % 10] : ''}`);
    const out = []; let r = Math.round(n);
    [[10000000, 'CRORE'], [100000, 'LAKH'], [1000, 'THOUSAND'], [100, 'HUNDRED']].forEach(([v, w]) => { const q = Math.floor(r / v); if (q) { out.push(`${two(q)} ${w}`); r %= v; } });
    if (r) out.push(two(r));
    return out.join(' ') || 'ZERO';
  };
  T.sanction = () => `
    <main class="sl-bg"><div class="sl-doc">
      <div class="sl-logo">${img('shriram-logo.png')}</div>
      <div class="doc-text" data-doc="sanction-letter">Loading the sanction letter…</div>
    </div></main>
    <div class="sl-bar">
      <label class="sl-chk"><input type="checkbox" id="sl-accept"><span>I accept the terms of the Sanction letter and Key Fact Statement (KFS), including all applicable charges, interest rates, and repayment schedules. I confirm that I understand these conditions and agree to proceed with the loan agreement.</span></label>
      <button class="sl-submit" data-cta="sanction-submit" disabled>Submit</button>
    </div>`;
  T.esign = () => `
    <header class="dg-hdr"><span class="dg-logo"><b>d</b>igio</span><span class="dg-mock">Mock e-Sign page (prototype)</span></header>
    <main class="dg-bg"><div class="sl-doc dg-doc">
      <div class="sl-logo">${img('shriram-logo.png')}</div>
      <div class="doc-text" data-doc="loan-agreement">Loading the loan agreement…</div>
    </div></main>
    <div class="dg-bar">
      <label class="dg-chk"><input type="checkbox" id="dg-accept" checked><span>1. By continuing, I agree to do eKyc using Aadhaar to eSign with one of ESPs (CVL or Emudra or Protean) Digio is registered as ASP<br>2. I confirm that +91${CUSTOMER.mobile} belongs to me and verified with <b>SHRIRAM CREDIT COMPANY LIMITED</b></span></label>
      <button class="dg-sign" data-cta="sign-now">Sign Now</button>
      <p class="dg-sec">Secured by <b>digio</b></p>
    </div>`;
  /* 21.1 Digio Verify OTP popup (Aadhaar / VID + OTP; demo OTP 000000) */
  T.esignOtpModal = () => `
    <div class="overlay dg-ov"><div class="modal dg-otp">
      <h3>Verify OTP</h3>
      <input class="dg-in" id="dg-aadhaar" placeholder="Enter Aadhaar or VID" inputmode="numeric" maxlength="16" autocomplete="off">
      <p class="field-err" id="dg-aadhaar-err"></p>
      <div class="otp dg-boxes">${'<input maxlength="1" inputmode="numeric" autocomplete="off">'.repeat(6)}</div>
      <p class="otp-hint dg-hint">Please use OTP <b>${OTP_RULES.demoOtp}</b> to proceed</p>
      <p class="field-err" id="dg-otp-err"></p>
      <button class="dg-submit" data-cta="esign-submit-otp">Submit OTP</button>
    </div></div>`;
  /* 21.2 Digio exit page and 21.3 LOS "Agreement Signed successfully" */
  T.esignDone = () => `
    <span class="dg-mock dg-mock-fixed">Mock e-Sign page (prototype)</span>
    <main class="dg-exit">
      <svg viewBox="0 0 120 120" class="dg-exit-ico"><circle cx="60" cy="60" r="44" fill="#2E8B2E"/><rect x="41" y="38" width="38" height="46" rx="6" fill="#F4F7F4"/><path d="M48 58l8 8 16-17" stroke="#2E8B2E" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 72h20M52 77h16" stroke="#9AA59A" stroke-width="2.4" stroke-linecap="round"/><circle cx="18" cy="40" r="3" fill="#E4556B"/><circle cx="104" cy="44" r="3" fill="#4AA3E8"/><circle cx="96" cy="100" r="2.5" fill="#F2B233"/><circle cx="26" cy="92" r="2.5" fill="#8C6BE8"/></svg>
      <p class="dg-exit-t">Signed Successfully</p>
      <p class="dg-exit-s">Do not close the window. You will be redirected.</p>
    </main>`;
  T.agreementSigned = () => `
    <main class="ag-done">
      <svg viewBox="0 0 90 100" class="ag-done-ico"><circle cx="47" cy="10" r="6" fill="#7B5CF0"/><path d="M47 16v22" stroke="#999" stroke-width="1"/><circle cx="45" cy="42" r="5" fill="#222"/><path d="M45 47v22M45 55l-11 7M45 55l10-15M45 69l-8 20M45 69l8 20" stroke="#222" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="18" r="2" fill="#C9C1F5"/><circle cx="70" cy="22" r="2.5" fill="#C9C1F5"/><circle cx="28" cy="34" r="1.5" fill="#7B5CF0"/><circle cx="64" cy="38" r="1.5" fill="#7B5CF0"/></svg>
      <h4>Agreement Signed successfully.</h4>
      <p>Redirecting you back to the process in <span id="ag-count">3</span> seconds</p>
    </main>`;

  /* 22 E-Mandate (Digio look-alike, prototype): overview + bank verified on 16.7 + verification mode + consent */
  const fmtDate = (d) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const titleCase = (t) => t.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  T.emandate = (bank = BANK_DEMO) => {
    const first = new Date(); const last = new Date(); last.setFullYear(last.getFullYear() + 1);
    const mode = (id, label, ico, on) => `<label class="em-mode ${on ? 'on' : ''}"><input type="radio" name="em-mode" value="${id}" ${on ? 'checked' : ''}><span class="em-ico">${ico}</span>${label}</label>`;
    return `
    <main class="em-bg"><div class="em-card">
      <header class="em-hdr"><span class="dg-logo"><b>d</b>igio</span><span class="dg-mock">Mock e-Mandate page (prototype)</span><span class="em-sec">Secured by <b>digio</b></span></header>
      <div class="em-body">
        <aside class="em-ov">
          <p class="em-ovt">Mandate Overview</p>
          <span>Maximum amount</span><b class="em-max">₹${(10000000).toLocaleString('en-US', { minimumFractionDigits: 2 })}</b>
          <span>Frequency</span><p>Monthly</p>
          <span>Purpose</span><p>Loan instalment payment</p>
          <div class="em-val"><b>Validity</b>
            <div><span>First collection date</span><p>${fmtDate(first)}</p></div>
            <div><span>Last collection date</span><p>${fmtDate(last)}</p></div>
          </div>
        </aside>
        <section class="em-main">
          <div class="em-bank">
            <div class="em-bn">${bank.logo ? img(bank.logo) : `<span class="kb-gen">${ICON.bank}</span>`}<b>${bank.name.toUpperCase()} LTD</b></div>
            <span>Account Number</span><p class="em-acc"><b id="em-acc" data-full="${bank.account}">XXXX XXXX ${bank.account.slice(-4)}</b><a class="em-eye" data-cta="em-eye" title="Show / hide">👁</a></p>
            <span>Customer Name (As per bank account)</span><p><b>${titleCase(bank.holder)}</b></p>
            <div class="em-2"><div><span>IFSC code</span><p><b>${bank.ifsc}</b></p></div><div style="text-align:right"><span>A/C Type</span><p><b>${bank.type || 'Savings'}</b></p></div></div>
          </div>
          <div class="em-modes">
            <h4>Select Verification Mode</h4>
            <p>The following options are available to you on the given account:</p>
            ${mode('debit', 'Debit Card', '💳', true)}${mode('netbanking', 'Net Banking', '🏦', false)}${mode('aadhaar', 'Aadhaar', '🆔', false)}
          </div>
        </section>
      </div>
      <label class="em-chk"><input type="checkbox" id="em-accept"><span>I hereby authorize <em>SHRIRAM CREDIT COMPANY LIMITED</em> to <em>debit</em> my Bank account, as per the mentioned mandate and bank account details. I understand that the bank where I have authorised the debit may levy mandate processing charges as mentioned in the bank's latest schedule of charges.</span></label>
      <div class="em-foot"><button class="em-submit" data-cta="em-submit" disabled>Submit</button></div>
    </div></main>`;
  };
  /* 22.1 NPCI simulation (Digio sandbox look-alike) */
  T.npci = (txn = 'MMI000000000000000000000000') => `
    <main class="np">
      <h2>NPCI Simulation</h2><p>(This is a simulation of request to NPCI)</p>
      <p class="np-id">Transaction ID <span id="np-txn">${txn}</span></p>
      <div class="np-btns"><button class="np-acc" data-cta="npci-accept">Accept</button><button class="np-rej" data-cta="npci-reject">Reject</button></div>
    </main>`;
  /* 22.2 Digio exit – mandate authenticated */
  T.emandateDone = () => `
    <span class="dg-mock dg-mock-fixed">Mock e-Mandate page (prototype)</span>
    <main class="dg-exit">
      <svg viewBox="0 0 100 100" class="em-ok"><circle cx="50" cy="50" r="44" fill="#2ECC71"/><path d="M30 51l13 13 27-28" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <p class="dg-exit-t">Mandate authenticated successfully.</p>
      <p class="dg-exit-s">Please share your feedback</p><p class="dg-exit-s">You may close the window.</p>
    </main>`;

  /* 23 Loan application submitted (LOS) */
  T.submitted = () => {
    const amt = APP.amount;
    const row = (l, v, sub = '') => `<div class="sb-row"><div><span>${l}</span>${sub ? `<small>${sub}</small>` : ''}</div><b>${v}</b></div>`;
    return `
    ${header('app')}
    <main class="wrap sb-page">
      <h2 class="sb-t"><span class="sb-tick"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#12A150"/><path d="M6.8 12.4l3.4 3.4 7-7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>Your loan application has been submitted</h2>
      <div class="sb-card">
        ${row('Loan Amount', rs(APP.loan))}
        ${row('Mutual Fund Value Pledged', rs(APP.pledge))}
        ${row('Interest Rate', '10.5% p.a.')}
        ${row('Tenure', '12 Months', '(No foreclosure charges)')}
        ${row('Processing Fee (inclusive of taxes)', rs(inr(Math.round(Math.round(amt * 0.005) * 1.18))), 'Will be deducted at the time of first withdrawal')}
        ${row('Repayment Type', 'Interest Only')}
        ${row('Disbursement Type', 'Multiple')}
      </div>
      <div class="sb-cta"><button class="btn btn-primary bold" data-cta="view-loan">View loan details</button></div>
    </main>`;
  };

  /* 24 Your loans – the loan just submitted (withdrawal allowed once the loan is active) */
  T.loanSubmitted = () => {
    const stat2 = (label, v) => `<div class="yl-stat"><span>${label}</span><b>${v}</b></div>`;
    // DISC-592 (prototype only, not in the PRD): shortcut to the LMS login, to follow the submitted LAN there (Loans → Submitted, Approvals).
    // Shown on dev only – the LMS is not on production.
    const GO_LMS = () => (/\/SCCL-PRD\/lamf-journey\//.test(location.pathname) ? '' : `<a class="yl-lms proto-only" href="${LMS_LOGIN}">Go to LMS →</a>`);
    return `
    ${header('app')}
    <main class="yl">
      <div class="yl-h1"><h1>Your loans</h1>${GO_LMS()}</div>
      <h2>Loan Against Mutual Fund <span class="yl-badge sub"><i></i>Submitted</span></h2>
      <div class="yl-top">
        <div class="yl-bal">
          <p>Available Withdrawal Balance</p>
          <b>${rs(APP.loan)}</b>
          <p class="yl-note">You can withdraw once your loan is active.</p>
          <div class="yl-btns yl-off"><button class="btn yl-repay" disabled>Repay</button><button class="btn btn-primary yl-withdraw" disabled>Withdraw</button></div>
        </div>
        <div class="yl-stats">
          ${stat2('Sanctioned Amount', rs(APP.loan))}${stat2('Value of Pledged Funds', rs(APP.pledge))}
          ${stat2('Total Withdrawn', rs('0'))}${stat2('Principal Outstanding', '-')}
          ${stat2('Interest Due', rs('0'))}${stat2('Repaid Amount', '-')}
        </div>
      </div>
      <nav class="yl-tabs">${['Statements', 'Transaction Details', 'Pledged Mutual Funds Details', 'Loan Details', 'Repayment Schedule']
        .map((t, k) => `<a class="${k === 0 ? 'on' : ''}">${t}</a>`).join('')}</nav>
      <div class="yl-empty"><svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="1.4" stroke-linejoin="round"><path d="M6 2.8h8.5L19 7.3v13.9H6z"/><path d="M14.5 2.8v4.5H19M9 11h7M9 14h7M9 17h7"/></svg><p>All statements will appear here.</p></div>
    </main>`;
  };

  /* ==========================================================
     FLOW – which CTA on which screen opens which screen.
     One line per rule:  'screen name': { 'cta name': 'target screen name' }
     CTA names are the data-cta="..." values in the templates above.
     ========================================================== */
  const FLOW = {
    '01) LAMF Landing Page': {
      // Both landing CTAs start the LAMF journey at the mobile number step
      'check-eligibility': '02) Enter MF linked Mobile Number',
      'start-application': '02) Enter MF linked Mobile Number',
      // Login (header) and “Login / Resume your application” – an existing customer signs in with the mobile number OTP (DISC-305)
      'login': '02) Enter MF linked Mobile Number',
    },
  };

  const currentScreen = () => (SPA()
    ? decodeURIComponent(location.hash.replace(/^#/, ''))
    : decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/, ''));
  const go = (screen) => {
    if (SPA()) { location.hash = encodeURIComponent(screen); return; }   // router re-renders
    location.href = href(screen);
  };

  /* ==========================================================
     BEHAVIOUR – per screen field logic and validations.
     ========================================================== */
  /* Small storage helper – keeps the entered mobile number and the OTP
     attempt/block state so they survive navigation and page refresh. */
  const K = { mobile: 'lamf.mobile', otp: 'lamf.otp', returning: 'lamf.returning', custType: 'lamf.custType' };   // custType: new / new-verified / existing (DISC-550)
  const store = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  /* Mask as shown in the journey: +91 + first 2 digits + XXXX + last 4 */
  const maskMobile = (m) => (m && m.length === 10 ? `+91${m.slice(0, 2)}XXXX${m.slice(6)}` : CUSTOMER.mobileMasked);

  /* OTP rules (DISC-013) */
  const OTP_RULES = {
    length: 6,
    resendSeconds: 30,        // timer runs 0:30 → 0:01, then Resend OTP is enabled
    validitySeconds: 30,      // an OTP is valid for 30 seconds after it is sent (P-04)
    maxResend: 3,             // 3 back-to-back resends
    resendBlockMin: 15,       // then blocked for 15 minutes
    maxWrong: 3,              // 3 wrong OTP attempts
    wrongBlockMin: 60,        // then blocked for 60 minutes
    demoOtp: '000000',        // prototype only – the live journey uses the real OTP; here only 000000 is accepted (DISC-156)
  };
  // Current live LOS messages (PRD Sl. No 3, DISC-106)
  const OTP_ERR = {
    wrong: 'Invalid OTP',
    expired: 'Invalid request id',   // OTP submitted after 30 seconds (current live wording, CR-09)
    wrongBlocked: (m) => `Maximum OTP retry limit reached. Please retry again after ${m} minute(s).`,
    resendBlocked: (m) => `Error: Maximum OTP resend limit reached. Please retry again after ${m} minute(s).`,
  };

  const MOBILE_ERR = {
    empty: 'Please enter your MF linked mobile number.',
    chars: 'Only numbers are allowed. Letters, spaces and special characters cannot be entered.',
    start: 'Mobile number cannot start with 0, 1, 2, 3, 4 or 5. Please enter a valid mobile number.',
    length: 'Mobile number must be 10 digits.',
    consent: 'Please accept the T&C and Privacy Policy to continue.',
  };

  const BEHAVIOUR = {
    /* ---- 02 Enter MF linked Mobile Number ---- */
    '02) Enter MF linked Mobile Number': () => {
      const modal = document.querySelector('.m-mobile');
      const input = document.getElementById('mobile');
      const err = document.getElementById('mobile-err');
      const consent = document.getElementById('consent');
      const cta = modal.querySelector('[data-cta="continue"]');

      const showErr = (msg) => { err.textContent = msg || ''; input.classList.toggle('has-err', !!msg); };

      // Close icon: back to the previous page (the landing page)
      modal.querySelector('.close').onclick = () => go('01) LAMF Landing Page');

      // Numeric only, 10 digits, cannot start with 0-5
      input.addEventListener('keydown', (e) => {
        if (e.key.length > 1 || e.ctrlKey || e.metaKey) return;      // arrows, backspace, shortcuts
        if (!/[0-9]/.test(e.key)) { e.preventDefault(); showErr(MOBILE_ERR.chars); return; }
        if (input.selectionStart === 0 && /[0-5]/.test(e.key)) { e.preventDefault(); showErr(MOBILE_ERR.start); }
      });
      input.addEventListener('input', () => {
        const before = input.value;
        const digits = before.replace(/\D/g, '').slice(0, 10);       // keep digits only (also covers paste)
        const v = digits.replace(/^[0-5]+/, '');                     // an invalid first digit is not accepted
        input.value = v;
        if (v !== digits) showErr(MOBILE_ERR.start);
        else if (digits !== before) showErr(MOBILE_ERR.chars);       // something non-numeric was removed
        else if (/^[6-9]\d{9}$/.test(v)) showErr('');                // valid: clear the message
      });
      input.addEventListener('blur', () => {
        if (input.value && input.value.length < 10) showErr(MOBILE_ERR.length);
      });

      // Checkbox enables the Continue CTA
      const sync = () => {
        cta.classList.toggle('btn-primary', consent.checked);
        cta.classList.toggle('bold', consent.checked);
        cta.classList.toggle('btn-disabled', !consent.checked);
        cta.setAttribute('aria-disabled', String(!consent.checked));
      };
      consent.addEventListener('change', () => { sync(); if (consent.checked) showErr(err.textContent === MOBILE_ERR.consent ? '' : err.textContent); });
      sync();

      // T&C / Privacy Policy open the Shriram Credit pages in a new tab (DISC-090)

      // Coming back from the OTP screen via Edit: prefill what the user entered
      const saved = store.get(K.mobile);
      if (saved) input.value = saved;

      // Continue: check every rule before moving on
      cta.addEventListener('click', () => {
        const v = input.value;
        if (!consent.checked) return;   // grey CTA cannot be clicked, so no validation is shown (DISC-089)
        if (!v) return showErr(MOBILE_ERR.empty);
        if (!/^[6-9]/.test(v)) return showErr(MOBILE_ERR.start);
        if (v.length !== 10) return showErr(MOBILE_ERR.length);
        showErr('');
        store.set(K.mobile, v);                                   // carried to the OTP screen
        customerMock();
      });

      // Prototype only (DISC-129, DISC-550, DISC-553): stands in for the LOS check of who this mobile number is. Not part of the PRD.
      //   New customer (one CTA) + radio: First time OTP verification (Experian consent shown on Enter OTP)
      //                                    / OTP already verified (dropped off and came back – no consent)
      //   Existing customer (completed the journey earlier) → Work in progress until the owner maps it
      // The choice is kept as lamf.custType (new / new-verified / existing).
      const customerMock = () => {
        // DISC-572: redesigned as a scenario picker – three selectable cards (grouped New / Existing customer) and one Continue CTA
        const card = (v, title, desc, tag = '') => `<label class="sc-card"><input type="radio" name="pm-sc" value="${v}"><i class="sc-dot"></i>
            <span class="sc-txt"><b>${title}${tag ? ` <em>${tag}</em>` : ''}</b><small>${desc}</small></span></label>`;
        document.body.insertAdjacentHTML('beforeend', `<div class="overlay pan-mock-ov"><div class="modal pan-mock sc-mock">
          <button class="close" data-x title="Close">${ICON.close}</button>
          <span class="sim-tag">Prototype only · test scenario</span>
          <h3>Who is applying?</h3>
          <p>Pick a scenario to see the journey that customer gets.</p>
          <div class="sc-list" role="radiogroup" aria-label="Test scenario">
            <div class="sc-grp">New customer</div>
            ${card('new', 'First time OTP verification', 'Mobile number not verified before – Experian consent shown on the OTP screen')}
            ${card('new-verified', 'OTP already verified', 'Mobile number verified earlier – no Experian consent on the OTP screen')}
            <div class="sc-grp">Existing customer</div>
            ${card('existing', 'Has a loan with SCCL', 'Returning borrower journey', 'Work in progress')}
          </div>
          <button class="btn btn-primary bold sc-go" data-go disabled>Continue</button>
        </div></div>`);
        const ov = document.querySelector('.pan-mock-ov');
        const close = () => ov.remove();
        const go2 = ov.querySelector('[data-go]');
        ov.querySelector('[data-x]').onclick = close;
        ov.querySelectorAll('input[name="pm-sc"]').forEach((r) => { r.onchange = () => { go2.disabled = false; }; });   // pick one scenario first
        go2.onclick = () => {
          const t = ov.querySelector('input[name="pm-sc"]:checked').value;
          store.set(K.custType, t);
          if (t === 'existing') {   // not mapped yet (DISC-553) – the owner will define this journey
            location.href = 'wip.html?p=' + encodeURIComponent('Existing customer') + '&s=' + encodeURIComponent('Mock Customer Check');
            return;
          }
          store.set(K.returning, t === 'new-verified');         // OTP verified before → no Experian consent on Enter OTP
          close();
          go('03) Enter OTP for MF linked Mobile Number Verification');
        };
      };
    },

    /* ---- 03 Enter OTP for MF linked Mobile Number Verification ---- */
    '03) Enter OTP for MF linked Mobile Number Verification': () => {
      const modal = document.querySelector('.m-otp');
      const boxes = [...modal.querySelectorAll('.otp input')];
      const err = document.getElementById('otp-err');
      const consent = document.getElementById('experian-consent');
      // A customer who has already verified the OTP before does not see the Experian consent checkbox (DISC-129)
      if (store.get(K.returning)) { consent.checked = true; consent.closest('label').style.display = 'none'; }
      const cta = modal.querySelector('[data-cta="submit-otp"]');
      const resendSlot = document.getElementById('resend');

      const mobile = store.get(K.mobile) || CUSTOMER.mobile;
      document.getElementById('otp-mobile').textContent = maskMobile(mobile);

      // Blocks are kept against the mobile number (they survive closing the pop up).
      // The wrong-attempt and resend counts are back to back in this pop up only: closing it starts again at 1 (DISC-100).
      const key = `${K.otp}.${mobile}`;
      let st = store.get(key, {});
      st = { wrongUntil: st.wrongUntil || 0, resendUntil: st.resendUntil || 0 };
      const save = () => store.set(key, st);
      let wrong = 0, resends = 0;
      const minsLeft = (until) => Math.max(1, Math.ceil((until - Date.now()) / 60000));   // N = time left in the block

      const showErr = (msg) => { err.textContent = msg || ''; boxes.forEach((b) => b.classList.toggle('has-err', !!msg)); };
      const otpValue = () => boxes.map((b) => b.value).join('');

      // Submit is enabled only when 6 digits are entered AND the consent is ticked
      const sync = () => {
        const ok = otpValue().length === OTP_RULES.length && consent.checked;
        cta.classList.toggle('btn-primary', ok);
        cta.classList.toggle('bold', ok);
        cta.classList.toggle('btn-disabled', !ok);
        cta.setAttribute('aria-disabled', String(!ok));
      };

      // ---- resend timer ----
      let tick = null;
      const stopTick = () => { if (tick) { clearInterval(tick); tick = null; } };
      let sentAt = Date.now();                     // when the current OTP was sent
      const startTimer = () => {
        stopTick();
        sentAt = Date.now();
        let left = OTP_RULES.resendSeconds;
        const paint = () => {
          if (left > 0) {
            resendSlot.innerHTML = `<span class="mut">0:${String(left).padStart(2, '0')} Resend OTP</span>`;
            left -= 1;
          } else {
            stopTick();
            resendSlot.innerHTML = '<a class="link-yellow" id="resend-cta">Resend OTP</a>';
            document.getElementById('resend-cta').onclick = onResend;
          }
        };
        paint();
        tick = setInterval(paint, 1000); TIMERS.push(tick);
      };

      // Resend OTP can be clicked 3 times back to back; the next click blocks resending for 15 minutes
      const onResend = () => {
        if (st.resendUntil > Date.now()) return showErr(OTP_ERR.resendBlocked(minsLeft(st.resendUntil)));
        if (resends >= OTP_RULES.maxResend) {
          st.resendUntil = Date.now() + OTP_RULES.resendBlockMin * 60000; save();
          resends = 0;
          return showErr(OTP_ERR.resendBlocked(minsLeft(st.resendUntil)));
        }
        resends += 1;
        boxes.forEach((b) => { b.value = ''; });
        showErr(''); sync();
        startTimer();                                // OTP sent again, timer restarts
      };

      // ---- OTP boxes: numeric only, one digit each, max 6; other characters simply cannot be entered (no message) ----
      boxes.forEach((box, idx) => {
        box.addEventListener('keydown', (e) => {
          if (e.key === 'Backspace' && !box.value && boxes[idx - 1]) { boxes[idx - 1].focus(); return; }
          if (e.key.length > 1 || e.ctrlKey || e.metaKey) return;
          if (!/[0-9]/.test(e.key)) e.preventDefault();
        });
        box.addEventListener('input', () => {
          const digits = box.value.replace(/\D/g, '');
          if (digits.length > 1) {                   // pasted OTP → spread across the boxes
            digits.slice(0, OTP_RULES.length - idx).split('').forEach((d, k) => { if (boxes[idx + k]) boxes[idx + k].value = d; });
            const last = Math.min(idx + digits.length, OTP_RULES.length) - 1;
            boxes[last].focus();
          } else {
            box.value = digits;
            if (digits && boxes[idx + 1]) boxes[idx + 1].focus();
          }
          sync();
        });
      });

      consent.addEventListener('change', sync);

      // Close icon → landing page. Edit → back to the mobile number screen (prefilled).
      modal.querySelector('.close').onclick = () => go('01) LAMF Landing Page');
      modal.querySelector('[data-cta="edit-mobile"]').onclick = () => go('02) Enter MF linked Mobile Number');

      // ---- Submit OTP ----
      cta.addEventListener('click', () => {
        const v = otpValue();
        // grey CTA (fewer than 6 digits or no consent) cannot be clicked, so no validation is shown (DISC-097)
        if (v.length !== OTP_RULES.length || !consent.checked) return;
        // after 3 back to back wrong OTPs the customer is blocked for 60 minutes; shown on the next attempt
        if (st.wrongUntil > Date.now()) return showErr(OTP_ERR.wrongBlocked(minsLeft(st.wrongUntil)));
        if (Date.now() - sentAt > OTP_RULES.validitySeconds * 1000) return showErr(OTP_ERR.expired);   // OTP expired

        if (v !== OTP_RULES.demoOtp) {               // wrong OTP → "Invalid OTP" (1st, 2nd and 3rd attempt)
          wrong += 1;
          if (wrong >= OTP_RULES.maxWrong) {
            st.wrongUntil = Date.now() + OTP_RULES.wrongBlockMin * 60000; save();
            wrong = 0;
          }
          boxes.forEach((b) => { b.value = ''; });
          boxes[0].focus();
          sync();
          return showErr(OTP_ERR.wrong);
        }

        // All conditions met: mobile verified, consent given.
        // The credit score is collected through Digitap, which fetches it from Experian (INT-001);
        // the call goes out here with the mobile number once the consent is ticked;
        // the customer continues to PAN verification without waiting for the score.
        st = { wrongUntil: 0, resendUntil: 0 }; save();
        showErr('');
        go('04) Enter PAN Details');
      });

      // initial state
      startTimer();
      sync();
    },

    '04) Enter PAN Details': () => {
      // Current live behaviour (PRD Sl. No 4, DISC-110). Messages other than “*Required” are prototype wording until the
      // live wording is confirmed (P-17).
      const name = document.getElementById('pan-name'), dob = document.getElementById('pan-dob'), pan = document.getElementById('pan-no');
      const picker = document.getElementById('pan-dob-picker');
      const err = (el, msg) => { document.getElementById(el.id + '-err').textContent = msg || ''; el.classList.toggle('has-err', !!msg); };
      const pad = (n) => String(n).padStart(2, '0');
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      picker.min = '1920-01-01'; picker.max = iso(today);

      // Name as per PAN: alphanumeric (and spaces), up to 150 characters
      name.addEventListener('input', () => { name.value = name.value.toUpperCase().replace(/[^A-Z ]/g, '').slice(0, 150); err(name, ''); });   // alphabets and space only, captured in capitals (CR-14)
      // DOB: numbers only, typed as DD/MM/YYYY (slashes added automatically) or picked from the calendar icon
      dob.addEventListener('input', () => {
        const d = dob.value.replace(/\D/g, '').slice(0, 8);
        dob.value = d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
        err(dob, d.length === 8 && !dobInRange(dob.value) ? '*Invalid date' : '');   // red as soon as a full date outside 01-Jan-1920 – today is typed (DISC-119)
      });
      document.getElementById('pan-dob-cal').onclick = () => { try { picker.showPicker(); } catch (e) { picker.focus(); picker.click(); } };
      picker.addEventListener('change', () => { if (!picker.value) return; const [y, m, d] = picker.value.split('-'); dob.value = `${d}/${m}/${y}`; err(dob, ''); });
      // PAN (DISC-111): each character must fit its position – 1–5 letters with the 4th always P (individual PAN only),
      // 6–9 numbers, 10th a letter. A character that does not fit is not entered and the message for that position is
      // shown straight away – CR-11 wording (DISC-116). Shown as ABCDE 1234 F.
      const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
      const PAN_RULE = (i, c) => i === 3 ? (c === 'P' ? '' : 'The 4th character must be (P) – only individual PAN is allowed.')   // only P (individual PAN) – CR-18
        : i >= 5 && i < 9 ? (/[0-9]/.test(c) ? '' : `${ORD[i]} character must be a number (0–9).`)
        : (/[A-Z]/.test(c) ? '' : `${ORD[i]} character must be a letter (A–Z).`);
      pan.addEventListener('input', () => {
        let kept = '', msg = '';
        for (const c of pan.value.toUpperCase().replace(/\s/g, '')) {
          if (kept.length >= 10) break;
          const why = PAN_RULE(kept.length, c);
          if (why) { msg = why; continue; }
          kept += c;
        }
        pan.value = kept.length > 9 ? `${kept.slice(0, 5)} ${kept.slice(5, 9)} ${kept.slice(9)}` : kept.length > 5 ? `${kept.slice(0, 5)} ${kept.slice(5)}` : kept;
        err(pan, msg);
      });

      const parseDob = (v) => {
        const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v); if (!m) return null;
        const d = new Date(+m[3], +m[2] - 1, +m[1]);
        return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? d : null;
      };
      const dobInRange = (v) => { const x = parseDob(v); return !!x && x >= new Date(1920, 0, 1) && x <= today; };

      document.querySelector('[data-cta="continue"]').addEventListener('click', () => {
        let ok = true;
        [name, dob, pan].forEach((el) => err(el, ''));   // fresh check each time
        const fail = (el, msg) => { err(el, msg); ok = false; };
        if (!name.value.trim()) fail(name, '*Required');
        const d = parseDob(dob.value);
        if (!dob.value) fail(dob, '*Required');
        else if (!d || d < new Date(1920, 0, 1) || d > today) fail(dob, '*Invalid date');   // live wording (CR-12)
        // The 18–70 age limit is not checked here – it is validated on the Curated Offers page (DISC-119)
        const p = pan.value.replace(/\s/g, '');
        if (!p) fail(pan, '*Required');
        else if (!/^[A-Z]{3}P[A-Z][0-9]{4}[A-Z]$/.test(p)) fail(pan, 'Please enter your valid PAN Number.')   // CR-16;
        if (!ok) return;
        store.set(K.mobile + '.pan', { name: name.value.trim(), dob: dob.value, pan: p });
        panMock();
      });

      // Prototype only (DISC-112): stands in for the PAN verification service, so both outcomes can be tried.
      // Not part of the live journey and not in the PRD.
      // Verification outcomes (DISC-114): each failure is shown next to the field it is about.
      // Prototype wording until the live messages are confirmed (P-17).
      const PAN_FAIL = {
        name: [name, 'Please enter your name exactly as on your PAN card.'],   // name match below 60% – positive wording, % never shown (CR-13)
        dob: [dob, 'Please enter your date of birth exactly as on your PAN card.'],   // DOB differs from the fetched PAN details (CR-15)
        pan: [pan, 'Please enter your PAN Number exactly as on your PAN card.'],      // PAN does not exist (CR-17)
      };
      const panMock = () => {
        document.body.insertAdjacentHTML('beforeend', `<div class="overlay pan-mock-ov"><div class="modal pan-mock">
          <button class="close" data-x title="Close">${ICON.close}</button>
          <span class="sim-tag">Prototype only</span>
          <h3>Mock PAN Verification</h3>
          <p>For review only: choose a result to see how it is shown on the PAN Details page.</p>
          <div class="pan-mock-btns">
            <button class="btn btn-primary bold" data-r="ok">Success</button>
            <button class="btn btn-outline" data-r="pan">Failure 1 – Invalid PAN Number</button>
            <button class="btn btn-outline" data-r="dob">Failure 2 – PAN DOB mis-matching</button>
            <button class="btn btn-outline" data-r="name">Failure 3 – PAN Name mis-matching</button>
          </div></div></div>`);
        const ov = document.querySelector('.pan-mock-ov');
        document.body.classList.add('modal-open'); document.documentElement.classList.add('modal-open');
        const close = () => { ov.remove(); document.body.classList.remove('modal-open'); document.documentElement.classList.remove('modal-open'); };
        ov.querySelector('[data-x]').onclick = close;
        ov.querySelectorAll('[data-r]').forEach((bt) => { bt.onclick = () => {
          close();
          if (bt.dataset.r === 'ok') { go('05) LOS to MF Central Redirection consent page'); return; }
          const [el, msg] = PAN_FAIL[bt.dataset.r];
          err(el, msg); el.focus();
        }; });
      };
    },
  };

  // Curated Offers (DISC-119): the 18–70 age limit is validated here, from the DOB entered on the PAN page.
  // Outside the limit the offer cannot be started. Message confirmed (DISC-139); exact position on the page to be confirmed (P-18).
  const AGE_MIN = 18, AGE_MAX = 70;
  const curatedAgeCheck = () => {
    if (currentScreen() !== '12.5) Curated Offers Page Not eligible age') {   // 12.5 = the age scenario (DISC-581)
      const v = (store.get(K.mobile + '.pan') || {}).dob;
      const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v || ''); if (!m) return;
      const t = new Date(), b = new Date(+m[3], +m[2] - 1, +m[1]);
      let a = t.getFullYear() - b.getFullYear(); if (t < new Date(t.getFullYear(), b.getMonth(), b.getDate())) a -= 1;
      if (a >= AGE_MIN && a <= AGE_MAX) return;
    }
    // DISC-581 (owner, 29-11-2026): the message is the red tag at the top of every product card (as the minimum credit limit message)
    document.querySelectorAll('.curated .offer:not(.offer-ne)').forEach((offer) => {
      offer.insertAdjacentHTML('afterbegin', `<div class="offer-err" role="alert">Applicant must be between ${AGE_MIN} to ${AGE_MAX} years of age.</div>`);
      offer.querySelectorAll('[data-cta="start-application"], [data-cta="continue"]').forEach((b) => {
        const c = b.cloneNode(true); c.classList.remove('is-live'); c.classList.add('is-off'); c.setAttribute('aria-disabled', 'true'); b.replaceWith(c);
      });
    });
  };
  // Curated Offers links (DISC-167)
  const CO = '12) Curated Offers Page', SEL = '13.1) Mutual Fund Selection Location access';
  const curatedLinks = () => {
    const on = (cta, to) => document.querySelectorAll(`[data-cta="${cta}"]`).forEach((el) => { if (!el.classList.contains('is-off')) el.onclick = () => go(to); });
    on('how-calculated', '12.1.1) How is it calculated_All Portfolio');
    on('refresh-portfolio', '12.2) Refresh portfolio');
    on('start-application', selStart());   // DISC-609: skip the location pop up when it is already allowed
    // DISC-534: remember which offer was started (an LMS product, or the standard offer) for the Application summary
    document.querySelectorAll('[data-cta="start-application"]').forEach((b) => b.addEventListener('click', () => {
      try { if (b.dataset.lms) sessionStorage.setItem('lamf.lmsOffer', b.dataset.lms); else sessionStorage.removeItem('lamf.lmsOffer'); } catch (e) {}
      newLan(); }, true));   // DISC-574: the LAN is created here, kept in the LOS
    on('continue', selStart());   // DISC-609
  };
  // Success toast (DISC-172, DISC-174): every time the customer lands on the Curated Offers page it shows
  // “Portfolio fetched successfully” (after Refresh Portfolio: “Portfolio refreshed successfully”) for 3 seconds.
  const TOAST_KEY = 'lamf.toast', LU_KEY = 'lamf.lastUpdated';
  const REFRESH_KEY = 'lamf.refreshing';   // DISC-597: set while the customer is back at MF Central from Refresh Portfolio
  const CURATED_KEY = 'lamf.curated';   // DISC-598: the Curated Offers page of the product the customer is on
  const curatedFor = () => store.get(CURATED_KEY) || CO;
  // DISC-609: the browser's location permission, as the prototype remembers the reviewer's choice.
  // 'granted'  – Allow / Allow this time / Just this Time → the journey continues
  // 'denied'   – Never allow / Block → the customer cannot proceed; the page stays blurred with Refresh
  // 'prompt'   – the pop up was closed with ✕ (dismissed, not refused), so the browser would ask again
  const LOC_KEY = 'lamf.location';
  const locState = () => store.get(LOC_KEY) || 'prompt';
  const setLoc = (v) => store.set(LOC_KEY, v);
  // Where the Mutual Fund Selection step starts. Allowed → straight to the page. Refused → the blurred page with
  // Refresh, because a browser does not ask again once the customer has chosen Never allow / Block. Not yet
  // answered (or dismissed) → the same page with the browser's location pop up on top.
  const selStart = () => ({ granted: '13.2) Mutual Fund Selection Page',
    denied: '13.3) Mutual Fund Selection page if location disabled' }[locState()] || SEL);
  // white “verified” badge with a green tick, as in the UAT toast
  const BADGE = (() => { const pts = []; for (let k = 0; k < 24; k += 1) { const r = k % 2 ? 9.2 : 11, a = (Math.PI * k) / 12; pts.push(`${(12 + r * Math.sin(a)).toFixed(2)},${(12 - r * Math.cos(a)).toFixed(2)}`); }
    return `<svg viewBox="0 0 24 24"><polygon points="${pts.join(' ')}" fill="#fff" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.6 12.3l3 3 5.8-6.2" fill="none" stroke="#12753B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`; })();
  const successToast = (msg, ms = 3000) => {
    document.body.insertAdjacentHTML('beforeend', `<div class="toast-ok" role="status"><span class="tk-ok">${BADGE}</span>${msg}</div>`);
    const el = document.body.lastElementChild;
    TIMERS.push(setTimeout(() => el.remove(), ms));
  };
  const curatedToast = () => {
    const lu = store.get(LU_KEY), luEl = document.querySelector('.curated .lu');
    if (lu && luEl && luEl.firstChild) luEl.firstChild.textContent = `Last updated: ${lu} `;   // time of the last refresh
    // DISC-605 (replaces DISC-174): shown ONLY when the portfolio has just been fetched from MF Central – the flag is set
    // on the way back (08 Redirecting) and cleared here, so reloading the page or coming back from another screen shows nothing.
    const t = store.get(TOAST_KEY);
    if (!t) return;
    store.set(TOAST_KEY, null);
    successToast(t === 'refreshed' ? 'Portfolio refreshed successfully' : 'Portfolio fetched successfully');
  };
  // DISC-555 / DISC-574: LOS → LMS. When the customer's mutual fund portfolio is fetched from MF Central (09 Fetching), the
  // client is created in the LMS with the verified PAN page details (until then the LOS only keeps them): Client Id (first letter of the name + 9 digits), First / Last Name
  // (Name as per PAN split at the first space), PAN and DOB. The other client fields stay “-” until the owner maps them.
  // Prototype: kept in this browser (localStorage 'lms-los-clients'), read by lms-app/loan-data.js. Same PAN → same client (updated).
  const pushClientToLms = () => {
    const d = store.get(K.mobile + '.pan'); if (!d || !d.pan) return;
    const list = store.get('lms-los-clients', []);
    const parts = String(d.name || '').trim().split(/\s+/), first = parts.shift() || '', last = parts.join(' ');
    const i = list.findIndex((c) => c.pan === d.pan), now = new Date().toISOString();
    if (i >= 0) { Object.assign(list[i], { first, last, dob: d.dob, updated: now }); }
    else {
      const num = 62 + list.length;   // after the LMS sample clients
      list.unshift({ id: (first[0] || 'X').toUpperCase() + String(num).padStart(9, '0'), first, last, pan: d.pan, dob: d.dob, created: now });
    }
    store.set('lms-los-clients', list);
  };
  // DISC-598: the Curated Offers page the customer is on is remembered, so a Refresh portfolio round trip comes back to the
  // same product's page (12 Multiple, 12.3 Credit line, 12.4 / 12.5 not eligible, 12.6 no product) and not always to 12.
  ['12) Curated Offers Page', '12.2) Curated offers page for dorpoff view', '12.3) Curated Offers Page Credit line', '12.4) Curated Offers Page Not eligible minimum credit limit', '12.5) Curated Offers Page Not eligible age', '12.6) Curated Offers Page No product'].forEach((k) => { BEHAVIOUR[k] = () => { store.set(CURATED_KEY, k); curatedAgeCheck(); curatedLinks(); curatedToast(); }; });
  // DISC-580 (prototype only, not in the PRD): after 11 Generating loan offers, a scenario pop-up stands in for the BRE result and the
  // product type – Eligible + Multiple disbursement → 12 Curated Offers (current journey); Eligible + Credit line → 12.3 (a copy of 12,
  // to be changed page by page); Eligible + Single disbursement → Work in progress; Not eligible → 12.4 (credit limit below ₹10,000) or 12.5 (age not 18 – 70) (DISC-581).
  const breMock = () => {
    if (document.querySelector('.bre-mock-ov')) return;
    const card = (n, v, title, desc, tag = '') => `<label class="sc-card"><input type="radio" name="${n}" value="${v}"><i class="sc-dot"></i>
        <span class="sc-txt"><b>${title}${tag ? ` <em>${tag}</em>` : ''}</b><small>${desc}</small></span></label>`;
    document.body.insertAdjacentHTML('beforeend', `<div class="overlay pan-mock-ov bre-mock-ov"><div class="modal pan-mock sc-mock">
      <span class="sim-tag">Prototype only · test scenario</span>
      <h3>Loan offer scenario</h3>
      <p>Pick the BRE result and the product type to see that journey.</p>
      <div class="sc-list" role="radiogroup" aria-label="BRE result">
        <div class="sc-grp">BRE result</div>
        ${card('bre', 'yes', 'Eligible as per BRE', 'Credit limit and offers are generated – Curated Offers page')}
        ${card('bre', 'nolimit', 'Not eligible – credit limit below ₹10,000', 'Curated Offers with “Minimum ₹ 10,000 credit limit required”')}
        ${card('bre', 'noage', 'Not eligible – age not 18 to 70', 'Curated Offers with “Applicant must be between 18 to 70 years of age.”')}
      </div>
      <div class="sc-list sc-prod" role="radiogroup" aria-label="Product type">
        <div class="sc-grp">Product type</div>
        ${card('prod', 'cl', 'Credit line', 'Credit line journey – Curated Offers (copy, to be changed)')}
        ${card('prod', 'single', 'Single disbursement', 'Single disbursement journey', 'Work in progress')}
        ${card('prod', 'multiple', 'Multiple disbursement', 'Current journey – Curated Offers page')}
        ${card('prod', 'none', 'No product to offer', 'Product expired or not mapped to SCCL LOS in the LMS – no product card')}
      </div>
      <button class="btn btn-primary bold sc-go" data-go disabled>Continue</button>
    </div></div>`);
    const ov = document.querySelector('.bre-mock-ov'), goBtn = ov.querySelector('[data-go]'), prod = ov.querySelector('.sc-prod');
    const val = (n) => (ov.querySelector(`input[name="${n}"]:checked`) || {}).value;
    const sync = () => {
      const no = /^no/.test(val('bre') || '');
      prod.classList.toggle('sc-off', no); prod.querySelectorAll('input').forEach((i) => { i.disabled = no; });
      goBtn.disabled = !val('bre') || (!no && !val('prod'));
    };
    ov.querySelectorAll('input').forEach((r) => { r.onchange = sync; });
    goBtn.onclick = () => {
      const wip = (p) => { location.href = 'wip.html?p=' + encodeURIComponent(p) + '&s=' + encodeURIComponent('Loan offer scenario'); };
      if (val('bre') === 'nolimit') { ov.remove(); return go('12.4) Curated Offers Page Not eligible minimum credit limit'); }
      if (val('bre') === 'noage') { ov.remove(); return go('12.5) Curated Offers Page Not eligible age'); }
      store.set('lamf.product', val('prod'));
      if (val('prod') === 'single') return wip('Single disbursement');
      ov.remove(); go(({ cl: '12.3) Curated Offers Page Credit line', none: '12.6) Curated Offers Page No product' })[val('prod')] || '12) Curated Offers Page');
    };
  };
  // DISC-574: LAN – created in the LOS when Start Application is clicked on a product card (kept in the LOS only), pushed to the LMS as
  // a DRAFT when Continue is clicked on 14) Loan Application Summary (→ 16.1 KYC Verification). Prototype: localStorage 'lms-los-drafts',
  // read by lms-app/draft-data.js (Loans → Draft). Only what the LMS has at this stage is sent (see draft-data.js).
  const newLan = () => {
    const n = store.get('lamf.lanSeq', 100) + 1; store.set('lamf.lanSeq', n);
    const lan = 'SCCLMF2026110' + String(n).padStart(4, '0'); try { sessionStorage.setItem('lamf.lan', lan); } catch (e) {} return lan;
  };
  const pushDraftToLms = () => {
    let lan = null; try { lan = sessionStorage.getItem('lamf.lan'); } catch (e) {} if (!lan) lan = newLan();
    pushClientToLms();
    const pd = store.get(K.mobile + '.pan') || {}, cl = (store.get('lms-los-clients', []).filter((c) => c.pan === pd.pan)[0]) || {};
    const x = lmsProduct(), t = (x && x.terms) || {}, k = (x && x.coll) || {}, c = (x && x.charges) || {};
    const num = (v, d) => (v === undefined || v === '' ? d : +v);
    const z = (v) => (v < 10 ? '0' : '') + v, w = new Date();
    const draft = { lan, product: x ? x.code : 'LAMF20261102', productName: x ? x.name : 'LAMF_UAT_SCCL_LOC',
      client: { id: cl.id || '-', name: pd.name || '-', pan: pd.pan || '-', dob: pd.dob || '-' }, mobile: store.get(K.mobile) || '', mail: '', score: 767,
      roi: (x ? +t['t-ri1'] : 10.5) + '%', disb: x && x.disb !== 'Revolving Overdraft' ? (x.disb || '').replace(' Disbursement', '') : 'Revolving',
      rep: k.fa && !k.bt ? 'Fully Amortized' : 'Interest Only', ded: (k.day || '5th') + ', Monthly', sanction: 0, pf: k.pf === '1st Collection' ? 'FIRST COLLECTION' : 'FIRST DISBURSEMENT',
      gen: z(w.getDate()) + '/' + z(w.getMonth() + 1) + '/' + w.getFullYear(), at: z(w.getHours()) + ':' + z(w.getMinutes()) + ':' + z(w.getSeconds()), lsp: 'SCCL LOS',
      ch: { ren: num(c['c-ren'], 999), bou: num(c['c-bou'], 100), bms: num(c['c-bms'], 250), pen: num(c['c-pen'], 36), liq: num(c['c-liq'], 0), pre: num(c['c-pre'], 0),
        lienM: 450, lienR: 100, stamp: 200, inv: 0, amc: 0 } };
    const list = store.get('lms-los-drafts', []).filter((d) => d.lan !== lan); list.unshift(draft); store.set('lms-los-drafts', list);
  };

  ['12.1.1) How is it calculated_All Portfolio', '12.1.2) How is it calculated_Eligible Portfolio', '12.1.3) How is it calculated_Non Eligible Portfolio'].forEach((k) => {
    BEHAVIOUR[k] = () => {
      const tab = { all: '12.1.1) How is it calculated_All Portfolio', eligible: '12.1.2) How is it calculated_Eligible Portfolio', ne: '12.1.3) How is it calculated_Non Eligible Portfolio' };
      Object.entries(tab).forEach(([t, to]) => { const b = document.querySelector(`[data-cta="tab-${t}"]`); if (b) b.onclick = () => go(to); });
      const back = document.querySelector('[data-cta="back"]'); if (back) back.onclick = () => go(CO);
    };
  });
  BEHAVIOUR['12.2) Refresh portfolio'] = () => {
    const m = document.querySelector('.m-refresh'); if (!m) return;
    m.querySelector('.close').onclick = () => go(curatedFor());   // DISC-598: back to this product's Curated Offers page
    // DISC-597 (replaces the in-place refresh of DISC-173): Refresh Portfolio takes the customer back to MF Central –
    // 06 Redirection loading page, then the MF Central steps, and the journey returns to the Curated Offers page.
    // REFRESH_KEY marks the round trip so 08 shows “Portfolio refreshed successfully” and the new Last updated time.
    m.querySelector('[data-cta="refresh-portfolio"]').onclick = () => {
      store.set(REFRESH_KEY, true);
      go('06) LOS to MF Central Redirection loading page');
    };   // fetch again from MF Central (P-23)
  };

  // Screen 05 (DISC-140): PAN carried from screen 04; Check Credit Limit is enabled only when the MF Central consent is ticked.
  BEHAVIOUR['05) LOS to MF Central Redirection consent page'] = () => {
    const card = document.querySelector('.cl-card'); if (!card) return;
    const panIn = card.querySelector('input.readonly');
    const saved = (store.get(K.mobile + '.pan') || {}).pan;
    if (saved && saved.length === 10) panIn.value = `${saved.slice(0, 5)} ${saved.slice(5, 9)} ${saved.slice(9)}`;
    const chk = card.querySelector('input[type="checkbox"]');
    const cta = card.querySelector('[data-cta="check-credit-limit"]');
    const sync = () => {
      cta.classList.toggle('btn-primary', chk.checked); cta.classList.toggle('bold', chk.checked);
      cta.classList.toggle('btn-disabled', !chk.checked); cta.setAttribute('aria-disabled', String(!chk.checked));
    };
    chk.addEventListener('change', sync); sync();
    cta.addEventListener('click', () => { if (chk.checked) go('06) LOS to MF Central Redirection loading page'); });   // grey CTA does nothing
  };

  // Header pop ups (DISC-142): Credit Score icon → credit score, collected through Digitap from Experian
  // (DISC-661; the pop-up shows “Powered by experian”); Profile icon → name as per PAN, PAN, Logout.
  const CREDIT = { score: 790 };   // prototype value – the live score is collected through Digitap,
                                   // which fetches it from Experian (INT-001)
  const BANDS = [['Excellent', 826, 900, '#1E8E3E'], ['Very Good', 776, 825, '#34C759'], ['Good', 701, 775, '#FFC107'], ['Average', 601, 700, '#FF8C1A'], ['Needs Help', 300, 600, '#E02424']];
  const openPopup = (html) => {
    document.body.insertAdjacentHTML('beforeend', `<div class="overlay hdr-pop-ov"><div class="modal hdr-pop">${closeBtn}${html}</div></div>`);
    const ov = document.querySelector('.hdr-pop-ov');
    const close = () => ov.remove();
    ov.querySelector('.close').onclick = close;
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    return ov;
  };
  const creditPopup = () => {
    const sc = CREDIT.score, band = BANDS.find(([, lo, hi]) => sc >= lo && sc <= hi);
    const d = new Date(), date = `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en-GB', { month: 'short' })} ${d.getFullYear()}`;
    const ang = Math.PI * (1 - (sc - 300) / 600), nx = 100 + 70 * Math.cos(ang), ny = 100 - 70 * Math.sin(ang);
    const arc = (lo, hi, col) => { const a1 = Math.PI * (1 - (lo - 300) / 600), a2 = Math.PI * (1 - (hi - 300) / 600);
      return `<path d="M${100 + 80 * Math.cos(a1)} ${100 - 80 * Math.sin(a1)} A80 80 0 0 1 ${100 + 80 * Math.cos(a2)} ${100 - 80 * Math.sin(a2)}" stroke="${col}" stroke-width="18" fill="none"/>`; };
    openPopup(`<h3 class="cs-t">Your credit score as of ${date}</h3>
      <div class="cs-body"><div class="cs-meter"><svg viewBox="0 0 200 120">${BANDS.slice().reverse().map(([, lo, hi, c]) => arc(lo, hi, c)).join('')}
        <circle cx="${nx}" cy="${ny}" r="6" fill="#111"/></svg>
        <div class="cs-score"><b>${sc}</b><span style="color:${band[3]}">${band[0]}</span></div><span class="cs-min">300</span><span class="cs-max">900</span></div>
        <table class="cs-tab"><tr><th>Category</th><th>Score Range</th></tr>${BANDS.map(([n, lo, hi, c]) => `<tr><td><i style="background:${c}"></i>${n}</td><td><b>${lo} - ${hi}</b></td></tr>`).join('')}</table></div>
      <p class="cs-issue">Issue with your Credit Score? <a href="https://www.experian.com/help/dispute-credit/" target="_blank" rel="noopener">Raise an issue</a></p>
      <p class="cs-pow">Powered by <b>experian</b></p>`);
  };
  const profilePopup = () => {
    const pan = store.get(K.mobile + '.pan') || {};
    const name = (pan.name || 'AZHAGARSAMY SUBBURAJ').toUpperCase(), no = pan.pan || CUSTOMER.pan.replace(/\s/g, '');
    const ov = openPopup(`<h3 class="pf-t">Profiles</h3>
      <div class="pf-card"><span class="pf-i">${name[0]}</span><div><b>${name}</b><span>${no}</span></div><span class="pf-tick">✓</span></div>
      <a class="pf-out" data-pf-out>${ICON.logout}<span>Logout</span></a>`);
    ov.querySelector('[data-pf-out]').onclick = () => go('01) LAMF Landing Page');
  };

  // Screen 06 (DISC-154): countdown 5 → 1, then MF Central. Close asks to confirm: Yes → back to screen 05, No → restart at 5.
  BEHAVIOUR['06) LOS to MF Central Redirection loading page'] = () => {
    const box = document.querySelector('.m-mfc'); if (!box) return;
    const sec = document.getElementById('mfc-sec'), bar = box.querySelector('.prog span');
    bar.style.animation = 'none'; bar.style.transition = 'width 1s linear';
    let n = 5, tick = null;
    const paint = () => { sec.textContent = n; bar.style.width = `${((5 - n) / 5) * 100}%`; };
    const stop = () => { clearInterval(tick); tick = null; };
    const start = () => {
      stop(); n = 5; bar.style.transition = 'none'; paint(); void bar.offsetWidth; bar.style.transition = 'width 1s linear';
      tick = setInterval(() => { n -= 1; if (n <= 0) { stop(); bar.style.width = '100%'; go('07) MF Central Data Check Mock'); return; } paint(); }, 1000);
      TIMERS.push(tick);
    };
    box.querySelector('.close').onclick = () => {
      stop();
      document.body.insertAdjacentHTML('beforeend', `<div class="overlay mfc-cancel-ov"><div class="modal mfc-cancel">
        <p>Are you sure you want to cancel your mutual fund portfolio fetch?</p>
        <div class="mfc-cancel-btns"><button class="no" data-no>No, don’t</button><button class="btn btn-primary bold" data-yes>Yes, cancel</button></div></div></div>`);
      const ov = document.querySelector('.mfc-cancel-ov');
      ov.querySelector('[data-no]').onclick = () => { ov.remove(); start(); };
      ov.querySelector('[data-yes]').onclick = () => { ov.remove(); go('05) LOS to MF Central Redirection consent page'); };
    };
    start();
  };

  // Other OTP screens (DISC-156): enabled once 6 digits are entered; only the demo OTP 000000 is accepted.
  const demoOtpScreen = (getValue, inputs, ctaSel, next) => () => {
    const cta = document.querySelector(ctaSel); if (!cta) return;
    const err = document.getElementById('demo-otp-err');
    const sync = () => { const ok = getValue().length === 6; cta.classList.toggle('btn-primary', ok); cta.classList.toggle('bold', ok); cta.classList.toggle('btn-disabled', !ok); };
    inputs().forEach((i) => i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, ''); if (err) err.textContent = ''; sync(); }));
    cta.addEventListener('click', () => {
      if (getValue().length !== 6) return;
      if (getValue() !== OTP_RULES.demoOtp) { if (err) err.textContent = OTP_ERR.wrong; return; }
      go(next);
    });
    sync();
  };
  const boxesOf = (sel) => () => [...document.querySelectorAll(sel + ' .otp input')];
  const joined = (sel) => () => boxesOf(sel)().map((i) => i.value).join('');
  BEHAVIOUR['07.2) MF Central OTP Page'] = demoOtpScreen(joined('.mock-card'), boxesOf('.mock-card'), '.mock-card [data-cta="submit"]', '07.3) MF Central Select AMCs Page');
  BEHAVIOUR['16.3) KYC Verification Page Email verification popup'] = demoOtpScreen(joined('.m-eotp'), boxesOf('.m-eotp'), '.m-eotp [data-cta="submit-otp"]', '16.4) KYC Verification Page email verification completed');
  // DISC-623: the OTP field is #mp-otp since the Meri Pehchaan rebuild (DISC-616) – it was still being read from the
  // old .dl-in, so the OTP never registered and Continue did nothing. Read it from the card itself so a later rename
  // of the field cannot break the screen again.
  const mpInput = () => [...document.querySelectorAll('.mp-card input')];
  BEHAVIOUR['16.5.3) KYC Verification Page Aadhar verification Enter aadhar OTP'] = demoOtpScreen(() => (mpInput()[0] || {}).value || '', mpInput, '[data-cta="submit"]', '16.5.4) KYC Verification Page Aadhar verification Enter PIN');

  BEHAVIOUR['07) MF Central Data Check Mock'] = () => {
    document.querySelectorAll('.pan-mock [data-r]').forEach((bt) => { bt.onclick = () => go(bt.dataset.r === 'yes' ? '07.2) MF Central OTP Page' : '07.1) PAN and Mobile Number Combination No Data Available'); });
  };
  BEHAVIOUR['07.1) PAN and Mobile Number Combination No Data Available'] = () => {
    const m = store.get(K.mobile);
    if (m && m.length === 10) document.getElementById('nl-mobile').textContent = `+91${m[0]}XXXX${m.slice(6)}`;
    document.querySelector('[data-cta="refresh"]').onclick = () => go('06) LOS to MF Central Redirection loading page');   // retry the MF Central fetch (P-21)
  };

  BEHAVIOUR['07.3) MF Central Select AMCs Page'] = () => {
    const all = document.getElementById('amc-all'), rows = [...document.querySelectorAll('[data-amc]')], cta = document.querySelector('.amc-card [data-cta="continue"]');
    const sync = () => { const n = rows.filter((r) => r.checked).length; all.checked = n === rows.length; cta.disabled = n === 0; rows.forEach((r) => r.closest('.amc-row').classList.toggle('on', r.checked)); };
    all.addEventListener('change', () => { rows.forEach((r) => { r.checked = all.checked; }); sync(); });
    rows.forEach((r) => r.addEventListener('change', sync));
    cta.addEventListener('click', () => { if (cta.disabled) return; store.set('lamf.amcs', rows.filter((r) => r.checked).map((r) => AMCS[+r.dataset.amc][1])); go('07.4) MF Central Portfolio Fetching Page'); });
    sync();
  };
  BEHAVIOUR['07.4) MF Central Portfolio Fetching Page'] = () => { TIMERS.push(setTimeout(() => go('07.5) MF Central Portfolio Discovery Complete Page'), 2500)); };
  BEHAVIOUR['07.5) MF Central Portfolio Discovery Complete Page'] = () => {
    let n = 3; const el = document.getElementById('mfc-left');
    const t = setInterval(() => { n -= 1; el.textContent = Math.max(n, 0); if (n <= 0) { clearInterval(t); go('08) MF Central to LOS Redirecting Page'); } }, 1000); TIMERS.push(t);
  };

  // MF Central → LOS processing screens advance on their own (DISC-162): 08 for 1.5 s, then 09, 10, 11 for 3 s each, then Curated Offers.
  [['08) MF Central to LOS Redirecting Page', '09) MF Central to LOS Fetching Mutual Fund Portfolio Page', 1500],
   ['09) MF Central to LOS Fetching Mutual Fund Portfolio Page', '10) MF Central to LOS Analysing Mutual Fund Portfolio Page', 3000],
   ['10) MF Central to LOS Analysing Mutual Fund Portfolio Page', '11) MF Central to LOS Generating Loan Page', 3000],
   ['11) MF Central to LOS Generating Loan Page', null, 3000]]   // DISC-580: 11 → BRE / product scenario pop-up (breMock), then 12 / 12.3
    .forEach(([from, to, ms]) => { BEHAVIOUR[from] = () => { TIMERS.push(setTimeout(() => {
      if (to) return go(to);
      // DISC-598: on a Refresh portfolio round trip the product does not change – skip the scenario pop-up and
      // return to the Curated Offers page the customer refreshed from (same for every product).
      if (store.get(REFRESH_KEY)) { store.set(REFRESH_KEY, null); return go(curatedFor()); }
      breMock();
    }, ms)); }; });
  // Back from MF Central with the portfolio → the Curated Offers page shows the success toast
  { const prev08 = BEHAVIOUR['08) MF Central to LOS Redirecting Page'];
    BEHAVIOUR['08) MF Central to LOS Redirecting Page'] = () => {
      if (store.get(REFRESH_KEY)) {   // DISC-597: came back from Refresh Portfolio – keep the refreshed wording and stamp the new time
        store.set(TOAST_KEY, 'refreshed');   // DISC-598: the flag is cleared at 11, on the way back to the Curated Offers page
        const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
        store.set(LU_KEY, `${p2(d.getDate())}-${p2(d.getMonth() + 1)}-${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`);
      } else { store.set(TOAST_KEY, 'fetched'); store.set(LU_KEY, null); }
      prev08();
    }; }

  // Screens 13 – 16.5.9 navigation (DISC-168): CTA → next screen; DigiLocker hand-back screens advance on their own.
  const S13 = { loc: '13.1) Mutual Fund Selection Location access', sel: '13.2) Mutual Fund Selection Page', off: '13.3) Mutual Fund Selection page if location disabled',
    sum: '14) Loan Application Summary', sumCl: '14.1) Loan Application Summary Credit line', kyc: '16.1) KYC Verification Page', det: '16.2) KYC Verification Page view details popup', em: '16.3) KYC Verification Page Email verification popup',
    emOk: '16.4) KYC Verification Page email verification completed', dg1: '16.5.1) KYC Verification Page Aadhar verification', dg2: '16.5.2) KYC Verification Page Aadhar verification Enter aadhar',
    dg3: '16.5.3) KYC Verification Page Aadhar verification Enter aadhar OTP', dg4: '16.5.4) KYC Verification Page Aadhar verification Enter PIN',
    dlc: '16.5.4.1) KYC Verification Page Aadhar verification DigiLocker consent', dlp: '16.5.4.2) KYC Verification Page Aadhar verification DigiLocker processing',
    dlb: '16.5.4.3) KYC Verification Page Aadhar verification DigiLocker redirecting to requester', dlr: '16.5.4.4) KYC Verification Page Aadhar verification redirecting from DigiLocker to Digio',
    dg5: '16.5.5) KYC Verification Page Aadhar verification Fetching',
    dg6: '16.5.6) KYC Verification Page Aadhar verification process done in digilocker yet to redirect to los', dg7: '16.5.7) KYC Verification Page Aadhar verification process done in digilocker  to los auto redirection',
    dg8: '16.5.8) KYC Verification Page Aadhar verification process done in digilocker  redirected to los but status getting updated', dg9: '16.5.9) KYC Verification Page Aadhar verification completed' };
  const NAV = {
    // DISC-609: the location screens are wired below – the choice is remembered and decides where each CTA goes
    [S13.sel]: { 'continue-to-apply': S13.sum, back: CO },
    ['13.5) Mutual Fund Selection page loan amount edit']: { 'update-loan': S13.sel, 'continue-to-apply': S13.sum, back: CO },
    ['13.6) Mutual Fund Selection page loan amount edit as fund wise']: { 'continue-to-apply': S13.sum, back: CO },
    [S13.sum]: { continue: S13.kyc, back: S13.sel },
    [S13.sumCl]: { continue: S13.kyc, back: S13.sel },   // DISC-594: Credit line summary
    [S13.kyc]: { 'view-details': S13.det, 'verify-email': S13.em, back: S13.sum },
    [S13.det]: { close: S13.kyc, back: S13.sum },
    [S13.emOk]: { 'start-kyc': S13.dg1, 'view-details': S13.det, back: S13.sum },
    [S13.dg1]: { proceed: S13.dg2, cancel: S13.emOk },
    [S13.dg2]: { next: S13.dg3 },
    [S13.dg4]: { done: S13.dlc },   // DISC-624: the PIN hands over to the DigiLocker consent form
    [S13.dlc]: { deny: S13.dg1 },   // Allow is wired in the behaviour below – it needs both documents ticked
    [S13.dlb]: { continue: S13.dlr },
    [S13.dg9]: { 'view-details': S13.det, back: S13.sum },
  };
  const AUTO = [[S13.dlp, S13.dlb, 2200], [S13.dlb, S13.dlr, 2500], [S13.dlr, S13.dg5, 1800],
    [S13.dg5, S13.dg6, 2500], [S13.dg6, S13.dg7, 1500], [S13.dg7, S13.dg8, 1500], [S13.dg8, S13.dg9, 3000]];
  Object.entries(NAV).forEach(([scr, map]) => {
    const prev = BEHAVIOUR[scr];
    BEHAVIOUR[scr] = () => {
      if (prev) prev();
      Object.entries(map).forEach(([cta, to]) => {
        const els = cta === 'close' ? document.querySelectorAll('.overlay .close') : document.querySelectorAll(`[data-cta="${cta}"]`);
        els.forEach((el) => { el.style.cursor = 'pointer'; el.onclick = (e) => { e.preventDefault(); go(to); }; });
      });
    };
  });
  // DISC-614: the fund cards are live – Select All picks every fund, each card's Selected Amount can be edited with the
  // pencil and confirmed with the tick, and the header, the Loan Amount box and the Continue CTA follow.
  //   No of Units    – the eligible units held (the BRE has already dropped units that are pledged elsewhere)
  //   Current Value  – No of Units × NAV
  //   Max Limit      – Current Value × the LTV % of the fund's category (equity 45%, debt 75%)
  //   Selected Amount– what the customer chooses to borrow against that fund, up to its Max Limit
  // The market value of the units selected is taken as Selected Amount ÷ LTV % (PROVISIONAL – it reproduces the owner's
  // UAT figures to within a few paise, e.g. 65,000 ÷ 75% = 86,666.67; the exact formula is still to be given).
  const wireFundCards = () => {
    const cards = [].slice.call(document.querySelectorAll('.sel-card')); if (!cards.length) return;
    const all = document.getElementById('sel-all');
    const amtOf = (c) => num(c.querySelector('.amt') ? c.querySelector('.amt').textContent : 0);
    const isOn = (c) => c.querySelector('.cbx').classList.contains('on');
    const setAmt = (c, v) => { const el = c.querySelector('.amt');
      if (el) el.innerHTML = `${rs(inr(v))}<button type="button" class="pen" data-cta="edit-amount" aria-label="Edit selected amount">${ICON.pencil}</button>`; };
    const setOn = (c, on) => { const b = c.querySelector('.cbx');
      b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); b.innerHTML = on ? ICON.check : '';
      if (!on) { setAmt(c, 0); const pen = c.querySelector('[data-cta="edit-amount"]'); if (pen) pen.onclick = () => openAmt(c); } };
    const refresh = () => {
      let total = 0, mv = 0, n = 0;
      cards.forEach((c) => { const v = isOn(c) ? amtOf(c) : 0; if (v > 0) { n += 1; total += v;
        const ltv = Number(c.dataset.ltv) || 0; if (ltv) mv += v / (ltv / 100); } });
      const mvEl = document.getElementById('fs-mv'), nEl = document.getElementById('fs-n');
      if (mvEl) mvEl.innerHTML = rs(AMT(mv));   // DISC-622: an amount always carries 2 decimals
      if (nEl) nEl.textContent = n;
      const on = cards.filter(isOn).length;
      if (all) { all.classList.toggle('part', on > 0 && on < cards.length); all.classList.toggle('on', on === cards.length);
        all.innerHTML = on === cards.length ? ICON.check : '<i></i>'; }
      const range = document.getElementById('lb-range'), amtEl = document.getElementById('lb-amt');
      const cta = document.querySelector('[data-cta="continue-to-apply"]');
      if (range && total > 0) {
        const t = Math.min(total, LOAN_MAX);
        // the knob can only sit on a multiple of ₹100, so it is positioned from the floored value while the
        // Loan Amount and the CTA show the exact total of the selected amounts
        range.value = Math.floor(t / LOAN_STEP) * LOAN_STEP;
        range.style.setProperty('--p', ((t - LOAN_MIN) / (LOAN_MAX - LOAN_MIN)) * 100 + '%');
        if (amtEl) amtEl.innerHTML = rs(inr(t));
        if (cta) cta.innerHTML = `Continue to apply ${rs(inr(t))}`; }
      store.set(SUM_LOAN, Math.round(total) || null);   // DISC-615: carried to the Application summary
      store.set(SUM_PLEDGE, mv || null);
    };
    // the pencil and the tick are bound directly – the Work in progress guard (DISC-552) only lets through
    // elements that carry their own click handler
    const bindShow = (c) => { const pen = c.querySelector('[data-cta="edit-amount"]'); if (pen) pen.onclick = () => openAmt(c); };
    const openAmt = (c) => {
      const max = Number(c.dataset.max) || 0, box = c.querySelector('.sel-amt');
      box.querySelector('.amt').outerHTML = `<span class="amt-edit"><span class="rs">₹</span> <input class="amt-in" inputmode="numeric" value="${amtOf(c)}"><button type="button" class="ok" data-cta="ok-amount" aria-label="Confirm amount">${ICON.check}</button></span>`;
      const inp = box.querySelector('.amt-in'), ok = box.querySelector('[data-cta="ok-amount"]');
      const commit = () => {
        const v = Math.max(0, Math.min(max, num(inp.value)));
        box.querySelector('.amt-edit').outerHTML = `<span class="amt">${rs(inr(v))}<button type="button" class="pen" data-cta="edit-amount" aria-label="Edit selected amount">${ICON.pencil}</button></span>`;
        bindShow(c);
        if (v > 0 && !isOn(c)) setOn(c, true);
        refresh();
      };
      ok.onclick = commit;
      inp.addEventListener('input', () => { inp.value = inp.value.replace(/[^\d]/g, '').slice(0, 11); });
      inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); commit(); } });
      inp.focus(); inp.select();
    };
    cards.forEach((c) => {
      const pick = () => { setOn(c, !isOn(c)); bindShow(c); refresh(); };
      const cb = c.querySelector('[data-cta="pick-fund"]');
      cb.onclick = pick;
      cb.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); pick(); } });
      bindShow(c);
    });
    if (all) {
      const toggle = () => { const every = cards.every(isOn); cards.forEach((c) => setOn(c, !every)); refresh(); };
      all.onclick = toggle;
      all.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
    }
    refresh();
  };

  // DISC-612: the loan amount box is wired on every screen that draws the Mutual Fund Selection page
  ['13.1) Mutual Fund Selection Location access', '13.2) Mutual Fund Selection Page',
   '13.3) Mutual Fund Selection page if location disabled', '13.4) Mutual Fund Selection page if location disabled & proceed',
   '13.5) Mutual Fund Selection page loan amount edit', '13.6) Mutual Fund Selection page loan amount edit as fund wise'].forEach((scr) => {
    const prev = BEHAVIOUR[scr];
    BEHAVIOUR[scr] = () => { if (prev) prev(); wireLoanBox(); wireFundCards(); };
  });

  // DISC-609: location permission flow.
  //  13.1 pop up – Allow / Allow this time → granted → 13.2; Never allow / Block → denied → 13.3;
  //               ✕ close → dismissed (still not allowed) → 13.3.
  //  13.3 blurred page – Refresh → the ongoing application pop up (13.4).
  //  13.4 pop up – Yes, Continue → checks the permission again: granted → 13.2, denied → stays blurred (13.3),
  //               dismissed → the browser asks again (13.1). No, Take me to the dashboard → the Curated Offers page.
  const S13_4 = '13.4) Mutual Fund Selection page if location disabled & proceed';
  {
    const wire = (scr, map) => { const prev = BEHAVIOUR[scr];
      BEHAVIOUR[scr] = () => { if (prev) prev();
        Object.entries(map).forEach(([cta, fn]) => {
          const els = cta === 'close' ? document.querySelectorAll('.overlay .close') : document.querySelectorAll(`[data-cta="${cta}"]`);
          els.forEach((el) => { el.style.cursor = 'pointer'; el.onclick = (e) => { e.preventDefault(); fn(); }; });
        }); }; };
    const allow = () => { setLoc('granted'); go(S13.sel); };
    const refuse = () => { setLoc('denied'); go(S13.off); };
    const dismiss = () => { setLoc('prompt'); go(S13.off); };
    wire(S13.loc, { 'loc-allow': allow, 'loc-once': allow, 'loc-block': refuse, 'loc-close': dismiss });
    wire(S13.off, { refresh: () => go(S13_4) });
    wire(S13_4, {
      'yes-continue': () => { const v = locState(); go(v === 'granted' ? S13.sel : v === 'denied' ? S13.off : S13.loc); },
      'go-dashboard': () => go(curatedFor()),
    });
  }

  // DISC-594: on the Credit line journey (product chosen in the scenario pop-up after 11) the Mutual Fund Selection screens
  // continue to 14.1) Loan Application Summary Credit line instead of 14. Wrapped after the NAV wiring above, so this binding wins.
  [S13.sel, '13.5) Mutual Fund Selection page loan amount edit', '13.6) Mutual Fund Selection page loan amount edit as fund wise'].forEach((scr) => {
    const prev = BEHAVIOUR[scr];
    BEHAVIOUR[scr] = () => {
      if (prev) prev();
      if (store.get('lamf.product') !== 'cl') return;
      document.querySelectorAll('[data-cta="continue-to-apply"]').forEach((el) => { el.onclick = (e) => { e.preventDefault(); go(S13.sumCl); }; });
    };
  });

  { const prev09 = BEHAVIOUR['09) MF Central to LOS Fetching Mutual Fund Portfolio Page'];   // DISC-574: portfolio fetched → client created in the LMS
    BEHAVIOUR['09) MF Central to LOS Fetching Mutual Fund Portfolio Page'] = () => { pushClientToLms(); if (prev09) prev09(); }; }
  // DISC-592: 23 Application submitted → the LAN moves from DRAFT to SUBMITTED in the LMS (Loans → Submitted, Approvals → Loan account opening)
  const submitLanToLms = () => {
    let lan = null; try { lan = sessionStorage.getItem('lamf.lan'); } catch (e) {}
    let list = store.get('lms-los-drafts', []);
    if (!lan || !list.some((d) => d.lan === lan)) { pushDraftToLms(); try { lan = sessionStorage.getItem('lamf.lan'); } catch (e) {} list = store.get('lms-los-drafts', []); }
    const z = (v) => (v < 10 ? '0' : '') + v, w = new Date();
    list.forEach((d) => { if (d.lan === lan && d.status !== 'Submitted') { d.status = 'Submitted'; d.subDate = z(w.getDate()) + '/' + z(w.getMonth() + 1) + '/' + w.getFullYear(); d.subAt = z(w.getHours()) + ':' + z(w.getMinutes()) + ':' + z(w.getSeconds()); } });
    store.set('lms-los-drafts', list);
  };
  [S13.sum, S13.sumCl].forEach((scr) => {   // DISC-616: Digio consent – unticking the authorisation greys out Proceed (UAT 06-12-2026)
  { const prevDg = BEHAVIOUR[S13.dg1];
    BEHAVIOUR[S13.dg1] = () => {
      if (prevDg) prevDg();
      const box = document.getElementById('dg-auth'), btn = document.querySelector('[data-cta="proceed"]');
      if (!box || !btn) return;
      const sync = () => { const on = box.classList.contains('on');
        box.setAttribute('aria-checked', String(on));
        btn.classList.toggle('off', !on); btn.setAttribute('aria-disabled', String(!on)); };
      const toggle = () => { box.classList.toggle('on'); sync(); };
      box.onclick = (e) => { e.preventDefault(); toggle(); };
      box.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } });
      sync();
    }; }
  // DISC-616: Meri Pehchaan pages – the eye shows / hides the value, Return to Digio goes back to the consent page
  // 16.5.4.1 DigiLocker consent form (DISC-624): the customer ticks the two issued documents – Allow stays
  // disabled until both are selected, as the owner described the journey.
  BEHAVIOUR[S13.dlc] = () => {
    const all = document.getElementById('dlc-all'), boxes = [...document.querySelectorAll('[data-doc]')];
    const allow = document.querySelector('[data-cta="allow"]');
    if (!all || !allow) return;
    const set = (el, on) => { el.classList.toggle('on', on); el.setAttribute('aria-checked', String(on)); };
    const sync = () => {
      const n = boxes.filter((b) => b.classList.contains('on')).length;
      set(all, n === boxes.length); all.classList.toggle('part', n > 0 && n < boxes.length);
      allow.classList.toggle('off', n !== boxes.length);
    };
    const key = (el) => (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); el.onclick(); } };
    boxes.forEach((b) => { b.onclick = () => { set(b, !b.classList.contains('on')); sync(); }; b.onkeydown = key(b); });
    all.onclick = () => { const on = !boxes.every((b) => b.classList.contains('on')); boxes.forEach((b) => set(b, on)); sync(); };
    all.onkeydown = key(all);
    allow.onclick = () => { if (!allow.classList.contains('off')) go(S13.dlp); };
    sync();
  };

  [S13.dg2, S13.dg3, S13.dg4].forEach((scr) => {
    const prev = BEHAVIOUR[scr];
    BEHAVIOUR[scr] = () => {
      if (prev) prev();
      document.querySelectorAll('.mp-eye').forEach((b) => { b.onclick = () => {
        const inp = b.parentElement.querySelector('input'); if (!inp) return;
        inp.type = inp.type === 'password' ? 'text' : 'password';
        b.setAttribute('aria-label', inp.type === 'password' ? 'Show value' : 'Hide value'); }; });
      document.querySelectorAll('[data-cta="return-digio"]').forEach((a2) => { a2.onclick = () => go(S13.dg1); });
    };
  });

  // DISC-615: the styled tenure dropdown
    const prevDd = BEHAVIOUR[scr];
    BEHAVIOUR[scr] = () => { if (prevDd) prevDd(); wireDropdowns(); };
  });
  [S13.sum, S13.sumCl].forEach((scr) => {   // DISC-574: Continue on the Application Summary pushes the LAN to the LMS as a DRAFT (DISC-594: also 14.1)
    const prevSum = BEHAVIOUR[scr];
    BEHAVIOUR[scr] = () => { if (prevSum) prevSum(); document.querySelectorAll('[data-cta="continue"]').forEach((el) => el.addEventListener('click', pushDraftToLms, true)); };
  });
  AUTO.forEach(([from, to, ms]) => { const prev = BEHAVIOUR[from]; BEHAVIOUR[from] = () => { if (prev) prev(); TIMERS.push(setTimeout(() => go(to), ms)); }; });

  // Screens 16.6 – 24 (DISC-171): Photo → Bank → Customer details → Pledging → Agreement & E-Mandate → Submitted → Your loans.
  const S16 = {
    ph: '16.6) KYC Verification Page Photo verification Mock', phFail: '16.6.1) KYC Verification Page Photo verification failed',
    bank: '16.7) KYC Verification Page Bank details', done: '16.8) KYC Verification Page KYC completed',
    cd: '17) Customer Details Page', pl: '18) Pledging of Mutual Fund Page', plOtp: '18.1) Pledging of Mutual Fund OTP popup', plDone: '18.2) Pledging of Mutual Fund Successfully pledged',
    ag: '19) Agreement and E-Mandate Page', agSigned: '19.1) Agreement and E-Mandate Page Loan Agreement signed', agFail: '19.2) Agreement and E-Mandate Page E-Mandate failed',
    sl: '20) Sanction Letter Page', es: '21) Loan Agreement e-Sign Page', esOtp: '21.1) Loan Agreement e-Sign OTP popup', esDone: '21.2) Loan Agreement e-Sign Signed Successfully', agDone: '21.3) Loan Agreement Signed Successfully',
    em: '22) E-Mandate Page', np: '22.1) E-Mandate NPCI Simulation Page', emDone: '22.2) E-Mandate Authenticated Successfully',
    sb: '23) Loan Application Submitted Page', yl: '24) Your Loans Page',
  };
  const KB = { bank: 'lamf.bank', profile: 'lamf.profile' };
  const NAV2 = {
    [S13.dg9]: { 'start-photo': S16.ph },
    [S16.ph]: { 'mock-success': S16.bank, 'mock-failure': S16.phFail },
    [S16.phFail]: { 'start-photo': S16.ph, 'view-details': S13.det, back: S13.sum },
    [S16.bank]: { 'view-details': S13.det, back: S13.sum },
    [S16.done]: { 'kyc-continue': S16.cd, 'view-details': S13.det, back: S13.sum },
    [S16.cd]: { 'view-details': S13.det, back: S16.done },
    [S16.pl]: { 'pledge-securities': S16.plOtp, 'view-securities': S13.det, back: S16.cd },
    [S16.plOtp]: { close: S16.pl },
    [S16.ag]: { 'sign-agreement': S16.sl },
    [S16.agSigned]: { 'setup-emandate': S16.em },
    [S16.agFail]: { 'setup-emandate': S16.em },
    [S16.es]: { 'sign-now': S16.esOtp },
    [S16.np]: { 'npci-accept': S16.emDone, 'npci-reject': S16.agFail },
    [S16.sb]: { 'view-loan': S16.yl },
  };
  const AUTO2 = [[S16.esDone, S16.agDone, 1500], [S16.emDone, S16.sb, 2000]];
  const countdown = (id, from, to) => {
    let left = from; const c = document.getElementById(id);
    const t = setInterval(() => { left -= 1; if (c) c.textContent = Math.max(left, 0); if (left <= 0) { clearInterval(t); go(to); } }, 1000);
    TIMERS.push(t);
  };
  const q1 = (s) => document.querySelector(s);
  { const prevSb = BEHAVIOUR[S16.sb]; BEHAVIOUR[S16.sb] = () => { if (prevSb) prevSb(); submitLanToLms(); }; }   // DISC-592

  // DISC-595: whichever UPI way is used, the prototype returns the same demo account (no bank or UPI service is called)
  const upiDone = () => {
    store.set(KB.bank, { holder: KYC_PROFILE.name, account: '50100987654321', ifsc: 'HDFC0001234', name: 'HDFC Bank', type: 'Savings' });
    go(S16.done);
  };
  // DISC-595: “Select UPI app” – the customer is taken to that app to approve the request. The prototype shows the redirect
  // and comes back verified (the same mock style as the MF Central and NPCI redirections).
  const upiRedirect = (app) => {
    if (document.querySelector('.upi-ov')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="overlay upi-ov"><div class="modal upi-mock">
      <span class="sim-tag">Prototype only · the real journey opens the app</span>
      <div class="upi-sp" aria-hidden="true"></div>
      <h3>Opening ${app}…</h3>
      <p>Approve the request in ${app} to share your bank details with Shriram Credit.</p>
    </div></div>`);
    const ov = document.querySelector('.upi-ov');
    TIMERS.push(setTimeout(() => {
      const m = ov.querySelector('.upi-mock');
      m.innerHTML = `<span class="sim-tag">Prototype only · the real journey opens the app</span>
        <div class="upi-ok" aria-hidden="true">✓</div><h3>Approved in ${app}</h3>
        <p>Your bank details have been shared. Taking you back to the application…</p>`;
      TIMERS.push(setTimeout(() => { ov.remove(); upiDone(); }, 1600));
    }, 2200));
  };
  // 16.7 Bank Details: manual entry (account + confirm, IFSC → bank / branch, type, holder) or UPI ID fetch
  BEHAVIOUR[S16.bank] = () => {
    const f = q1('.bk-form'); if (!f) return;
    const $ = (id) => f.querySelector('#' + id);
    const map = { acc: 'bk-acc', acc2: 'bk-acc2', ifsc: 'bk-ifsc', type: 'bk-type', holder: 'bk-holder', upi: 'bk-upi' };
    const err = (k, m) => { const e = f.querySelector(`[data-bk-err="${k}"]`); if (e) e.textContent = m || ''; if (map[k]) $(map[k]).classList.toggle('has-err', !!m); };
    let mode = 'manual', way = 'enter';
    const verifyBtn = f.querySelector('[data-cta="verify-bank"]');
    // DISC-595: the UPI option offers three ways – Enter UPI ID, Scan QR, Select UPI app (the app redirect does the verification itself)
    const syncWay = () => {
      f.querySelectorAll('[data-upi-way]').forEach((x) => x.classList.toggle('on', x.dataset.upiWay === way));
      f.querySelectorAll('.bk-way').forEach((p) => { p.hidden = p.dataset.way !== way; });
      verifyBtn.hidden = mode === 'upi' && way === 'app';
    };
    f.querySelectorAll('[data-upi-way]').forEach((b) => { b.onclick = () => { way = b.dataset.upiWay; err('upi', ''); syncWay(); }; });
    f.querySelectorAll('[data-upi-app]').forEach((b) => { b.onclick = () => upiRedirect(b.dataset.upiApp); });
    f.querySelectorAll('[data-bk]').forEach((b) => { b.onclick = () => {
      mode = b.dataset.bk;
      f.querySelectorAll('[data-bk]').forEach((x) => x.classList.toggle('on', x === b));
      f.querySelector('.bk-manual').hidden = mode !== 'manual';
      f.querySelector('.bk-upi').hidden = mode !== 'upi';
      syncWay();
    }; });
    ['bk-acc', 'bk-acc2'].forEach((id) => $(id).addEventListener('input', () => { $(id).value = $(id).value.replace(/\D/g, '').slice(0, 18); err(id === 'bk-acc' ? 'acc' : 'acc2', ''); }));
    $('bk-ifsc').addEventListener('input', () => {
      const v = $('bk-ifsc').value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11); $('bk-ifsc').value = v; err('ifsc', '');
      const ok = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v);
      $('bk-bank').value = ok ? (IFSC_BANKS[v.slice(0, 4)] || 'Bank (demo lookup)') : '';
      $('bk-branch').value = ok ? `Branch ${v.slice(5)} (demo)` : '';
    });
    $('bk-type').addEventListener('change', () => err('type', ''));
    $('bk-holder').addEventListener('input', () => { const h = $('bk-holder'); h.value = h.value.replace(/[^A-Za-z .]/g, ''); err('holder', ''); });
    $('bk-upi').addEventListener('input', () => err('upi', ''));
    f.querySelector('[data-cta="verify-bank"]').onclick = () => {
      if (mode === 'upi') {
        if (way === 'enter') {
          const u = $('bk-upi').value.trim();
          if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(u)) return err('upi', 'Please enter a valid UPI ID (e.g. name@okhdfcbank).');
        }
        return upiDone();   // DISC-595: Scan QR needs no field – the customer approves the request in the UPI app
      }
      const a = $('bk-acc').value, a2 = $('bk-acc2').value, ic = $('bk-ifsc').value, t = $('bk-type').value, h = $('bk-holder').value.trim();
      const e = {
        acc: !a ? 'Please enter your account number.' : a.length < 9 ? 'Account number must be 9 to 18 digits.' : '',
        acc2: !a2 ? 'Please confirm your account number.' : a2 !== a ? 'Account numbers do not match.' : '',
        ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ic) ? '' : 'Please enter a valid IFSC code (e.g. HDFC0001234).',
        type: t ? '' : 'Please select account type.',
        holder: h ? '' : 'Please enter the account holder name.',
      };
      Object.entries(e).forEach(([k, m]) => err(k, m));
      if (Object.values(e).some(Boolean)) return;
      store.set(KB.bank, { holder: h.toUpperCase(), account: a, ifsc: ic, name: $('bk-bank').value, type: t, logo: ic.startsWith('ICIC') ? 'funds/icici.png' : '' });
      go(S16.done);
    };
  };
  // 16.8 KYC complete: shows the bank account verified on 16.7
  BEHAVIOUR[S16.done] = () => {
    const b = store.get(KB.bank); if (!b) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = T.kyc({ email: 'done', aadhaar: 'done', photo: 'done', bank: b, cont: 'on' });
    q1('main.kyc-page').replaceWith(tmp.querySelector('main.kyc-page'));
  };

  // 17 Customer details: collapse / expand, required fields, Confirm and Continue
  BEHAVIOUR[S16.cd] = () => {
    document.querySelectorAll('[data-toggle]').forEach((b) => { b.onclick = () => b.closest('.cd-sec').classList.toggle('open'); });
    const err = (k, msg) => { const e = q1(`[data-err="${k}"]`); if (e) e.textContent = msg || ''; const f = q1(`.cd-in[data-k="${k}"]`); if (f) f.classList.toggle('has-err', !!msg); };
    document.querySelectorAll('.cd-in').forEach((f) => f.addEventListener(f.tagName === 'SELECT' ? 'change' : 'input', () => {
      if (f.tagName === 'INPUT') { const v = f.value.replace(/[^A-Za-z .&\-/]/g, ''); if (v !== f.value) { f.value = v; return err(f.dataset.k, 'Only letters, spaces and . & - / are allowed.'); } }
      err(f.dataset.k, '');
    }));
    document.querySelectorAll('.cd-chk input').forEach((c) => c.addEventListener('change', () => err('decl', '')));
    const occ = q1('.cd-in[data-k="occupation"]'), other = q1('[data-other-of="occupation"]');
    occ.addEventListener('change', () => { other.hidden = occ.value !== 'Other'; if (other.hidden) { other.querySelector('input').value = ''; err('occupationOther', ''); } });
    q1('[data-cta="confirm-continue"]').onclick = () => {
      let first = null;
      document.querySelectorAll('.cd-in').forEach((f) => {
        if (f.closest('[hidden]')) return;
        const label = f.closest('.cd-f').querySelector('.cd-l').firstChild.textContent.trim();
        const bad = !f.value.trim() ? (f.tagName === 'SELECT' ? `Please select ${label.replace(/\?$/, '').toLowerCase()}.` : f.dataset.k === 'occupationOther' ? 'Please specify your occupation.' : `Please enter ${label.toLowerCase()}.`) : '';
        err(f.dataset.k, bad); if (bad && !first) first = f;
      });
      const decl = [...document.querySelectorAll('.cd-chk input')].every((c) => c.checked);
      err('decl', decl ? '' : 'Please confirm both declarations to continue.');
      if (!decl && !first) first = q1('.cd-chk input');
      if (first) { first.closest('.cd-sec').classList.add('open'); first.scrollIntoView({ block: 'center' }); return; }
      const edits = {}; document.querySelectorAll('.cd-in').forEach((f) => { edits[f.dataset.k] = f.value.trim(); });
      store.set(KB.profile, edits);                        // used in the sanction letter and loan agreement
      go(S16.pl);
    };
  };

  // 18.1 Pledge OTP (demo OTP 000000) → 18.2 Successfully pledged → 3 s → 19
  BEHAVIOUR[S16.plOtp] = demoOtpScreen(joined('.m-plotp'), boxesOf('.m-plotp'), '.m-plotp [data-cta="submit-pledge-otp"]', S16.plDone);
  BEHAVIOUR[S16.plDone] = () => countdown('pl-count', 3, S16.ag);

  // 20 / 21 Sanction letter and loan agreement: full text filled with this application's details
  const docValues = () => {
    const p = { ...KYC_PROFILE, ...(store.get(KB.profile) || {}) }; const amt = APP.amount; const d = new Date(); const p2 = (n) => String(n).padStart(2, '0');
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
    return {
      NAME: p.name, ADDR1: p.addr1, ADDR2: p.addr2, ADDR3: p.addr3, CITY: p.city, DOB: p.dob, GENDER: p.gender,
      FATHER: p.father || '—', MOTHER: p.mother || '—', MOBILE: store.get(K.mobile) || CUSTOMER.mobile, EMAIL: CUSTOMER.email,
      PAN_MASK: 'XXXXX' + ((store.get(K.mobile + '.pan') || {}).pan || 'CBOPA8195B').slice(5), DATE_LONG: `${p2(d.getDate())} ${mon} ${d.getFullYear()}`,
      DATE: `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`, PURPOSE: p.purpose || '—', OCCUPATION: p.occupation === 'Other' ? (p.occupationOther || 'Other') : (p.occupation || '—'),
      SOURCE: p.source || '—', INCOME: p.income || '—', LAKHS: (amt / 100000).toFixed(2), AMOUNT_WORDS: inWords(amt), AMOUNT: String(amt),
      DUE: ((amt * 0.105) / 12).toFixed(2), FEE: String(Math.round(amt * 0.005)),
    };
  };
  const loadDoc = () => {
    const el = q1('[data-doc]'); if (!el) return;
    const v = docValues();
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    fetch(`assets/docs/${el.dataset.doc}.txt`).then((r) => r.text()).then((t) => {
      el.innerHTML = esc(t)
        .replace(/\{\{(\w+)\}\}/g, (m, k) => `<b>${esc(String(v[k] ?? ''))}</b>`)
        .replace(/^(SHRIRAM CREDIT COMPANY LIMITED ?)$/gm, '<span class="doc-foot">$1</span>');
    }).catch(() => { el.textContent = 'The document could not be loaded.'; });
  };
  BEHAVIOUR[S16.sl] = () => {
    loadDoc();
    const chk = q1('#sl-accept'), btn = q1('[data-cta="sanction-submit"]');
    chk.addEventListener('change', () => { btn.disabled = !chk.checked; });
    btn.onclick = () => { if (chk.checked) go(S16.es); };
  };
  BEHAVIOUR[S16.es] = () => {
    loadDoc();
    const chk = q1('#dg-accept'), btn = q1('[data-cta="sign-now"]');
    chk.addEventListener('change', () => { btn.disabled = !chk.checked; });
  };
  BEHAVIOUR[S16.esOtp] = () => {
    loadDoc();
    const aad = q1('#dg-aadhaar'), boxes = [...document.querySelectorAll('.dg-boxes input')];
    const aErr = (m) => { q1('#dg-aadhaar-err').textContent = m || ''; aad.classList.toggle('has-err', !!m); };
    const oErr = (m) => { q1('#dg-otp-err').textContent = m || ''; boxes.forEach((b) => b.classList.toggle('has-err', !!m)); };
    aad.addEventListener('input', () => { aad.value = aad.value.replace(/\D/g, '').slice(0, 16); aErr(''); });
    boxes.forEach((b) => b.addEventListener('input', () => { b.value = b.value.replace(/\D/g, ''); oErr(''); }));
    q1('[data-cta="esign-submit-otp"]').onclick = () => {
      const a = aad.value, v = boxes.map((b) => b.value).join('');
      const ae = !a ? 'Please enter your Aadhaar number or VID.' : (a.length === 12 || a.length === 16) ? '' : 'Aadhaar number must be 12 digits or VID 16 digits.';
      const oe = v.length !== 6 ? 'Please enter the 6-digit OTP.' : v !== OTP_RULES.demoOtp ? 'The OTP you entered is incorrect. Please try again.' : '';
      aErr(ae); oErr(oe);
      if (ae || oe) { if (oe && v.length === 6) boxes.forEach((b) => { b.value = ''; }); return; }
      go(S16.esDone);
    };
  };
  BEHAVIOUR[S16.agDone] = () => countdown('ag-count', 3, S16.agSigned);

  // 22 E-Mandate: bank verified on 16.7, show / hide account number, consent → Submit → NPCI simulation
  BEHAVIOUR[S16.em] = () => {
    const b = store.get(KB.bank);
    if (b) { const tmp = document.createElement('div'); tmp.innerHTML = T.emandate(b); q1('main.em-bg').replaceWith(tmp.querySelector('main.em-bg')); }
    document.querySelectorAll('.em-mode input').forEach((r) => r.addEventListener('change', () => {
      document.querySelectorAll('.em-mode').forEach((m) => m.classList.toggle('on', m.querySelector('input').checked));
    }));
    const acc = q1('#em-acc'), masked = acc.textContent;
    q1('[data-cta="em-eye"]').onclick = () => { acc.textContent = acc.textContent === masked ? acc.dataset.full.replace(/(\d{4})(?=\d)/g, '$1 ') : masked; };
    const chk = q1('#em-accept'), btn = q1('[data-cta="em-submit"]');
    chk.addEventListener('change', () => { btn.disabled = !chk.checked; });
    btn.onclick = () => { if (chk.checked) go(S16.np); };
  };
  BEHAVIOUR[S16.np] = () => {
    const d = new Date(); const p2 = (n) => String(n).padStart(2, '0');
    const rand = Array.from({ length: 13 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
    q1('#np-txn').textContent = `MMI${String(d.getFullYear()).slice(2)}${p2(d.getMonth() + 1)}${p2(d.getDate())}${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}${rand}`;
  };

  Object.entries(NAV2).forEach(([scr, map]) => {
    const prev = BEHAVIOUR[scr];
    BEHAVIOUR[scr] = () => {
      if (prev) prev();
      Object.entries(map).forEach(([cta, to]) => {
        const els = cta === 'close' ? document.querySelectorAll('.overlay .close') : document.querySelectorAll(`[data-cta="${cta}"]`);
        els.forEach((el) => { el.style.cursor = 'pointer'; el.onclick = (e) => { e.preventDefault(); go(to); }; });
      });
    };
  });
  AUTO2.forEach(([from, to, ms]) => { const prev = BEHAVIOUR[from]; BEHAVIOUR[from] = () => { if (prev) prev(); TIMERS.push(setTimeout(() => go(to), ms)); }; });

  function wireBehaviour() {
    const fn = BEHAVIOUR[currentScreen()];
    if (fn) fn();
  }

  function wireFlow() {
    const rules = FLOW[currentScreen()] || {};
    document.querySelectorAll('[data-cta]').forEach((el) => {
      const target = rules[el.dataset.cta];
      if (!target) return;
      el.classList.add('is-live');
      el.addEventListener('click', (e) => { e.preventDefault(); location.href = href(target); });
    });
  }


  /* Screens 16.5.1 – 16.5.6 imitate DigiLocker / Digio pages. On any host other than
     localhost (e.g. the cloud copy) they carry a visible "simulated" strip so nobody can
     mistake them for the real service. Local screenshots stay untouched. */
  const SIMULATED = [
    '16.5.1) KYC Verification Page Aadhar verification',
    '16.5.2) KYC Verification Page Aadhar verification Enter aadhar',
    '16.5.3) KYC Verification Page Aadhar verification Enter aadhar OTP',
    '16.5.4) KYC Verification Page Aadhar verification Enter PIN',
    '16.5.4.1) KYC Verification Page Aadhar verification DigiLocker consent',
    '16.5.4.2) KYC Verification Page Aadhar verification DigiLocker processing',
    '16.5.4.3) KYC Verification Page Aadhar verification DigiLocker redirecting to requester',
    '16.5.4.4) KYC Verification Page Aadhar verification redirecting from DigiLocker to Digio',
    '16.5.5) KYC Verification Page Aadhar verification Fetching',
    '16.5.6) KYC Verification Page Aadhar verification process done in digilocker yet to redirect to los',
  ];
  function simulationNotice() {
    const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);
    if (local || !SIMULATED.includes(currentScreen())) return;
    const el = document.createElement('div');
    el.className = 'sim-notice';
    el.textContent = 'SIMULATED SCREEN — Shriram Credit LAMF prototype. This is not DigiLocker or Digio. Do not enter real Aadhaar, OTP or PIN details; nothing entered here is sent anywhere.';
    document.body.prepend(el);
    document.body.classList.add('has-sim-notice');
  }

  /* ---------------- Dev navigator ---------------- */
  // Go to PRD (DISC-153): each screen opens its own row in the PRD; screens without a row yet open the PRD at the top.
  const PRD_ROW = { '01': '1', '02': '2', '03': '3', '04': '4', '05': '5', '06': '7', '07': '7', '07.1': '7.1', '07.2': '8', '07.3': '9', '07.4': '10', '07.5': '11', '08': '12', '09': '13', '10': '14', '11': '15', '12': '16', '12.1.1': '16.1', '12.1.2': '16.1', '12.1.3': '16.1', '12.2': '16', '13.1': '17.1', '13.2': '17', '13.3': '17.2', '13.4': '17.3', '13.5': '17.4', '13.6': '17.5', '14': '18', '16.1': '19', '16.2': '19.1', '16.3': '19.2', '16.4': '19.3', '16.5.1': '19.4', '16.5.2': '19.5', '16.5.3': '19.6', '16.5.4': '19.7', '16.5.5': '19.8', '16.5.6': '19.9', '16.5.7': '19.10', '16.5.8': '19.11', '16.5.9': '19.12' };
  const prdHref = (screen) => {
    const BY_NAME = { '12.2) Refresh portfolio': '16.2', '12.2) Curated offers page for dorpoff view': '16.3' };   // two screens share 12.2
    const row = BY_NAME[screen] || PRD_ROW[(String(screen).match(/^([\d.]+)\)/) || [])[1]];
    if (SPA()) return '#PRD' + (row ? '/sl-' + row : '');
    return 'SCCL_LAMF_LOS_PRD.html' + (row ? '#sl-' + row : '');
  };

  function devnav() {
    const cur = SPA() ? decodeURIComponent(location.hash.replace(/^#/, '')) : decodeURIComponent(location.pathname.split('/').pop()).replace(/\.html$/, '');
    const k = SCREENS.indexOf(cur);
    const el = document.createElement('div');
    el.id = 'devnav';
    el.innerHTML = `
      <div class="list">${SCREENS.map((s, j) => `<a href="${href(s)}" class="${j === k ? 'on' : ''}">${s}</a>`).join('')}</div>
      <div class="bar">
        ${k > 0 ? `<a href="${href(SCREENS[k - 1])}" title="Previous screen">‹ Prev</a>` : ''}
        <button class="cur" title="All screens">☰ ${k >= 0 ? SCREENS[k] : 'Screens'}</button>
        ${k >= 0 && k < SCREENS.length - 1 ? `<a href="${href(SCREENS[k + 1])}" title="Next screen">Next ›</a>` : ''}
        <a class="to-prd" href="${prdHref(cur)}" target="_blank" rel="noopener" title="Open this screen's row in the PRD">Go to PRD ↗</a>
      </div>`;
    el.querySelector('.cur').onclick = () => el.classList.toggle('open');
    document.body.appendChild(el);
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight' && k < SCREENS.length - 1) location.href = href(SCREENS[k + 1]);
      if (e.key === 'ArrowLeft' && k > 0) location.href = href(SCREENS[k - 1]);
    });
  }

  /* DISC-552: Work in progress – a click on a link / button / CTA that has no action of its own (no listener, no onclick,
     no real href, not a form control) opens wip.html with the CTA name and the screen. Prototype tools are excluded. */
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button) return;
    const t = e.target;
    if (!(t instanceof Element) || t.closest('#devnav, #rv-root, .rv-mark, .sim-notice, .pan-mock-ov')) return;
    const el = t.closest('a, button, [data-cta], [role="button"], .btn');
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    for (let n = t; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (n.__lamfClick || n.onclick) return;
      if (n.matches('input, select, textarea, label, summary, details, option')) return;
      if (n.matches('button[type="submit"], button:not([type]), input[type="submit"]') && n.form) return;   // DISC-579: a submit button inside a form submits it (e.g. LMS Login – Send OTP)
      if (n.tagName === 'A') { const h = n.getAttribute('href'); if (h && h !== '#' && !/^javascript:/i.test(h)) return; }
    }
    e.preventDefault();
    const name = (el.textContent || el.getAttribute('aria-label') || el.title || '').trim().replace(/\s+/g, ' ').slice(0, 80) || 'This button';
    location.href = 'wip.html?p=' + encodeURIComponent(name) + '&s=' + encodeURIComponent(currentScreen());
  });

  /* ---------------- Render ---------------- */
  const TIMERS = [];
  function render(html, opts = {}) {
    TIMERS.splice(0).forEach(clearInterval);       // stop timers from the previous screen
    document.body.className = '';
    document.body.innerHTML = html;
    if (opts.bodyClass) document.body.classList.add(opts.bodyClass);
    // OTP boxes: auto-advance (DISC-623: the old .dl-pin boxes are gone – the Meri Pehchaan PIN is a single field)
    document.querySelectorAll('.otp input').forEach((inp, idx, all) => {
      inp.addEventListener('input', () => { if (inp.value && all[idx + 1]) all[idx + 1].focus(); });
    });
    if (opts.scroll) requestAnimationFrame(() => window.scrollTo(0, opts.scroll === 'bottom' ? document.body.scrollHeight : opts.scroll));
    wireFlow();
    wireBehaviour();
    document.querySelectorAll('[data-logout]').forEach((a) => { a.onclick = () => go('01) LAMF Landing Page'); });   // logout ends the journey
    // landing header: call icon opens the two numbers in separate cards; outside click or Esc closes it (DISC-311)
    document.querySelectorAll('[data-call]').forEach((btn) => {
      const pop = btn.nextElementSibling;
      const show = (on) => { pop.hidden = !on; btn.setAttribute('aria-expanded', on); btn.classList.toggle('on', on); };
      btn.onclick = (e) => { e.stopPropagation(); show(pop.hidden); };
      document.addEventListener('click', (e) => { if (!pop.hidden && !pop.contains(e.target)) show(false); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') show(false); });
    });
    wireCq();   // DISC-621: the “?” calculation explainers (bound directly so the WIP guard of DISC-552 lets them through)
    document.querySelectorAll('[data-credit]').forEach((a) => { a.onclick = creditPopup; });
    document.querySelectorAll('[data-profile]').forEach((a) => { a.onclick = profilePopup; });
    if (opts.scrollTo) requestAnimationFrame(() => { const t = document.querySelector(opts.scrollTo); if (t) window.scrollTo(0, t.getBoundingClientRect().top + scrollY - (opts.offset || 0)); });
    // Popup open → freeze the page behind it (only the popup scrolls).
    // DISC-611: a dim-only overlay (.overlay.dim – the location message) is the exception: it just greys the page
    // out and blocks clicks, the page behind it still scrolls.
    const hasPopup = !!document.querySelector('.overlay:not(.dim)');
    document.body.classList.toggle('modal-open', hasPopup);
    document.documentElement.classList.toggle('modal-open', hasPopup);
    simulationNotice();
    devnav();
  }

  /* Cloud copy only: show the generated PRD document as a route on the same page */
  function renderPRD(bodyHtml) {
    TIMERS.splice(0).forEach(clearInterval);
    document.body.className = 'prd';
    document.body.innerHTML = bodyHtml;
    devnav();
  }

  // DISC-627: the revamped journey (assets/revamp.js) builds its own screens from the same data and chrome
  window.LAMF = { BANK_DEMO, T, render, renderPRD, withModal, loader, SEL_DEFAULT, SCREENS, FLOW, BEHAVIOUR, OTP_RULES, OTP_ERR, MOBILE_ERR, FUNDS, F, PORTFOLIO, CUSTOMER,
    header, img, rs, inr, AMT, UNITS, LIMIT, ICON, go, store, K, processingFee, logoLink };
})();
