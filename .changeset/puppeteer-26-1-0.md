---
"@holmdigital/engine": patch
---

Puppeteer 25.19.0 → 26.1.0 (Chrome 158.0.8127.88 → 159.0.8154.59), fortfarande exakt pinnad. Ersätter Dependabots #284, som stannade på 26.0.0 och skrev `^26.0.0` i låsfilen.

Puppeteer 26 är en major, men ingen av de brytande ändringarna träffar motorn. Den klickar inte, skickar inga tangenttryck, laddar inga extensions och listar inga flikar eller prerender-mål. Ändringen att `role=presentation`-iframes tas med i tillgänglighetssnapshotten påverkar inte heller, eftersom axe-core läser DOM:en direkt och motorn inte använder puppeteers snapshot. Node-kravet är oförändrat (`>=22.12.0`).

`probeWithoutJavaScript(browser: Browser, …)` tar puppeteers typ `Browser`. Den som anropar funktionen med en `Browser` från puppeteer 25 kan få ett typfel. Ingen av våra konsumenter anropar den.

**Kontrollkörning enligt rutinen från Intern #25.** De åtta referenssajterna skannades parvis med gamla och nya beroenden: domstol.se, scb.se, pensionsmyndigheten.se, jo.se, kriminalvarden.se, mucf.se, apotea.se och zeppelin-cat.se. Score, complianceStatus, regler, WCAG-mappning och felnoder är **identiska på alla åtta**. HTML-valideringen är identisk på sju. På zeppelin-cat.se växlar antalet `script-type`-fynd mellan 15 och 17 i upprepade skanningar med båda versionerna, så den skillnaden kommer från sajten.
