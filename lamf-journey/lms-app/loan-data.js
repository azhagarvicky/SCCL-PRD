/* LMS prototype – sample loans for Loans → Active and the loan page (DISC-538, DISC-539). SAMPLE data only:
   no real customer names, PANs, mail IDs or phone numbers. Source file. */
window.LMS_LOAN = (function () {
  var PROD = { LAMF20261102: 'LAMF_UAT_SCCL_LOC', LAMF20261101: 'LAMF_UAT_NOV_2026_SCCL_MULTIPLE' };
  // LAN, product, client, PAN, sanction, start (DD/MM/YYYY), LSP, credit score
  var L = [
    ['SCCLMF20261100043', 'LAMF20261102', 'Ravi Kumar Sample', 'ABCPK1234A', 1200000, '26/11/2026', 'SCCL LOS', 767],
    ['SCCLMF20261100042', 'LAMF20261102', 'Priya Test Narayanan', 'BCDPN2345B', 500000, '25/11/2026', 'SCCL LOS', 781],
    ['SCCLMF20261100041', 'LAMF20261102', 'Arun Demo', 'CDEPA3456C', 150000, '24/11/2026', 'Quicklend', 742],
    ['SCCLMF20261100040', 'LAMF20261101', 'Meena Sample Raj', 'DEFPM4567D', 300000, '21/11/2026', 'LARK', 803],
    ['SCCLMF20261100039', 'LAMF20261101', 'Karthik Test', 'EFGPK5678E', 1000000, '18/11/2026', 'Liquify', 755],
    ['SCCLMF20261100038', 'LAMF20261102', 'Divya Demo Iyer', 'FGHPD6789F', 75000, '14/11/2026', 'SCCL LOS', 790],
    ['SCCLMF20261100037', 'LAMF20261101', 'Suresh Sample', 'GHIPS7890G', 400000, '10/11/2026', 'Forward Wealth', 736],
    ['SCCLMF20261100036', 'LAMF20261101', 'Lakshmi Test Devi', 'HIJPL8901H', 250000, '05/11/2026', 'Test', 812]
  ];
  function inr(n, dec) {   // Indian grouping: ₹12,00,000 / ₹1,178.82
    var neg = n < 0, x = Math.abs(n), s = dec ? x.toFixed(dec === true ? 2 : dec) : String(Math.round(x)), p = s.split('.'), i = p[0], last = i.slice(-3), rest = i.slice(0, -3);
    if (rest) last = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last;
    return '₹' + (neg ? '-' : '') + last + (p[1] ? '.' + p[1] : '');
  }
  function endDate(d, months) {   // start + tenure, minus one day
    var a = d.split('/'), t = new Date(+a[2], +a[1] - 1 + months, +a[0] - 1), z = function (v) { return (v < 10 ? '0' : '') + v; };
    return z(t.getDate()) + '/' + z(t.getMonth() + 1) + '/' + t.getFullYear();
  }
  var TENURE = 48;
  // DISC-541: sample mutual fund schemes (names / ISINs are SAMPLE, not real funds) and pseudo-random UTRs
  var SCH = [['Sample Corporate Bond Fund - Growth - Direct Plan', 'INF000S01AB1', 4185.8297], ['Sample Liquid Fund - Growth - Direct Plan', 'INF000S02CD2', 3012.4410],
             ['Sample Banking & PSU Debt Fund - Growth - Direct Plan', 'INF000S03EF3', 2264.1078], ['Sample Gilt Fund - Growth - Direct Plan', 'INF000S04GH4', 98.6612]];
  function rnd(seed) { var x = seed % 2147483647; return function () { x = x * 16807 % 2147483647; return x / 2147483647; }; }
  function utr(r) { var c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz0123456789', o = ''; for (var i = 0; i < 8; i++) o += c[Math.floor(r() * c.length)]; return 'SIM-UTR-' + o; }
  function get(r) {
    var fee = Math.round(r[4] * 0.008), gst = Math.round(fee * 0.18), first = r[2].split(' ')[0].toLowerCase(), n = +r[0].slice(-2), R = rnd(n * 7919 + 13);
    // collateral: total value pledged = sanction ÷ 75% LTV (plus paise); one scheme, or two (60 / 40) for every third loan
    var mv = r[4] / 0.75 + Math.round(R() * 50000) / 10000, parts = n % 3 ? [1] : [0.6, 0.4], hold = parts.map(function (p, k) {
      var sc = SCH[(n + k) % SCH.length], v = Math.round(mv * p * 10000) / 10000;
      return { scheme: sc[0], isin: sc[1], nav: sc[2], navPledge: Math.round(sc[2] * 100) / 100, ltv: 75, folio: String(10000000 + Math.floor(R() * 89999999)), value: v, units: Math.round(v / sc[2] * 1000) / 1000, status: 'SUCCESS' };
    });
    // disbursement requests: 1 – 3, each a quarter of the sanction, status Initiated (not yet disbursed – Disbursed Amount stays ₹0)
    var disb = []; for (var k = 0; k < n % 3 + 1; k++) disb.push({ amount: Math.round(r[4] / 4), utr: utr(R), status: 'Initiated' });
    return { lan: r[0], product: r[1], productName: PROD[r[1]] || r[1], client: r[2], pan: r[3], sanction: r[4], start: r[5], lsp: r[6], score: r[7],
      end: endDate(r[5], TENURE), tenure: TENURE, roi: '10.5%', fee: fee, gst: gst, pf: fee + gst,
      mail: first + '.sample@example.com', phone: '+9198765' + r[0].slice(-5),
      pledged: mv, dp: mv * 0.75, hold: hold, disb: disb, navAsOf: '28-11-2026 08:01',
      // DISC-542: collateral history – one Pledge transaction on the application start date (sample time); id used in the details link
      // DISC-543: KYC (sample) and the charge postings of Part-A (they add up to the Processing Fee shown on the Overview)
      kyc: { id: r[2][0].toUpperCase() + '0000000' + r[0].slice(-2), dob: ['10/07/1990', '22/03/1987', '05/12/1994', '18/09/1982'][n % 4], gender: /Priya|Meena|Divya|Lakshmi/.test(r[2]) ? 'Female' : 'Male',
        aadhaar: 'xxxxxxxx' + (1000 + n * 37 % 9000), purpose: ['Home Renovation', 'Education', 'Business Expansion', 'Medical'][n % 4],
        cur: n + '/12, Sample Street, Sample Nagar, Chennai, Tamil Nadu - 600001', perm: n + '/12, Sample Street, Sample Nagar, Chennai, Tamil Nadu - 600001',
        father: 'Sample Father', mother: 'Sample Mother', qual: ['High School', 'Graduate', 'Post Graduate'][n % 3], occ: ['Salaried', 'Self Employed', 'Business'][n % 3],
        nature: ['Agriculture', 'IT Services', 'Manufacturing', 'Retail'][n % 4], income: ['Up to Rs. 5 Lakhs', 'Rs. 5 - 10 Lakhs', 'Above Rs. 10 Lakhs'][n % 3],
        dep: 'No', match: 100, pep: 'No', fatca: 'Yes' },
      // DISC-544: Liveness Check – Photo and Bank Details (sample); mandate amount = 2 × sanction (product “2 time(s) of Sanction amount”)
      live: { face: 80 + n % 15, score: (95 + (n % 7) / 2.13).toFixed(2), otp: 'SUCCESS', loc: 'Tamil Nadu, 6000' + (10 + n % 80), lat: (13 + (n % 9) / 100).toFixed(4), lng: (80.2 + (n % 7) / 100).toFixed(4),
        at: r[5].replace(/\//g, '-') + ' 21:33:0' + (n % 10) },
      bank: { name: 'Sample Bank', holder: r[2], acc: '5010' + r[0].slice(-8), ifsc: 'SMPL000' + r[0].slice(-4), type: 'SAVINGS', branch: 'SAMPLE BRANCH',
        emandate: 'ENA' + r[5].split('/').reverse().join('').slice(2) + utr(R).slice(8) + utr(R).slice(8) + utr(R).slice(8), start: r[5].replace(/\//g, '-'),
        end: r[5].replace(/\//g, '-').replace(/\d{4}$/, function (y) { return +y + TENURE / 12; }), mandate: 2 * r[4], match: 100 },
      post: [['Loan Charges against PLEDGE', 531], ['Opening Balance', 0], ['Loan Schedule Approval Posting of One Time Charges against PROCESSING FEE', fee + gst - 885],
             ['Loan Charges against STAMP DUTY', 236], ['Loan Charges against COLLATERAL RELEASE', 118]],
      txns: [{ id: utr(R).slice(8) + utr(R).slice(8, 10), type: 'Pledge', date: r[5], time: (1 + n % 11) + ':' + (10 + n) + ':00', ampm: 'PM', status: 'Success' }] };
  }
  // DISC-546: clients – everyone with a loan above, plus sample clients without a loan (only name, PAN, date of birth – as UAT)
  var NOLOAN = [['S000000061', 'SAMPLE', 'CLIENT ONE', 'KLMPS1111K', '04/09/1999'], ['M000000005', 'MOCK', 'TEST FULL NAME', 'LMNPM2222L', '12/01/1992'],
    ['T000000058', 'Test', 'Client Two', 'MNOPT3333M', '23/06/1988'], ['M000000004', 'MOCK', 'TEST FULL NAME', 'NOPQM4444N', '30/10/1995']];
  function clients() {
    // DISC-555: clients created by the LOS journey (Curated Offers page reached) come first, newest on top – Name, PAN, DOB only
    var los = []; try { los = JSON.parse(localStorage.getItem('lms-los-clients')) || []; } catch (e) {}
    var out = los.map(function (c) { return { id: c.id, first: c.first, last: c.last, pan: c.pan, dob: c.dob, loans: [], fromLos: true }; })
      .concat(NOLOAN.map(function (c) { return { id: c[0], first: c[1], last: c[2], pan: c[3], dob: c[4], loans: [] }; }));
    L.map(get).forEach(function (d) {
      var p = d.client.split(' ');
      out.push({ id: d.kyc.id, first: p[0], last: p.slice(1).join(' '), pan: d.pan, dob: d.kyc.dob, mail: d.mail, phone: d.phone, aadhaar: d.kyc.aadhaar,
        father: d.kyc.father, mother: d.kyc.mother, score: d.score, loans: [d], bank: d.bank,
        // sample draft applications of the same client (UAT lists Draft and Active loans together); every 4th client has two
        drafts: +d.lan.slice(-2) % 4 === 3 ? [{ lan: 'SCCLMF2026110' + ('000' + (60 + +d.lan.slice(-2))).slice(-4), product: d.product, sanction: 0 }, { lan: 'SCCLMF2026110' + ('000' + (70 + +d.lan.slice(-2))).slice(-4), product: d.product, sanction: 2000000 }] : [] });
    });
    return out;
  }
  return { inr: inr, clients: clients, client: function (id) { return clients().filter(function (c) { return c.id === id; })[0] || null; }, all: function () { return L.map(get); }, find: function (lan) { for (var i = 0; i < L.length; i++) if (L[i][0] === lan) return get(L[i]); return null; } };
})();
