---
"@holmdigital/standards": minor
"@holmdigital/engine": minor
"@holmdigital/components": minor
---

Sverige: Digitaliseringsmyndigheten är tillsynsmyndighet för både DOS-lagen och lagen (2023:254) från 2027-01-01 (Intern#156).

- **standards:** `dos-lagen` och `lptt` pekar på den nya posten `se-digitaliseringsmyndigheten`. `se-digg` och `se-pts` finns kvar i registret som historik, med slutdatum i `comment`. Texten om delad tillsyn i privat sektor följer lagens uttryck.
- **engine och components:** tillgänglighetsredogörelsen för offentlig sektor namnger Digitaliseringsmyndigheten och länkar till myndighetens sida för anmälan.
- **components:** anmälningsadressen är en riktig länk i HTML och PDF, inte ren text.

`getEnforcementBody('SE', …)` svarar nu "Digitaliseringsmyndigheten" för båda sektorerna. Inget annat land ändras.
