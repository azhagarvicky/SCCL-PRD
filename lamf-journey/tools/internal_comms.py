"""Internal communications – LMS mail alerts to the OPS / Treasury teams (DISC-267).

Generated once from LAMF_LMS_Mail_Alert_Requirement_V3_Updated.xlsx (sheet "Mail Alert Content") shared by the owner;
edit here from now on. Shown on internal-communications.html; every alert has a mail preview page internal/IC-NN.html.
Each alert: (LAN status, disbursement status, trigger event, subject structure, mail title, greeting name, body,
[(scenario, [to], [cc])]).
"""

# Display names (DISC-268) – as Outlook shows them; an address not listed is shown as it is.
# The mail greets the TO person by this name: Dear {{To User Name}} (more than one TO: Dear All).
NAMES = {
    "richajayswal@shriramcredit.in": "Richa Jayswal", "ashok@shriramcredit.in": "Ashok",
    "azhagarsamy.s@shriramcredit.in": "Azhagarsamy S", "nithin.ganga@shriramcredit.in": "Nithin Ganga",
    "kruthika.s@shriramcredit.in": "Kruthika S", "sachin.patil@shriramcredit.in": "Sachin Patil",
    "sarathananthan.m@shriramcredit.in": "Sarathananthan M", "k.natarajan@shriramcredit.in": "Natarajan K",
    "satyaparida@shriramcredit.in": "Satya Parida", "nadanakumar@shriramcredit.in": "Nadanakumar",
}
# Names used only in “Dear …”: Outlook shows these recipients by their address in To / Cc
GREET_ONLY = {"k.natarajan@shriramcredit.in", "satyaparida@shriramcredit.in", "nadanakumar@shriramcredit.in"}


