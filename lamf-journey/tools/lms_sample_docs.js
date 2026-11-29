// LMS prototype – SAMPLE loan documents for the loan page → Documents tab (DISC-544).
// Every file is a made-up sample (no real Aadhaar, PAN, photo, address or bank data). Writes lamf-journey/lms-app/docs/*
// Run from the repository root:  node lamf-journey/tools/lms_sample_docs.js   (needs ffmpeg, pdftoppm and ImageMagick for the video and thumbnails)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const OUT = path.join(__dirname, '..', 'lms-app', 'docs');
fs.mkdirSync(OUT, { recursive: true });
const CSS = 'body{font-family:Times New Roman,serif;font-size:11px;margin:28px 34px;color:#111}h1{font-size:15px;text-align:center;margin:0 0 10px}h2{font-size:12px;margin:14px 0 6px}' +
  'table{border-collapse:collapse;width:100%}td{border:1px solid #333;padding:4px 6px;vertical-align:top}.ph{width:110px;height:130px;background:#d9dde3;display:flex;align-items:center;justify-content:center;color:#555;font:600 11px Arial}' +
  '.wm{position:fixed;top:40%;left:12%;font:700 64px Arial;color:rgba(200,0,0,.12);transform:rotate(-28deg)}p{line-height:1.5;margin:0 0 8px;text-align:justify}.c{text-align:center}';
const WM = '<div class="wm">SAMPLE DOCUMENT</div>';
const DOCS = {
  'aadhaar.pdf': `<h1>e-Aadhaar (SAMPLE)</h1><table><tr><td>Masked Aadhaar number</td><td colspan=2 class=c><b>XXXXXXXX0000</b></td></tr>
    <tr><td>Name</td><td>Sample Customer</td><td rowspan=6><div class=ph>PHOTO</div></td></tr><tr><td>Date of Birth</td><td>01-01-1990</td></tr><tr><td>Gender</td><td>Male</td></tr>
    <tr><td>c/o, s/o</td><td>S/O Sample Father</td></tr><tr><td>Address</td><td>12, Sample Street, Sample Nagar, Chennai, Tamil Nadu - 600001</td></tr><tr><td>Landmark</td><td>Near Sample Park</td></tr></table>
    <p style="margin-top:14px">This is a sample document for the LMS prototype. It is not an Aadhaar.</p>`,
  'pan.pdf': `<h1>PAN Verification Record (SAMPLE)</h1><table><tr><td><b>NAME</b></td><td>SAMPLE CUSTOMER</td></tr><tr><td><b>PAN</b></td><td>ABCPS0000A</td></tr><tr><td><b>GENDER</b></td><td>MALE</td></tr>
    <tr><td><b>DATE OF BIRTH</b></td><td>01-01-1990</td></tr><tr><td><b>VERIFIED ON</b></td><td>DD/MM/YYYY HH:MM:SS</td></tr></table>
    <p style="margin-top:14px">[QR] &nbsp; Issued through DigiLocker (sample) &nbsp; Digitally signed on DD/MM/YYYY (sample)</p><p>This is a sample document for the LMS prototype. It is not a PAN record.</p>`,
  'sanction_letter.pdf': `<p>Date: DD/MM/YYYY</p><p>Customer ID : <b>A0000000NN</b></p><p>Dear Sir/Madam,</p><p class=c><b><u>Reg: Your request for Financial Assistance of ₹ X,XX,XXX</u></b></p>
    <p>We are pleased to inform you that based on your online loan application, we are offering you an in-principle e-Sanction of loan against Mutual funds of ₹ X,XX,XXX for the purpose of “Sample Purpose” as per the terms and conditions given in Key Fact Statement (KFS). This credit facility will be available to you on execution of all the necessary documents and collateral pledge/lien mark in favor of SHRIRAM CREDIT COMPANY LIMITED.</p>
    <p>In case of any clarification, please do not hesitate to contact us.</p><p>Thank you, and we assure you of our best services at all times.</p><p>Yours faithfully,</p><p style="margin-top:30px">(Sample sanction letter for the LMS prototype)</p>`,
  'agreement.pdf': `<h1>LOAN AGREEMENT (SAMPLE)</h1><p>This Agreement is made between the Borrower named in the Schedule (the “Borrower”) and SHRIRAM CREDIT COMPANY LIMITED (“SCCL” or the “Lender”).</p>
    <p>WHEREAS the Borrower being in need of funds has approached SCCL for a loan of ₹ X,XX,XXX (the “Loan Facility”); AND WHEREAS the Borrower has submitted the signed Loan Application Form; AND WHEREAS SCCL has agreed to grant a loan to the Borrower as per the following terms and conditions.</p>
    <p>NOW THEREFORE THIS AGREEMENT WITNESSETH THAT:</p><h2>1. DEFINITIONS AND INTERPRETATION</h2><p>Sample clause text for the LMS prototype. The real agreement is not reproduced here.</p>`,
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [f, body] of Object.entries(DOCS)) {
    await p.setContent(`<html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${WM}${body}</body></html>`);
    await p.pdf({ path: path.join(OUT, f), format: 'A4' });
    execSync(`pdftoppm -png -r 60 -f 1 -l 1 -singlefile "${path.join(OUT, f)}" "${path.join(OUT, 'thumb-' + f.replace('.pdf', ''))}"`);
  }
  // profile photo and liveness photo: grey silhouettes marked SAMPLE
  const pic = async (f, w, h, bg) => {
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;background:${bg};display:flex;align-items:flex-end;justify-content:center;overflow:hidden;font-family:Arial">
      <svg viewBox="0 0 100 100" style="width:${Math.min(w, h) * 0.8}px"><circle cx="50" cy="36" r="20" fill="#8a919c"/><path d="M10 100c0-24 18-38 40-38s40 14 40 38z" fill="#8a919c"/></svg>
      <div style="position:absolute;top:8px;left:8px;font:700 ${Math.round(w / 14)}px Arial;color:#fff;background:rgba(0,0,0,.35);padding:2px 6px">SAMPLE</div></body></html>`);
    await p.screenshot({ path: path.join(OUT, f) });
  };
  await pic('profile.png', 200, 240, '#e6e8ec'); await pic('photo_verification.png', 640, 480, '#cfe8c8');
  await b.close();
  // 3-second sample liveness video
  execSync(`ffmpeg -y -loglevel error -loop 1 -i "${path.join(OUT, 'photo_verification.png')}" -t 3 -c:v libvpx-vp9 -b:v 200k -pix_fmt yuv420p "${path.join(OUT, 'photo_verification.webm')}"`);
  console.log(fs.readdirSync(OUT).join(' '));
})();
