# Writes exports/LAMF_Customer_SMS.xlsx – the SMS customer communications only (DISC-625).
# The full workbook (SMS + mail) stays at exports/LAMF_Customer_Communications.xlsx (export_comms_xlsx.py).
# Run after changing COMMS:  python3 lamf-journey/tools/export_sms_xlsx.py   (needs openpyxl)
import os, re, html
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
SITE = 'https://azhagarvicky.github.io/SCCL-PRD/dev/lamf-journey/'
src = open(os.path.join(HERE, 'build_pages.py')).read()
ns = {'os': os, 're': re, 'html': html, 'ROOT': os.path.dirname(HERE)}
exec(src[src.index('COMMS = ['):src.index('CONTACT = (')], ns)          # only the COMMS data
COLS_ALL, COMMS, COMMS_NR = ns['COMMS_COLS'], ns['COMMS'], ns['COMMS_NR']

# keep the General and SMS columns, drop every Mail column
KEEP = [c for c in COLS_ALL if 'Mail' not in c]
IX = [COLS_ALL.index(c) - 1 for c in KEEP if c != 'S.No']               # S.No is added by the writer
COLS = KEEP
def sms_rows(rows):                                                      # SMS rows only, SMS columns only
    return [tuple(r[i] for i in IX) for r in rows if 'SMS' in r[COLS_ALL.index('Communication Type') - 1]]

SMS, SMS_NR = sms_rows(COMMS), sms_rows(COMMS_NR)
thin = Side(style='thin', color='000000'); bd = Border(left=thin, right=thin, top=thin, bottom=thin)
FILL = {'General': ('B4C6E7', 'D9E1F2'), 'SMS': ('F8CBAD', 'FCE4D6')}
def group(c): return 'SMS' if 'SMS' in c else 'General'
GROUPS = []
for c in COLS:
    if GROUPS and GROUPS[-1][0] == group(c): GROUPS[-1] = (GROUPS[-1][0], GROUPS[-1][1] + 1)
    else: GROUPS.append((group(c), 1))

def sheet(ws, rows, widths):
    col = 1
    for g, n in GROUPS:                                                  # row 1: General · SMS · General (Remarks)
        c = ws.cell(1, col, g); ws.merge_cells(start_row=1, start_column=col, end_row=1, end_column=col + n - 1)
        for k in range(col, col + n):
            ws.cell(1, k).fill = PatternFill('solid', fgColor=FILL[g][0]); ws.cell(1, k).border = bd
            ws.cell(2, k).fill = PatternFill('solid', fgColor=FILL[g][1])
        c.font = Font(name='Calibri', size=12, bold=True); c.alignment = Alignment(horizontal='center', vertical='center')
        col += n
    for k, h in enumerate(COLS, 1):                                      # row 2: column names
        c = ws.cell(2, k, h); c.font = Font(name='Calibri', size=11, bold=True)
        c.border = bd; c.alignment = Alignment(vertical='center', wrap_text=True)
    av = COLS.index('SMS Available') + 1
    for k, r in enumerate(rows, 1):
        ws.append([k] + [re.sub(r'\s*\[\[view:[^\]]+\]\]', '', re.sub(r'</?u>', '', v)) for v in r])
        todo_row = str(r[av - 2]).startswith('No')
        for c in ws[ws.max_row]:
            todo = c.column == av and str(c.value).startswith('No')
            c.font = Font(name='Calibri', size=11, bold=todo, color='B42318' if todo else '000000')
            c.border = bd
            c.alignment = Alignment(vertical='top', wrap_text=True, horizontal='center' if c.column == 1 else None)
            if todo_row: c.fill = PatternFill('solid', fgColor='FFF2CC')
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[chr(64 + i)].width = w
    ws.freeze_panes = 'C3'; ws.auto_filter.ref = f'A2:{chr(64 + len(COLS))}{ws.max_row}'
    ws.page_setup.orientation = 'landscape'; ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0
    return ws.max_row

W = [6, 28, 48, 12, 9, 16, 62, 62, 14, 18, 46]
wb = Workbook(); ws = wb.active; ws.title = 'SMS'
last = sheet(ws, SMS, W)
n_av = sum(r[COLS.index('SMS Available') - 1] == 'Yes' for r in SMS)
n_no = sum(str(r[COLS.index('SMS Available') - 1]).startswith('No') for r in SMS)
notes = ['Summary – SMS scenarios: %d · %d available · %d to be created · %d not required (separate sheet)'
         % (len(SMS), n_av, n_no, len(SMS_NR)),
         'Rows highlighted in yellow (SMS Available = "No – to be created") are drafted for approval; they still have to be created and registered with the SMS provider.',
         'SMS marked "Not Required" are in the separate "Not Required" sheet – kept for reference only; they will not be sent.',
         'Actual SMS Content shows a sample with the variables filled in (sample customer AZHAGARSAMY, loan account SCCLMF20261000102).',
         'Mail communications are not in this workbook – see LAMF_Customer_Communications.xlsx for SMS and mail together.',
         'Source: LAMF – Customer Communications page (' + SITE + 'communications.html).',
         'Created by Azhagarsamy Subburaj. For any observation or clarification, please reach out to azhagarsamy.s@shriramcredit.in']
for j, t in enumerate(notes):
    ws.cell(last + 2 + j, 1, t).font = Font(name='Calibri', size=10, italic=True)
sheet(wb.create_sheet('Not Required'), SMS_NR, W)
out = os.path.join(REPO, 'exports', 'LAMF_Customer_SMS.xlsx')
os.makedirs(os.path.dirname(out), exist_ok=True); wb.save(out)
print(len(SMS), 'SMS +', len(SMS_NR), 'not required written to', out)