INTERNAL = [('DRAFT→SUBMITTED',
  'NA',
  'Customer completes LOS journey; Loan Account Opening Approval becomes pending',
  'Action Required | {{LAN}} | Approval for Account Opening',
  'Account Opening Approval Pending',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Full Name}} has been SUBMITTED with a sanction amount of {{Sanction Amount}}. Account Opening Approval is '
  'pending. Please review and complete the process.',
  [('Any Sanction amount',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('SUBMITTED→ACCOUNT OPENED',
  'NA',
  'Loan Account Opening approved; Loan Lodgement Approval becomes pending. TO BE CHANGED – see Version 2 (alert 24, with the waive-off type)',
  'Action Required | {{LAN}} | Approval for Loan Lodgement',
  'Loan Lodgement Approval Pending',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has been moved to ACCOUNT OPENED status. Loan Lodgement '
  'Approval is pending. Please review and complete the process.',
  [('Any Sanction amount',
    ['satyaparida@shriramcredit.in'],
    ['richajayswal@shriramcredit.in',
     'satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('SUBMITTED→REJECTED',
  'NA',
  'Loan Account Opening rejected',
  'Rejected Account Opening| {{LAN}} ',
  'Loan Account Opening Rejected',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has been REJECTED during the Loan Account Opening Approval '
  'process.',
  [('Any Sanction amount',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACCOUNT OPENED→ACTIVE',
  'NA',
  'Loan Lodgement approved; customer can initiate a withdrawal request',
  'Status Update | {{LAN}} | Lodgement Approved - Loan Account Activated',
  'Loan Account Activated',
  'All',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has received Loan Lodgement approval. The loan account is '
  'now ACTIVE, and the customer can initiate a withdrawal request.',
  [('Any Sanction amount',
    ['richajayswal@shriramcredit.in', 'satyaparida@shriramcredit.in'],
    ['ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACCOUNT OPENED→REJECTED',
  'NA',
  'Loan Lodgement rejected',
  'Rejected Loan Lodgement| {{LAN}}',
  'Loan Lodgement Rejected',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has been REJECTED during the Loan Lodgement Approval '
  'process.',
  [('Any Sanction amount',
    ['satyaparida@shriramcredit.in'],
    ['richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACTIVE→CLOSED',
  'NA',
  'Loan account closed based on the applicable closure reason\n'
  '1) Auto debited failed & invoked \n'
  '2) Customer requested to foreclosing\n'
  '3) Tenure completed and foreclosing',
  'Status Update | {{LAN}} | Loan Account Closed',
  'Loan Account Closed',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has been moved to CLOSED status.',
  [('If Sanction amount <5L',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If Sanction amount >=5L',
    ['satyaparida@shriramcredit.in'],
    ['richajayswal@shriramcredit.in',
     'satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACTIVE',
  'NA→REQUESTED',
  'Customer initiates a withdrawal request in LOS; OPS Team Disbursement Approval becomes pending',
  'Action Required | {{LAN}} | OPS Disbursement Approval',
  'OPS Disbursement Approval Pending',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has initiated a withdrawal request of {{Disbursement Amount}}. The current disbursement status is '
  'REQUESTED, and OPS Disbursement Approval is pending.',
  [('If withdrawal amount <5L',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['satyaparida@shriramcredit.in'],
    ['richajayswal@shriramcredit.in',
     'satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACTIVE',
  'REQUESTED→PENDING DISBURSEMENT',
  'OPS Team Disbursement Approval completed; Treasury Team Disbursement Approval becomes pending',
  'Action Required | {{LAN}} | Treasury Disbursement Approval',
  'Treasury Disbursement Approval Pending',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has received OPS Disbursement Approval for {{Disbursement Amount}}. The current disbursement status is '
  'PENDING DISBURSEMENT, and Treasury Disbursement Approval is pending.',
  [('If withdrawal amount <5L',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['nadanakumar@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACTIVE',
  'REQUESTED→REJECTED',
  'Withdrawal request rejected by OPS Team',
  'Rejected | {{LAN}} | OPS Disbursement Approval',
  'OPS Disbursement Rejected',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has a withdrawal request of {{Disbursement Amount}} that has been REJECTED by the OPS Team.',
  [('If withdrawal amount <5L',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['satyaparida@shriramcredit.in'],
    ['richajayswal@shriramcredit.in',
     'satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACTIVE',
  'INITIATED→APPROVED',
  'Bank disbursement completed and UTR status successfully updated by Treasury Team',
  'Settled | {{LAN}} | Treasury Disbursement Approved',
  'Disbursement Completed',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has been successfully disbursed for {{Disbursement Amount}}, and the UTR has been updated. The current '
  'disbursement status is APPROVED.',
  [('If withdrawal amount <5L',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['nadanakumar@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACTIVE',
  'INITIATED→REJECTED',
  'Initiated disbursement rejected/failed as per process and status file uploaded by Treasury Team',
  'Rejected | {{LAN}} | Treasury Disbursement Approval',
  'Disbursement Rejected',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has a disbursement request of {{Disbursement Amount}} that has been REJECTED.',
  [('If withdrawal amount <5L',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['nadanakumar@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 # DISC-602 – second version of alert 11 (the owner keeps alert 11 as it is): title “Treasury Disbursement Rejected”
 # and the body names the Treasury Team.
 ('ACTIVE',
  'INITIATED→REJECTED',
  'Initiated disbursement rejected/failed as per process and status file uploaded by Treasury Team',
  'Rejected | {{LAN}} | Treasury Disbursement Approval',
  'Treasury Disbursement Rejected',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has a disbursement request of {{Disbursement Amount}} that has been REJECTED by the Treasury Team.',
  [('If withdrawal amount <5L',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['nadanakumar@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 # DISC-602 – new scenario: PENDING DISBURSEMENT → INITIATED, done by the Treasury Team.
 ('ACTIVE',
  'PENDING DISBURSEMENT→INITIATED',
  'Treasury Team approves the pending disbursement and initiates it to the bank',
  'Status Update | {{LAN}} | Treasury Disbursement Initiated',
  'Disbursement Initiated',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has a disbursement request of {{Disbursement Amount}} that has been INITIATED by the Treasury Team. The current disbursement status is INITIATED.',
  [('If withdrawal amount <5L',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['nadanakumar@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 # DISC-602 – new scenario: PENDING DISBURSEMENT → REJECTED, done by the Treasury Team.
 ('ACTIVE',
  'PENDING DISBURSEMENT→REJECTED',
  'Treasury Team rejects the disbursement request pending with them',
  'Rejected | {{LAN}} | Treasury Disbursement Approval',
  'Treasury Disbursement Rejected',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} has a disbursement request of {{Disbursement Amount}} that has been REJECTED by the Treasury Team.',
  [('If withdrawal amount <5L',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in']),
   ('If withdrawal amount >=5L',
    ['nadanakumar@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'k.natarajan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 # DISC-361 – Waiver BRD: waive-off and rejection are ONE request that needs the Treasury approval (replaces the “Charges Waived
 # Off” and “DRAFT Application Rejected” alerts of DISC-343 / DISC-348). 12 – OPS submits → Treasury; 13 – Treasury approves → OPS.
 # Recipients: 12 as the old Charges Waived Off alert (DISC-347), 13 as the De-pledge alert (DISC-360) – to be confirmed.
 ('DRAFT',
  'NA',
  'The OPS checker (OPS L2 / OPS L3) approves the waive-off and rejection request – Treasury approval pending (DISC-362)',
  'Action Required | {{LAN}} | Approval Required – Waive-off & Rejection',
  'Approval Required – Waive-off & Rejection',
  '{{To User Name}}',
  'A waive-off and rejection request for {{LAN}} of customer {{Customer Name}} (DRAFT, mutual fund units pledged) has been approved by the '
  'OPS checker and is pending your approval. Type of waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Amount to be Waived Off | Payable Charges\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Rejection reason: {{Rejection Reason}}\n'
  'Maker: {{OPS Maker Name}} on {{Submitted Date & Time}}. Checker: {{OPS Checker Name}} on {{Checker Approval Date & Time}}. '
  'Please approve or decline the request in LMS (Approvals tab of the LAN). On approval, the waive-off is applied and the LAN is rejected; '
  'on decline, the request is cancelled and the LAN stays in DRAFT.',
  [('Any Sanction amount (Treasury L1 / L2 / L3)',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('DRAFT→REJECTED',
  'NA',
  'Treasury approves the waive-off and rejection request in LMS (Approve → “Yes”) – the waive-off is applied and the LAN is rejected',
  'Approved | {{LAN}} | Waive-off & Rejection',
  'Waive-off & Rejection Approved',
  '{{To User Name}}',
  'The waive-off and rejection request for {{LAN}} of customer {{Customer Name}} has been approved by Treasury. The LAN has been '
  'REJECTED. Type of waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Waived off Charges | Payable Charges\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Rejection reason: {{Rejection Reason}}\n'
  'Maker: {{OPS Maker Name}}; checker: {{OPS Checker Name}}; approved by {{Treasury User Name}} on {{Approval Date & Time}}. The '
  'rejection SMS and mail have been sent to the customer – with the payment link for {{Balance Payable}} (no or partial waive-off) or '
  'without it (full waive-off). The units will be de-pledged after the customer pays and Treasury confirms the payment, or straight away '
  'for a full waive-off.',
  [('Any Sanction amount',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in',
     'k.natarajan@shriramcredit.in'])]),
 # DISC-351 – Waiver BRD: the customer pays the charges in the LOS after a DRAFT rejection – Treasury has to confirm in LMS
 # before the de-pledge. To Treasury, Cc OPS – same recipients as the Charges Waived Off alert (DISC-347).
 ('REJECTED',
  'NA',
  'The customer pays the charges in the LOS (payment link) after the DRAFT LAN is rejected – payment successful',
  'Action Required | {{LAN}} | Charges Payment Received – Treasury Confirmation',
  'Charges Payment Received',
  '{{To User Name}}',
  'Customer {{Customer Name}} has paid charges of {{Amount Paid}} for {{LAN}} (REJECTED).\n'
  '| Charges Name | Amount of Charges | Waived off Charges | Amount Paid\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Transaction ID: {{Transaction ID}}. Paid on: {{Payment Date & Time}}. Receipt No.: {{Receipt No}} (saved in the Documents tab of the LAN). '
  'The accounting entries have been posted in UNO.\n'
  'Please check that the payment is really received and Approve it in LMS (Approvals tab of the LAN), or Reject it if it is not received. '
  'Once you approve, the balance payable is 0 and the Initiate De-pledge option is enabled.',
  [('Any Sanction amount',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 # DISC-359 – Waiver BRD: Treasury confirms the customer's charges payment in LMS (after the UNO transaction) – mail to OPS to
 # initiate the de-pledge. To / Cc as given by the owner (DISC-360).
 ('REJECTED',
  'NA',
  'Treasury confirms the customer’s charges payment in LMS (Approvals tab → Confirm Payment), after the payment is transacted in UNO',
  'Action Required | {{LAN}} | Charges Received – Initiate De-pledge',
  'Charges Received – Initiate De-pledge',
  '{{To User Name}}',
  'The charges of {{Amount Paid}} paid by customer {{Customer Name}} for {{LAN}} (REJECTED) have been received and confirmed by Treasury, '
  'and the transaction is posted in UNO.\n'
  '| Charges Name | Amount of Charges | Waived off Charges | Amount Paid\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Transaction ID: {{Transaction ID}}. Receipt No.: {{Receipt No}}. Confirmed by {{Treasury User Name}} on {{Confirmation Date & Time}}.\n'
  'Please initiate the de-pledge of the pledged Mutual Fund units in LMS (Approvals tab of the LAN → Initiate De-pledge).',
  [('Any Sanction amount',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in',
     'k.natarajan@shriramcredit.in'])]),
 # DISC-362 / DISC-405 – Waiver BRD: the OPS maker (OPS L1, any amount) submits the waive-off and rejection request –
 # mail to the OPS checker (OPS L2 / OPS L3). Recipients as the OPS disbursement approval alert (<5L / >=5L) – to be confirmed.
 ('DRAFT',
  'NA',
  'The OPS maker submits the waive-off and rejection request for a pledged DRAFT LAN in the Approvals tab (Reject → “Yes, submit”)',
  'Action Required | {{LAN}} | Checker Approval Required – Waive-off & Rejection',
  'Checker Approval Required – Waive-off & Rejection',
  '{{To User Name}}',
  'A waive-off and rejection request for {{LAN}} of customer {{Customer Name}} (DRAFT, mutual fund units pledged) has been submitted by '
  '{{OPS Maker Name}} on {{Submitted Date & Time}} and is pending your approval as the checker. Type of waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Amount to be Waived Off | Payable Charges\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Rejection reason: {{Rejection Reason}}\n'
  'Please review the request in LMS (Approvals tab of the LAN): approve it (it then goes to Treasury), change the amounts (the note and a '
  'file are required) or decline it (the request is cancelled).',
  [('Any Sanction amount (OPS L2 / L3)',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in',
     'k.natarajan@shriramcredit.in'])]),
 # DISC-372 – Waiver BRD: the checker or Treasury declines a waive-off request (DRAFT / SUBMITTED / ACCOUNT OPENED with the rejection, or
 # ACTIVE) – mail to the maker. Recipients as the OPS alerts (<5L / >=5L) – to be confirmed.
 ('DRAFT / SUBMITTED / ACCOUNT OPENED / ACTIVE',
  'NA',
  'The OPS checker or Treasury declines a waive-off request in LMS – the request is cancelled',
  'Declined | {{LAN}} | Waive-off Request',
  'Waive-off Request Declined',
  '{{To User Name}}',
  'The waive-off request for {{LAN}} of customer {{Customer Name}} raised by you on {{Request Date & Time}} has been DECLINED by '
  '{{Declined By}} on {{Declined Date & Time}}. The request is cancelled – nothing is waived and the LAN status is not changed.\n'
  'Type of waive-off requested: {{Waive-off Type}}. Amount requested to be waived off: {{Waived Amount}}.\n'
  'Remark: {{Decline Remark}}\n'
  'You can raise a new request in LMS if needed.',
  [('Any Sanction amount (OPS)',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in',
     'k.natarajan@shriramcredit.in'])]),
 # DISC-372 – Waiver BRD: ACTIVE loan waive-off (≡ menu → Waive-off page) – same maker → checker → Treasury approval as the
 # Approvals-tab waive-off; recipients as alerts 16 / 12 / 13 – to be confirmed.
 ('ACTIVE',
  'NA',
  'The OPS maker raises a waive-off request for an ACTIVE loan (≡ menu → Waive-off → “Yes, Waive Off”) – it goes to the Approvals tab',
  'Action Required | {{LAN}} | Checker Approval Required – Waive-off',
  'Checker Approval Required – Waive-off',
  '{{To User Name}}',
  'A waive-off request for the active loan {{LAN}} of customer {{Customer Name}} has been raised by {{OPS Maker Name}} on '
  '{{Submitted Date & Time}} and is pending your approval as the checker. Type of waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Amount to be Waived Off | Payable Charges\n'
  '| Processing Fee | 883.82 | 300.00 | 583.82\n'
  '| Stamp Duty Charges | 236.00 | 236.00 | 0.00\n'
  '| Total | 1,119.82 | 536.00 | 583.82\n'
  'Reason: {{Waive-off Reason}}\n'
  'Please review the request in LMS (Approvals tab of the LAN) and approve it with a note (it then goes to Treasury) or decline it with a '
  'note (the request is cancelled).',
  [('Any Sanction amount (OPS)',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in',
     'k.natarajan@shriramcredit.in'])]),
 ('ACTIVE',
  'NA',
  'The OPS checker approves the waive-off request for an ACTIVE loan – Treasury approval pending',
  'Action Required | {{LAN}} | Approval Required – Waive-off',
  'Approval Required – Waive-off',
  '{{To User Name}}',
  'A waive-off request for the active loan {{LAN}} of customer {{Customer Name}} has been approved by the OPS checker and is pending '
  'your approval. Type of waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Amount to be Waived Off | Payable Charges\n'
  '| Processing Fee | 883.82 | 300.00 | 583.82\n'
  '| Stamp Duty Charges | 236.00 | 236.00 | 0.00\n'
  '| Total | 1,119.82 | 536.00 | 583.82\n'
  'Reason: {{Waive-off Reason}}\n'
  'Maker: {{OPS Maker Name}}. Checker: {{OPS Checker Name}} on {{Checker Approval Date & Time}}. Please approve or decline the request in LMS '
  '(Approvals tab of the LAN). On approval, the waiver is posted in the Statement of Account; on decline, the request is cancelled.',
  [('Any Sanction amount (Treasury L1 / L2 / L3)',
    ['k.natarajan@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 ('ACTIVE',
  'NA',
  'Treasury approves the waive-off request for an ACTIVE loan – the waiver is posted in the Statement of Account',
  'Approved | {{LAN}} | Waive-off',
  'Waive-off Approved',
  '{{To User Name}}',
  'The waive-off request for the active loan {{LAN}} of customer {{Customer Name}} has been approved by Treasury. Type of waive-off: '
  '{{Waive-off Type}}.\n'
  '| Charge Type | Amount | Waived Off | Balance\n'
  '| Processing fee | 2,338.00 | 1,000.00 | 1,338.00\n'
  '| Pledge | 531.00 | 531.00 | 0.00\n'
  '| Total | 2,869.00 | 1,531.00 | 1,338.00\n'
  'Maker: {{OPS Maker Name}}; checker: {{OPS Checker Name}}; approved by {{Treasury User Name}} on {{Approval Date & Time}}. '
  'The waived amount is posted in the Statement of Account with a waiver narration; the balance is collected as per the existing process.',
  [('Any Sanction amount (OPS)',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in',
     'k.natarajan@shriramcredit.in'])]),
 # DISC-381 / DISC-410 – Waiver BRD: a pledged DRAFT LAN is not submitted within 30 days – mail to OPS on day 31 to follow up with the
 # customer (no rejection unless the customer asks to remove the lien).
 # Recipients as the OPS alerts (<5L / >=5L) – to be confirmed.
 ('DRAFT',
  'NA',
  'Day 31 from the LAN creation – the units are pledged but the customer has not completed the journey (LAN still in DRAFT)',
  'Action Required | {{LAN}} | 30 Days Completed – Journey Not Completed, Lien Marked',
  '30 Days Completed – Journey Not Completed',
  '{{To User Name}}',
  '{{LAN}} of customer {{Customer Name}} was created on {{LAN Created Date}}. The mutual fund units are pledged, but the customer has '
  'not completed the journey. 30 days are completed, the LAN is still in DRAFT and the lien is marked.\n'
  'Please check with the customer to complete the journey, or the customer needs to send a mail to de-pledge the units. Until then, '
  'the lien stays marked with SCCL.',
  [('Any Sanction amount (OPS L1)',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'vijayamr@shriramcredit.in',
     'satyanarayan@shriramcredit.in',
     'ganga@shriramcredit.in',
     'lalithak@shriramcredit.in',
     'nadanakumar@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in',
     'k.natarajan@shriramcredit.in'])]),
 # DISC-420 – Waiver BRD 2.1.2.5: revised version of alert 3 with the waive-off type and the charges – TO BE ADDED. Alert 3 itself is
 # kept unchanged (as it is today) so the two can be compared; this one replaces it once the Waiver BRD is live.
 ('SUBMITTED→REJECTED',
  'NA',
  'TO BE ADDED (revised alert 3) – Loan Account Opening Approval with the waive-off; Treasury has approved the rejection request',
  'Rejected Account Opening | {{LAN}} | {{Waive-off Type}}',
  'Loan Account Opening Rejected – with Waive-off',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has been REJECTED during the Loan Account Opening Approval '
  'process. Type of waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Waived off Charges | Payable Charges\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Rejection reason: {{Rejection Reason}}\n'
  'Maker: {{OPS Maker Name}}; checker: {{OPS Checker Name}}; approved by {{Treasury User Name}} on {{Approval Date & Time}}. The '
  'rejection SMS and mail have been sent to the customer – with the payment link for {{Balance Payable}} (no or partial waive-off) or '
  'without it (full waive-off). The units will be de-pledged after the customer pays and Treasury confirms the payment, or straight away '
  'for a full waive-off.',
  [('Any Sanction amount',
    ['richajayswal@shriramcredit.in'],
    ['satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 # DISC-420 – Waiver BRD 2.1.2.5: revised version of alert 5 with the waive-off type and the charges – TO BE ADDED. Alert 5 itself is
 # kept unchanged (as it is today) so the two can be compared; this one replaces it once the Waiver BRD is live.
 ('ACCOUNT OPENED→REJECTED',
  'NA',
  'TO BE ADDED (revised alert 5) – Loan Lodgement Approval with the waive-off; Treasury has approved the rejection request',
  'Rejected Loan Lodgement | {{LAN}} | {{Waive-off Type}}',
  'Loan Lodgement Rejected – with Waive-off',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has been REJECTED during the Loan Lodgement Approval '
  'process. Type of waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Waived off Charges | Payable Charges\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Rejection reason: {{Rejection Reason}}\n'
  'Maker: {{OPS Maker Name}}; checker: {{OPS Checker Name}}; approved by {{Treasury User Name}} on {{Approval Date & Time}}. The '
  'rejection SMS and mail have been sent to the customer – with the payment link for {{Balance Payable}} (no or partial waive-off) or '
  'without it (full waive-off). The units will be de-pledged after the customer pays and Treasury confirms the payment, or straight away '
  'for a full waive-off.',
  [('Any Sanction amount',
    ['satyaparida@shriramcredit.in'],
    ['richajayswal@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])]),
 # DISC-478 – Waiver BRD S 5.1 – 5.3: VERSION 2 of alert 2. Alert 2 is kept unchanged (as it is today) and marked “to be changed”;
 # this one replaces it once the Waiver BRD is live. One sample per approval type (no, full, partial waive-off).
 ('SUBMITTED→ACCOUNT OPENED',
  'NA',
  'VERSION 2 of alert 2 (TO BE CHANGED) – Loan Account Opening approved with no, full or partial waive-off; Loan Lodgement Approval becomes pending',
  'Action Required | {{LAN}} | Approval for Loan Lodgement | {{Waive-off Type}}',
  'Loan Lodgement Approval Pending',
  '{{To User Name}}',
  '{{LAN}} for customer {{Customer Name}} with a sanction amount of {{Sanction Amount}} has been moved to ACCOUNT OPENED status. Type of '
  'waive-off: {{Waive-off Type}}.\n'
  '| Charges Name | Amount of Charges | Waived off Charges | Payable Charges\n'
  '| Processing Fee | 883.82 | 500.00 | 383.82\n'
  '| Lien Marking Charges | 531.00 | 0.00 | 531.00\n'
  '| Lien Removal Charges | 118.00 | 0.00 | 118.00\n'
  '| Stamp Duty Charges | 236.00 | 0.00 | 236.00\n'
  '| Total | 1,768.82 | 500.00 | 1,268.82\n'
  'Maker: {{OPS Maker Name}}; checker: {{OPS Checker Name}}; Treasury: {{Treasury User Name}} (only with a full or partial waive-off); '
  'approved on {{Approval Date & Time}}. The payable charges are shown in LMS and posted in UNO at the first withdrawal or repayment.\n'
  'Loan Lodgement Approval is pending. Please review and complete the process.',
  [('Any Sanction amount',
    ['satyaparida@shriramcredit.in'],
    ['richajayswal@shriramcredit.in',
     'satyaparida@shriramcredit.in',
     'ashok@shriramcredit.in',
     'azhagarsamy.s@shriramcredit.in',
     'nithin.ganga@shriramcredit.in',
     'kruthika.s@shriramcredit.in',
     'sachin.patil@shriramcredit.in',
     'sarathananthan.m@shriramcredit.in'])])]

# DISC-591: product alerts (LMS → Products). Same format as the loan alerts; recipients to be confirmed by the owner
# (now: TO the OPS mailbox, CC the OPS / Treasury list of alert 1). Product status in the trigger text; LAN / disbursement status NA.
INTERNAL += [
 ('NA (Product: IN REVIEW)', 'NA',
  'The OPS maker creates a product in the LMS (Products → Create a product → Submit) – the product is IN REVIEW and its approval is pending with the OPS checker',
  'Action Required | {{Product Code}} | Approval for Product Creation',
  'Product Approval Pending',
  '{{To User Name}}',
  'Product {{Product Name}} ({{Product Code}}) has been created by {{OPS Maker Name}} on {{Product Created Date & Time}} and submitted for approval. '
  'Validity: {{Valid From}} to {{Valid Till}}. Product Approval is pending. Please review and complete the process.',
  [('Any product (OPS checker – OPS L2 / L3) – recipients to be confirmed', ['richajayswal@shriramcredit.in'], ['satyaparida@shriramcredit.in', 'ashok@shriramcredit.in', 'azhagarsamy.s@shriramcredit.in', 'nithin.ganga@shriramcredit.in', 'kruthika.s@shriramcredit.in', 'sachin.patil@shriramcredit.in', 'sarathananthan.m@shriramcredit.in'])]),
 ('NA (Product: IN REVIEW→ACTIVE)', 'NA',
  'The OPS checker approves the product in the LMS (Approvals → Product creation → Approve) – the product becomes ACTIVE',
  'Approved | {{Product Code}} | Product Creation',
  'Product Approved',
  '{{To User Name}}',
  'Product {{Product Name}} ({{Product Code}}) has been APPROVED by {{OPS Checker Name}} on {{Product Approved Date & Time}} and is now ACTIVE '
  '(valid {{Valid From}} to {{Valid Till}}). It is offered to SCCL LOS customers once SCCL LOS is enabled in its Update Product Access Policy.',
  [('Any product (OPS maker) – recipients to be confirmed', ['richajayswal@shriramcredit.in'], ['satyaparida@shriramcredit.in', 'ashok@shriramcredit.in', 'azhagarsamy.s@shriramcredit.in', 'nithin.ganga@shriramcredit.in', 'kruthika.s@shriramcredit.in', 'sachin.patil@shriramcredit.in', 'sarathananthan.m@shriramcredit.in'])]),
 ('NA (Product: IN REVIEW→REJECTED)', 'NA',
  'The OPS checker rejects the product in the LMS (Approvals → Product creation → Reject, note mandatory)',
  'Rejected | {{Product Code}} | Product Creation',
  'Product Rejected',
  '{{To User Name}}',
  'Product {{Product Name}} ({{Product Code}}) has been REJECTED by {{OPS Checker Name}} on {{Product Rejected Date & Time}}. '
  'Reason: {{Product Rejection Note}}. Please review and take the required action.',
  [('Any product (OPS maker) – recipients to be confirmed', ['richajayswal@shriramcredit.in'], ['satyaparida@shriramcredit.in', 'ashok@shriramcredit.in', 'azhagarsamy.s@shriramcredit.in', 'nithin.ganga@shriramcredit.in', 'kruthika.s@shriramcredit.in', 'sachin.patil@shriramcredit.in', 'sarathananthan.m@shriramcredit.in'])]),
 ('NA (Product: ACTIVE)', 'NA',
  '7 days before the product’s Valid Till date – the product is going to expire',
  'Reminder | {{Product Code}} | Product Expiring on {{Valid Till}}',
  'Product Expiring in 7 Days',
  '{{To User Name}}',
  'Product {{Product Name}} ({{Product Code}}) will expire on {{Valid Till}}, in 7 days. After this date it will not be offered to new customers '
  'on SCCL LOS (no product card on the Curated Offers page). Please review and take the required action.',
  [('Any product (OPS team) – recipients to be confirmed', ['richajayswal@shriramcredit.in'], ['satyaparida@shriramcredit.in', 'ashok@shriramcredit.in', 'azhagarsamy.s@shriramcredit.in', 'nithin.ganga@shriramcredit.in', 'kruthika.s@shriramcredit.in', 'sachin.patil@shriramcredit.in', 'sarathananthan.m@shriramcredit.in'])]),
 ('NA (Product: ACTIVE)', 'NA',
  'On the product’s Valid Till date – the product expires today',
  'Reminder | {{Product Code}} | Product Expires Today',
  'Product Expires Today',
  '{{To User Name}}',
  'Product {{Product Name}} ({{Product Code}}) expires today, {{Valid Till}}. From tomorrow it will not be offered to new customers on SCCL LOS '
  '(no product card on the Curated Offers page). Please review and take the required action.',
  [('Any product (OPS team) – recipients to be confirmed', ['richajayswal@shriramcredit.in'], ['satyaparida@shriramcredit.in', 'ashok@shriramcredit.in', 'azhagarsamy.s@shriramcredit.in', 'nithin.ganga@shriramcredit.in', 'kruthika.s@shriramcredit.in', 'sachin.patil@shriramcredit.in', 'sarathananthan.m@shriramcredit.in'])]),
 ('NA (Product: ACTIVE→EXPIRED)', 'NA',
  'The day after the product’s Valid Till date – the product has expired',
  'Expired | {{Product Code}} | Product Expired',
  'Product Expired',
  '{{To User Name}}',
  'Product {{Product Name}} ({{Product Code}}) expired on {{Valid Till}}. It is no longer offered to new customers on SCCL LOS '
  '(no product card on the Curated Offers page).',
  [('Any product (OPS team) – recipients to be confirmed', ['richajayswal@shriramcredit.in'], ['satyaparida@shriramcredit.in', 'ashok@shriramcredit.in', 'azhagarsamy.s@shriramcredit.in', 'nithin.ganga@shriramcredit.in', 'kruthika.s@shriramcredit.in', 'sachin.patil@shriramcredit.in', 'sarathananthan.m@shriramcredit.in'])]),
]
