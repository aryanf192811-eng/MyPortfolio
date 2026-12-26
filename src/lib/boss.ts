// Press B: the arcade turns into the dullest spreadsheet in the building.
import { award } from './three/fx'
const cols = ['Item', 'Q1', 'Q2', 'Q3', 'Q4', 'Status']
const rows = [['Synergy', '12.4', '12.9', '13.1', '13.1', 'On track'], ['Alignment', '8.0', '8.2', '8.1', '8.4', 'Aligned'], ['Meetings about meetings', '41', '56', '73', '98', 'Growing'], ['Low-hanging fruit', '7', '3', '1', '0', 'Eaten'], ['Boxes ticked', '110', '132', '129', '140', 'Ticked'], ['Circled back', '22', '45', '61', '88', 'Circling'], ['Printer working', '0', '0', '1', '0', 'Was a good day'], ['Chai budget', '900', '1,150', '1,400', '2,300', 'Essential'], ['Bandwidth', '4', '3', '2', '1', 'Offline Friday'], ['Stress slapped away', '10', '35', '60', '120', 'Confidential'], ['Total', '1,114', '1,440', '1,740', '2,758', 'Looks serious']]
let box: HTMLDialogElement | undefined, title = ''
export const boss = () => {
  if (!box) {
    box = document.createElement('dialog'); box.className = 'boss'; box.setAttribute('aria-label', 'A very serious spreadsheet')
    const bar = document.createElement('p'), back = document.createElement('button'), wrap = document.createElement('div'), table = document.createElement('table')
    bar.textContent = 'Q4_budget_FINAL_v7_really_final.xlsx'; back.type = 'button'; back.textContent = 'They’ve gone (B)'; back.addEventListener('click', () => box!.close()); bar.append(back)
    const line = (cells: string[], tag: string) => { const tr = document.createElement('tr'); tr.append(...cells.map((c) => Object.assign(document.createElement(tag), { textContent: c }))); return tr }
    table.append(line(cols, 'th'), ...rows.map((r) => line(r, 'td')), ...Array.from({ length: 14 }, () => line(cols.map(() => '\u00a0'), 'td')))
    wrap.append(table); box.append(bar, wrap); document.body.append(box)
    box.addEventListener('close', () => { document.title = title }); box.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'b') { e.stopPropagation(); box!.close() } })
  }
  title = document.title; document.title = 'Q4_budget_FINAL_v7.xlsx'; box.showModal(); award('boss')
}
