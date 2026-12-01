/* LMS prototype – DRAFT loans (DISC-574). Source file. SAMPLE data only: no real customer names, PANs, mail IDs or phone numbers.
   A draft LAN reaches the LMS when the LOS customer clicks Continue on 14) Loan Application Summary (→ 16.1 KYC Verification):
   the LOS creates the LAN when Start Application is clicked on 12) Curated Offers but keeps it in the LOS until then.
   What the LMS has at this stage (owner, 29-11-2026): Overview – LSP, Deduction Date, Repayment Type, Disbursement Type, Rate of Interest,
   Product Name, Application Start Date, client name / PAN / mail / contact number / credit score and the KFS charges; KYC – Client Name,
   Client Id, PAN, Date of Birth only; Audit – the charges set on the LAN, initiated by “SCCL LOS”. Everything else is “-” / empty.
   LOS-created drafts come from this browser's localStorage 'lms-los-drafts' (written by assets/lamf.js); the sample drafts are listed after them. */
/* DISC-592: also SUBMITTED LANs (status 'Submitted', set by LOS 23) – Loans → Submitted and Approvals. */
window.LMS_DRAFT = (function () {
  var PROD = { LAMF20261102: 'LAMF_UAT_SCCL_LOC', LAMF20261101: 'LAMF_UAT_NOV_2026_SCCL_MULTIPLE' };
  // Charges a LAN gets from its product (Renewal, Bounce, Bank mandate swap, Penal %, Liquidation %, Foreclosure %) and the fixed LAN charges
  var CH = { ren: 999, bou: 100, bms: 250, pen: 36, liq: 0, pre: 0, lienM: 450, lienR: 100, stamp: 200, inv: 0, amc: 0 };
  function mk(lan, prod, id, name, pan, dob, mobile, score, gen, at, sanction) {
    return { lan: lan, product: prod, productName: PROD[prod], client: { id: id, name: name, pan: pan, dob: dob }, mobile: mobile, mail: '', score: score,
      roi: '10.5%', disb: 'Revolving', rep: 'Interest Only', ded: '5th, Monthly', sanction: sanction || 0, gen: gen, at: at, lsp: 'SCCL LOS', ch: CH, sample: true };
  }
  var SAMPLE = [
    mk('SCCLMF20261100045', 'LAMF20261102', 'R000000071', 'Ravi Sample Kumar', 'ABCPR1111A', '12/03/1988', '9800000011', 767, '29/11/2026', '18:22:13'),
    mk('SCCLMF20261100044', 'LAMF20261102', 'M000000072', 'Meera Test Devi', 'BCDPM2222B', '05/09/1991', '9800000012', 781, '29/11/2026', '17:48:02'),
    mk('SCCLMF20261100035', 'LAMF20261101', 'A000000073', 'Anand Demo', 'CDEPA3333C', '21/01/1985', '9800000013', 742, '26/11/2026', '11:05:40', 2000000),
    Object.assign(mk('SCCLMF20261100034', 'LAMF20261102', 'K000000074', 'Kavya Sample Rao', 'DEFPK4444D', '14/02/1990', '9800000014', 788, '25/11/2026', '10:12:05', 1500000),
      { status: 'Submitted', subDate: '25/11/2026', subAt: '16:40:22' })   // DISC-592 sample SUBMITTED LAN
  ];
  function los() { try { return JSON.parse(localStorage.getItem('lms-los-drafts')) || []; } catch (e) { return []; } }
  function all() { var l = los(); return l.concat(SAMPLE.filter(function (s) { return !l.some(function (x) { return x.lan === s.lan; }); })); }
  function find(lan) { return all().filter(function (d) { return d.lan === lan; })[0]; }
  // DISC-592: a LAN is DRAFT until the customer submits it on LOS 23 – then SUBMITTED (Loans → Submitted, Approvals → Loan account opening)
  function st(d) { return d.status === 'Submitted' ? 'Submitted' : 'Draft'; }
  function drafts() { return all().filter(function (d) { return st(d) === 'Draft'; }); }
  function submitted() { return all().filter(function (d) { return st(d) === 'Submitted'; }); }
  return { all: all, find: find, drafts: drafts, submitted: submitted, status: st, CH: CH };
})();
