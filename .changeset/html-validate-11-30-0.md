---
"@holmdigital/engine": patch
---

html-validate 11.29.0 → 11.30.0, fortfarande exakt pinnad (Intern#174).

11.30.0 markerar fler element som föråldrade (`<param>`, `<rb>`, `<rtc>`, `<listing>`, `<xmp>`, `<nextid>` och `<strike>`) och tolkar inline-stilar noggrannare (`!important`, semikolon i strängar, kommentarer). HTML-valideringen kan därför rapportera något annorlunda antal fel än förut. Poäng, statistik och complianceStatus påverkas inte, eftersom HTML-valideringen inte ingår i dem. Antalet syns i HTML-rapportens mätare för HTML-fel.
