---
"@holmdigital/engine": patch
---

html-validate 11.24.0 → 11.29.0, fortfarande exakt pinnad, och ws 8.23.1 → 8.23.2 (två DoS-rättelser). Ersätter Dependabots #287, som stannade på html-validate 11.28.0.

Motorn använder förinställningen `html-validate:recommended`, så de nya reglerna i 11.25–11.29 slår på automatiskt. HTML-valideringen kan därför rapportera fler fel än förut, framför allt från `aria-allowed-attr` och `dialog-name`. Poäng, statistik och complianceStatus påverkas inte, eftersom HTML-valideringen inte ingår i dem. Antalet syns i HTML-rapportens mätare för HTML-fel.
