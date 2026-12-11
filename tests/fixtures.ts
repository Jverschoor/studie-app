// Synthetische voorbeelddata in het formaat van de vault (geen echte vault-inhoud).
export const week = `---
type: weekreview
week: 2027-W01
van: 2027-01-04
tot: 2027-01-10
module: "[[Vak A]]"
planweek: 1
leerdoel: 
uren_gepland: 15
uren_gestudeerd: 0
belasting: 
---

# Week 2027-W01

## Plan deze week

- [ ] Eerste taak (blz. 1–5)
- [x] Tweede taak
- [ ] Derde taak (met (haakjes) erin) (blz. 9)

## Terugkijken

- [ ] geen taak
`;

export const vak = `---
type: module
code: X1
ec: 5
start: 2027-01-04
einde: 2027-04-21
status: bezig
leereenheden:
  - nr: 1
    titel: "Een"
    deel: 1
    blz: "1–10"
    week_start: 1
    week_af: 1
    status: open
  - nr: 2
    titel: "Twee"
    deel: 1
    blz: "11–20"
    week_start: 2
    week_af: 3
    status: open
  - nr: 10
    titel: "Tien"
    deel: 2
    blz: "1–9"
    week_start: 4
    week_af: 4
    status: af
---

# Vak A
`;

export const deadline = `---
type: deadline
module: "[[Vak A]]"
soort: tentamen
deadline: 2027-04-21
tijd: "14:00"
status: open
---
`;

export const week2 = week.replace(/2027-W01/g, '2027-W02').replace('van: 2027-01-04', 'van: 2027-01-11').replace('tot: 2027-01-10', 'tot: 2027-01-17').replace('planweek: 1', 'planweek: 2');

export const files = [
  { path: 'Studie/Weekreviews/2027-W01.md', sha: 'a', text: week },
  { path: 'Studie/Weekreviews/2027-W02.md', sha: 'b', text: week2 },
  { path: 'Studie/Modules/Vak A.md', sha: 'c', text: vak },
  { path: 'Studie/Deadlines/2027-04-21 Vak A tentamen.md', sha: 'd', text: deadline },
  { path: 'Notes/geheim.md', sha: 'e', text: '---\ntype: module\n---\n' }
];
