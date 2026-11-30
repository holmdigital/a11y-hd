---
"@holmdigital/engine": patch
---

axe-core 4.14.0 → 4.14.1, html-validate 11.19.0 → 11.24.0, Puppeteer 25.16.0 → 25.19.0 (Chrome 156 → 158) och ws 8.22 → 8.23. Ersätter Dependabots grupp-PR #272, som släppte den exakta Puppeteer-pinnen till `^25.19.0`. Pinnen är exakt även efter bumpen. axe-core höjs också i components, men bara som utvecklingsberoende.

**Kontrollkörning enligt rutinen från Intern #25.** De åtta referenssajterna skannades parvis med gamla och nya beroenden: domstol.se, scb.se, pensionsmyndigheten.se, jo.se, kriminalvarden.se, mucf.se, apotea.se och zeppelin-cat.se.

- Score och complianceStatus är **oförändrade på alla åtta**.
- Den enda skillnaden är att `aria-valid-attr-value` (4.1.2) ger färre felnoder: scb.se 2 → 1, pensionsmyndigheten.se 2 → 0 och apotea.se 1 → 0. Alla noder som försvann har `aria-controls` och pekar på element som inte finns i DOM förrän menyn eller dialogen öppnas. Det är axe-core 4.14.1:s rättelse av falska fynd för `aria-controls`.
- HTML-valideringen är identisk på alla åtta, med samma antal fel per regel. Ändringen i html-validate 11.24 (`no-unknown-elements` hoppar över SVG- och MathML-element) gav ingen skillnad här. Motorn har inga egna html-validate-regler, så utfasningen av `Rule.report()` påverkar oss inte.
