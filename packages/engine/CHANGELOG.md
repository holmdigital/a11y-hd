# @holmdigital/engine

## 4.1.4

### Patch Changes

- 6ab6820: html-validate 11.29.0 → 11.30.0, fortfarande exakt pinnad (Intern#174).

  11.30.0 markerar fler element som föråldrade (`<param>`, `<rb>`, `<rtc>`, `<listing>`, `<xmp>`, `<nextid>` och `<strike>`) och tolkar inline-stilar noggrannare (`!important`, semikolon i strängar, kommentarer). HTML-valideringen kan därför rapportera något annorlunda antal fel än förut. Poäng, statistik och complianceStatus påverkas inte, eftersom HTML-valideringen inte ingår i dem. Antalet syns i HTML-rapportens mätare för HTML-fel.

## 4.1.3

### Patch Changes

- c61f7a0: html-validate 11.24.0 → 11.29.0, fortfarande exakt pinnad, och ws 8.23.1 → 8.23.2 (två DoS-rättelser). Ersätter Dependabots #287, som stannade på html-validate 11.28.0.

  Motorn använder förinställningen `html-validate:recommended`, så de nya reglerna i 11.25–11.29 slår på automatiskt. HTML-valideringen kan därför rapportera fler fel än förut, framför allt från `aria-allowed-attr` och `dialog-name`. Poäng, statistik och complianceStatus påverkas inte, eftersom HTML-valideringen inte ingår i dem. Antalet syns i HTML-rapportens mätare för HTML-fel.

## 4.1.2

### Patch Changes

- 3840252: Puppeteer 25.19.0 → 26.1.0 (Chrome 158.0.8127.88 → 159.0.8154.59), fortfarande exakt pinnad. Ersätter Dependabots #284, som stannade på 26.0.0 och skrev `^26.0.0` i låsfilen.

  Puppeteer 26 är en major, men ingen av de brytande ändringarna träffar motorn. Den klickar inte, skickar inga tangenttryck, laddar inga extensions och listar inga flikar eller prerender-mål. Ändringen att `role=presentation`-iframes tas med i tillgänglighetssnapshotten påverkar inte heller, eftersom axe-core läser DOM:en direkt och motorn inte använder puppeteers snapshot. Node-kravet är oförändrat (`>=22.12.0`).

  `probeWithoutJavaScript(browser: Browser, …)` tar puppeteers typ `Browser`. Den som anropar funktionen med en `Browser` från puppeteer 25 kan få ett typfel. Ingen av våra konsumenter anropar den.

  **Kontrollkörning enligt rutinen från Intern #25.** De åtta referenssajterna skannades parvis med gamla och nya beroenden: domstol.se, scb.se, pensionsmyndigheten.se, jo.se, kriminalvarden.se, mucf.se, apotea.se och zeppelin-cat.se. Score, complianceStatus, regler, WCAG-mappning och felnoder är **identiska på alla åtta**. HTML-valideringen är identisk på sju. På zeppelin-cat.se växlar antalet `script-type`-fynd mellan 15 och 17 i upprepade skanningar med båda versionerna, så den skillnaden kommer från sajten.

## 4.1.1

### Patch Changes

- 98ad670: axe-core 4.14.0 → 4.14.1, html-validate 11.19.0 → 11.24.0, Puppeteer 25.16.0 → 25.19.0 (Chrome 156 → 158) och ws 8.22 → 8.23. Ersätter Dependabots grupp-PR #272, som släppte den exakta Puppeteer-pinnen till `^25.19.0`. Pinnen är exakt även efter bumpen. axe-core höjs också i components, men bara som utvecklingsberoende.

  **Kontrollkörning enligt rutinen från Intern #25.** De åtta referenssajterna skannades parvis med gamla och nya beroenden: domstol.se, scb.se, pensionsmyndigheten.se, jo.se, kriminalvarden.se, mucf.se, apotea.se och zeppelin-cat.se.

  - Score och complianceStatus är **oförändrade på alla åtta**.
  - Den enda skillnaden är att `aria-valid-attr-value` (4.1.2) ger färre felnoder: scb.se 2 → 1, pensionsmyndigheten.se 2 → 0 och apotea.se 1 → 0. Alla noder som försvann har `aria-controls` och pekar på element som inte finns i DOM förrän menyn eller dialogen öppnas. Det är axe-core 4.14.1:s rättelse av falska fynd för `aria-controls`.
  - HTML-valideringen är identisk på alla åtta, med samma antal fel per regel. Ändringen i html-validate 11.24 (`no-unknown-elements` hoppar över SVG- och MathML-element) gav ingen skillnad här. Motorn har inga egna html-validate-regler, så utfasningen av `Rule.report()` påverkar oss inte.

## 4.1.0

### Minor Changes

- c155bc0: WCAG 2.5.3 Label in Name, och axe-core 4.14.

  axe-core 4.14 slår på regeln `label-content-name-mismatch` som standard. Den saknade mappning i standards, och referenskörningen (Intern #25, 2026-11-10) visade vad det gav: fyndet räknades in i score (scb 87 → 82, jo 100 → 95, apotea 65 → 60), men rapporten visade kriteriet "Unknown", engelsk text och inga felnoder.

  **standards:** ny regel `label-in-name` (WCAG 2.5.3, nivå A, WCAG 2.1, EN 301 549 9.2.5.3) i alla 12 språkfiler.
  - Lagrumstexten och `legalContext` är desamma som för 2.1.4 i varje språkfil, eftersom båda är WCAG 2.1 nivå A och ingår i EN 301 549 V3.2.1. Testerna räknar därför 22 nivå A-regler, inte 21, och 39 lagkrav, inte 38.
  - Klarspråk finns på svenska och engelska (`impactLevel: hindrar`).

  **engine:**
  - **Omappade fynd har nu sina felnoder.** Förut räknades fyndet in i score, men noderna saknades.
  - **Kriteriet för omappade fynd** tas ur axes `wcagNNN`-taggar, lägsta först, som light-läget redan gör. "Unknown" blir det bara när taggen saknas.
  - **axe-core** ^4.13.0 → ^4.14.0, html-validate 11.16.0 → 11.18.0, chalk ^6.0.1 och ws ^8.22.1 (ersätter Dependabot #255).

### Patch Changes

- 22b6877: cosmiconfig ^9.0.2 → ^10.0.1 (ersätter Dependabot #225, som inte gick att rebasa). cosmiconfig 10 kräver Node ^22.18 eller ≥ 24, och engine kräver redan ≥ 22.22. CLI:t läser fortfarande `.a11yrc` och `package.json` på samma sätt.
- Updated dependencies [c155bc0]
  - @holmdigital/standards@5.2.0

## 4.0.2

### Patch Changes

- a9e0b93: `metadata.standardsVersion` blev `"unknown"` för alla som laddar motorn som ESM, till exempel scan-servern på Hetzner.

  `getStandardsVersion()` anropade en bar `require.resolve`. I ESM-bygget finns ingen `require`, och tsups ersättning kastar `Dynamic require ... is not supported`. Felet fångades och versionen blev `"unknown"`. CJS-bygget och testerna, som kör källan, påverkades inte, så det syntes inte förrän i en skanning från scan-servern.

  Uppslaget går nu via `createRequire(import.meta.url)`, som fungerar i båda byggena. tsups `shims: true` ger `import.meta.url` även i CJS. Ett nytt test kör `dist/index.mjs` och `dist/index.js` i en vanlig Node-process. ESM-fallet körs med `--input-type=module`, eftersom en vanlig `node -e` har en global `require` som döljer felet. Testet är rött mot 4.0.1:s bygge och grönt efter rättningen.

## 4.0.1

### Patch Changes

- 4536c78: Puppeteer 25.6.0 → 25.16.0, verifierat neutralt före bumpen. Rättar zod-sårbarheten GHSA-mrhx-c7xc-m3w5 (hög) för alla som installerar motorn.

  **Varför.** Puppeteer 25.6.0 drar in `chromium-bidi` 17.0.2, som kräver `zod@^3.24.1`. Zod 3 har ingen rättad version (första rättade är 4.6.6), så larmet följde med till alla konsumenter: wikin, holmdigital.se och scan-servern. Det går inte att rätta med en override hos konsumenterna utan att tvinga in zod 4 i ett paket som kräver zod 3. I Puppeteer 25.16.0 kräver `chromium-bidi` 157.0.8090-0 i stället `zod@^4.6.5`, och lockfilen löser det till 4.6.7.

  **Kontrollkörning enligt rutinen från Intern #25.** Samma åtta referenssajter skannades med 25.6.0 (Chrome 151.0.7922.77) och 25.16.0 (Chrome 156.0.8078.47): domstol.se, scb.se, pensionsmyndigheten.se, jo.se, kriminalvarden.se, mucf.se, apotea.se (cookie-tung e-handel) och zeppelin-cat.se (carousel-tung). Jämförelsen gällde score, complianceStatus, regeluppsättning, WCAG-kriteriemappning och antal felnoder.

  **Noll skillnader på alla åtta.** Apotea ger 65/FAIL med sju regelträffar och Zeppelin 65/FAIL med fyra regelträffar i båda versionerna.

  Den exakta pinnen ligger kvar. Lockfilen rör bara Puppeteer och dess egna beroenden.

## 4.0.0

### Major Changes

- 5a84fca: Intern #53 steg 2: motorn spärrar privata och interna adresser som standard, och Chromes sandbox är på.

  Motorn renderar per definition främmande sidor med deras JavaScript. Den stängde av Chromes sandbox ovillkorligt och hämtade allt den pekades på, inklusive `localhost`, interna nät och molnets metadatatjänst på `169.254.169.254`. Karins beslut 2026-09-18 var säkert som standard, med uttrycklig opt-out.

  **Brytande ändringar, därav major:**

  - **Privata och interna adresser spärras.** Det gäller loopback, 10/8, 172.16/12, 192.168/16, 100.64/10, länklokala adresser inklusive metadatatjänsten, multicast och motsvarande för IPv6. Spärren prövar startadressen innan någon webbläsare startar. Den prövar också **varje förfrågan sidan gör**, omdirigeringar och resurser inräknade, så att en publik sida inte kan leda skannern in i ett internt nät. Värdnamn slås upp och de adresser de ger prövas, och ett misslyckat uppslag spärras. Att skanna `http://localhost:3000` ger nu ett fel som säger vad som ska göras: `--allow-private-hosts` i CLI:t, eller `allowPrivateHosts: true` i biblioteket.
  - **Sandboxen är på**, i både skannern och PDF-generatorn. Chrome kan inte använda den som root, eller där användarnamnrymder är begränsade, till exempel i en container utan USER eller på vissa CI-runners. Där stänger man av den uttryckligen med `--no-sandbox` (biblioteket: `sandbox: false`). Felmeddelandet säger det i stället för att bara återge Chromes text.

  **`PUPPETEER_ARGS` läses nu.** Flaggorna läggs till Chromes startargument. Scan-serverns container sätter redan `PUPPETEER_ARGS="--no-sandbox …"`, som ingen kod läste tidigare. En uppgradering där bryter därför inte driften.

  **Nytt i resultatet:** `metadata.blockedPrivateRequests` anger hur många förfrågningar spärren avbröt, och sätts bara när antalet är större än noll.

  **Migrering:** en CI som skannar ett lokalt bygge behöver i regel båda flaggorna:

  ```
  npx hd-a11y-scan http://localhost:3000 --ci --allow-private-hosts --no-sandbox
  ```

  **Gränser, dokumenterade i SECURITY.md:** spärren är ett lager, inte hela skyddet. Svaret på DNS-uppslaget kan ändras mellan motorns uppslag och webbläsarens (DNS rebinding), och WebSocket-anslutningar går inte genom Puppeteers request interception. Den som kör motorn server-side på främmande adresser behöver fortfarande nätverksisolering.

  Verifierat med riktig Chrome:

  - En lokal adress spärras med beskedet och exit 1.
  - Med `--allow-private-hosts` skannas den med sandboxen på, och med `--no-sandbox` fungerar den också.
  - example.com och holmdigital.se ger samma poäng som med publicerad 3.3.12, också i en full skanning med `--noscript-check`.

### Minor Changes

- e92c075: Intern #82: lagnamnsgrinden. Ett utlåtande namnger en lag bara om någon har gått i god för just det namnet mot primärkälla. Annars skriver det fallback-frasen, till exempel "gällande tillgänglighetskrav" (Karins beslut 2026-09-12).

  **Det här ser kunden.** Meningen som namnger lagen skriver i stället fallback-frasen på utlåtandets språk i 18 av 32 kombinationer av land och sektor:

  | Land                   | Sektor som får fallback-frasen |
  | ---------------------- | ------------------------------ |
  | NO, DK, FI, NL, PT, CA | båda                           |
  | DE, ES, IT, GB, US     | privat                         |
  | IE                     | offentlig                      |

  I övriga 14 kombinationer står lagens namn kvar som i dag: SE, FR, PL och AU i båda sektorerna, DE, ES, IT, GB och US i offentlig sektor, och IE i privat. Inget annat i utlåtandet ändras. Myndighetsraden står kvar, eftersom tillsynsmyndighetens namn har en egen registerkategori och tystas inte i det här bygget.

  **Ett land tänds** när Juno lägger `lagnamn` i `bekraftat` för landets poster i registret i holmdigital/Intern och generatorn där körs. Diffen visar då `"lagnamn"` i `attested`, en rad per post. Det finns ingen annan väg in, ingen landflagga och inget fält som sätts för hand.

  **En rad byter form i motorns utlåtanden för US offentlig sektor.** Motorn skrev "Section 508 of the Rehabilitation Act of 1973 (Section 508)" och gick förbi regeln att parentesen faller när kortnamnet redan står först. Komponenten skrev raden utan parentes. Nu används samma funktion överallt, och parentesen faller.

  **Nytt i standards:**

  - `NationalLaw.attestation?: Attestation`, med `attestedBy`, `session`, `sources`, `attested`, `notAttested` och `subject`. Blocket genereras ur registret och redigeras aldrig för hand här. `attested` och `notAttested` är listor av typen `AttestableField`, en union, så att en felstavning fäller typkontrollen i stället för att tyst läsas som "ej granskat". Schemat har `additionalProperties: false` och ingen `minItems` på `attested`, eftersom en tom lista är en giltig spärr.
  - `isNameAttested(law)` är grinden. Den läser `attested` och inget annat, och bara `subject: 'law-entry'` kan öppna den.
  - `resolveNationalLawReference(country, sector, lang)` och `NATIONAL_LAW_FALLBACK` har flyttat hit från motorn och komponenten. Båda bar varsin kopia, och kopiorna har glidit isär en gång redan (Intern #63/#66). Grinden sitter på varje väg som kan returnera ett namn, också US-grenen, där varje lag i kombinationen prövas för sig.
  - `sources` bär registrets källtext. Standardlistan över källor per land och anteckningarna om hur en källa nåddes ingår inte (Intern #94 fråga 1).

  Motorn återexporterar `resolveNationalLawReference`, så dess publika API är oförändrat.

- 18097bc: Tillgänglighetsutlåtandet kan nu säga hur bedömningen gjordes. Det nya fältet `reviewMethod` har tre värden:

  - `self-assessment`: organisationen har bedömt sin egen webbplats. Det är default.
  - `external-review`: en extern part har granskat webbplatsen, och utlåtandet namnger den.
  - `no-review`: tillgängligheten är uppskattad utan granskning.

  **Vad kunden ser.** Ingenting ändras om anroparen inte sätter fältet. Utlåtandet säger då att organisationen gjort en självskattning, precis som i dag och byte för byte. Med `external-review` står granskarens namn i avsnittet om hur webbplatsen testats, till exempel "Granskaren AB har gjort en oberoende granskning av Testkommunen." Valet läses bara ur fältet, aldrig ur efterlevnadsutfallet eller scanresultatet.

  Fälten finns i motorns `StatementMetadata` och i komponentens `AccessibilityStatementProps`. Motorn skickar dem vidare till komponenten, så HTML- och Markdown-utlåtanden säger samma sak. CLI:t har två nya flaggor, `--review-method` och `--reviewer`, och nycklarna `reviewMethod` och `reviewer` i config-filen. Ett okänt värde, eller en extern granskning utan granskare, stoppas innan skanningen börjar.

  **Två avsteg från kravspecen. Båda finns för att utlåtandet inte ska påstå något falskt.**

  1. **Granskaren har ett eget fält, `reviewer: { name, url? }`.** Kravspecen föreslog att återanvända `generatorTool`. Men `generatorTool` styr också sidfoten ("Genererad med hjälp av …"). Med granskaren där skulle sidfoten påstå att dokumentet genererats med granskaren. Sidfoten namnger därför verktyget som förut. Granskarens plats i texten fylls bara från `reviewer`, aldrig från `generatorTool`. `url` tas emot men renderas inte.
  2. **Extern granskning utan namngiven granskare är ett fel.** Motorn och komponenten kastar ett fel när `reviewMethod` är `external-review` och `reviewer.name` saknas eller är tomt. Med verktyget som standardvärde hade utlåtandet sagt "HolmDigital Regulatory Engine har gjort en oberoende granskning", alltså exakt felet i Intern #91.

  Nya tester läser alla mallar i båda mallsatserna, så en ny mall omfattas automatiskt. Mot den gamla koden fäller de 68 utlåtandetester i motorn och 51 i komponenten.

### Patch Changes

- 0538933: Intern #68: Australiens Digital Access Standard är borttagen ur lagdatan, eftersom intern regeringspolicy inte är ett lagrum.

  **Regeln som gäller framåt (Juno):** en post hör hemma i `national-laws.json` bara om ett bindande rättsligt instrument gör efterlevnaden obligatorisk och möjlig att göra gällande mot den som bär skyldigheten. Digital Access Standard är obligatorisk inom den australiska regeringens egen investeringsstyrning. Standarden har däremot ingen författning, ingen tredjepartsrätt, ingen tillsynsmyndighet utanför DTA och ingen domstolsväg.

  **Brytande ändringar, därav major:**

  - Posten `au-dta` finns inte längre. `getNationalLaws('AU')` ger nu en post, `au-dda`, och `getNationalLaw('au-dta', 'AU')` ger `null`.
  - `'DAS'` är borttagen ur `LegalFramework` och ur schemats `euFramework`. Kod som anropar `getNationalLawByFramework('DAS', …)` eller har ett uttömmande `switch` över `LegalFramework` med ett `'DAS'`-fall går inte längre att kompilera. Ta bort fallet. `getLegalFramework('DAS')` gav redan `null`.

  **Lagen i utlåtandet ändras inte.** Utlåtandet för Australien namngav redan Disability Discrimination Act 1992 i båda sektorerna. Det kom tidigare från en egen AU-gren i standards (`deriveEnforcementLaw`), i motorn (`resolveNationalLawReference`) och i komponenten. Grenarna fanns bara för att standarden, med scope `public`, annars vann väljarens företräde för exakt scope. Nu är de borttagna, och den generella väljaren ger samma lag, så tre handhållna speglar som kunde glida isär är borta. Med motorns gren försvann också dess hårdkodade reservtext med lagnamnet, en namnväg som gick förbi lagvalet.

  Digital Inclusion Standard, som är det dokument som faktiskt rör tillgänglighet, beskrivs i `docs/guides/eu-legal-framework.md` och finns inte i datan.

  **Det här ändras i kunddokumenten: avsnittet "Australian Government digital policy" visas bara för offentlig sektor** (Intern #94 fråga 4, Juno). Avsnittet beskriver en policy för federala myndigheter och ingen annan. Ett privat företag är varken "subject to" policyn eller en "Commonwealth agency", så i ett privat utlåtande var avsnittet sakligt fel, oavsett datumen. Ett australiskt utlåtande för privat sektor saknar nu avsnittet, och resten är oförändrat. Offentlig sektor är oförändrad.

  Mallarna har fått ett valfritt fält per avsnitt, `sectors`, som begränsar avsnittet till de angivna sektorerna. Det finns i både motorns mallar och komponentens, och ett avsnitt utan fältet gäller båda sektorerna som förut. Datumen i avsnittet (1 januari och 1 juli 2025) är belagda sedan tidigare men inte omverifierade den här omgången. Juno kontrollerar dem mot primärkällan när den svarar.

- f998d58: Intern #83, Karins beslut i #94 fråga 2: ett svenskt utlåtande för privat sektor anger hur tillsynen över LPTT är fördelad, i stället för att peka ut PTS för alla.

  **Det här ser kunden.** Tillsynsavsnittet i ett svenskt utlåtande för privat sektor lyder nu, ordagrant som Karin skrev det:

  > Tillsynen över lagen (2023:254) om vissa produkters och tjänsters tillgänglighet är uppdelad mellan flera myndigheter beroende på vilken tjänst som erbjuds: Post- och telestyrelsen ansvarar för elektronisk kommunikation, banktjänster och e-handelstjänster, Mediemyndigheten för audiovisuella medietjänster, Myndigheten för tillgängliga medier för e-böcker, och Konsumentverket respektive Transportstyrelsen för olika delar av persontransporttjänster.

  Förut stod där att PTS har ansvaret för tillsynen och att kunden kan anmäla till PTS. För ett buss-, tåg-, flyg- eller rederibolags webbplats är Konsumentverket tillsynsmyndighet, så meningen var fel för dem. Motorn vet inte vilken tjänst kunden driver, och därför anger avsnittet fördelningen.

  **Texten ersätter hela avsnittet.** Mallens två meningar om att anmäla till PTS och dess stycke om oskäligt betungande krav, tillgänglighetsredogörelsen och begäran om tillgängliggörande står inte längre i ett svenskt utlåtande för privat sektor. Det stycket hör till DOS-lagen och offentlig sektor.

  **Oförändrat:** offentlig sektor, alla andra länder och svensk privat sektor på andra språk än svenska. Det finns bara en svensk text än.

  **Nytt i standards:** `enforcement.statementText`, en språknycklad text för en lag vars tillsyn är delad efter tjänstetyp, och `getEnforcementStatementText(country, sector, lang)`. Funktionen har samma lagval som `resolveNationalLawReference` och samma lagnamnsgrind. Texten namnger lagen, så den används bara när lagnamnet är attesterat; annars vore den en väg förbi grinden. Motorn och komponenten läser den på samma sätt.

- c300588: Utlåtandet: ingen artikel framför lagnamnet, och fallback-fraser som passar sin mening (Intern #82, förberedelse).

  Flera mallar hade en artikel framför lagplatsen, till exempel "con la", "com a", "mit der", "met de" och "alla". För lagnamn med annat genus gav det fel redan i dag:

  - "con la Real Decreto 1112/2018"
  - "em conformidade com a Decreto-Lei n.º 83/2018"
  - "mit der Gesetz zur Umsetzung …"
  - i komponentens tyska inledning "im Einklang mit den nationalen Rechtsvorschriften zur Umsetzung der BITV 2.0", där BITV 2.0 är den nationella lagen och inte något som genomförs

  Med fallback-frasen, som bär sin egen artikel, blev meningen obegriplig: "con la los requisitos", "avec la la réglementation". Lagnamnsgrinden i #82 kommer att visa fallbacken i ungefär hälften av alla kombinationer av land och sektor.

  **Vad kunden ser nu:**

  - **HTML-utlåtanden på franska, spanska, nederländska, italienska och portugisiska** har ingen artikel framför lagnamnet. Det är samma meningsbyggnad som Markdown-mallarna redan hade.
  - **Tyska, båda formaten:** "im Einklang mit …", "mit … vereinbar" och "für die Überwachung der Einhaltung von … zuständig".
  - **Fallback-fraserna**, som visas när ingen lag kan namnges, står nu i den form deras mening kräver:
    - tyska: dativ, "den geltenden Barrierefreiheitsanforderungen"
    - polska: instrumentalis, "obowiązującymi wymaganiami dostępności"
    - finska: genitiv, "sovellettavan saavutettavuuslainsäädännön"
    - italienska och portugisiska: utan artikel, så att "a i" och "de os" inte kan uppstå

    Ingen rad visar fallbacken i dag, så den ändringen syns först när grinden i #82 tänds.

  Ett nytt test läser båda mallsamlingarna. Det fäller varje artikel direkt före lagplatsen på de sex språken, kräver instrumentalis för polska och genitiv för finska, och kräver att motorns och komponentens fallback-fraser är ordagrant identiska. Det kravet stod tidigare bara i en kommentar. Mot de gamla mallarna fäller testet 8 av 10.

- 318cc77: Tillgänglighetsutlåtandet: tre fel i hur mallens val `{A / B / C}` löstes. Alla tre har funnits i publicerade versioner och når kunddokument, både i CLI:ts Markdown- och HTML-utlåtanden och i komponenten på webbplatser.

  **1. Utlåtandet påstod en granskning som aldrig gjorts.** Sektionen om hur webbplatsen testats har ett eget val: självskattning, extern granskning eller uppskattning utan granskning. Det valet löstes på kundens efterlevnadsutfall, precis som valet om hur väl webbplatsen uppfyller kraven.

  - En kund som var **delvis förenlig** fick "HolmDigital Engine har gjort en oberoende granskning av …", alltså en extern granskning som aldrig ägde rum. Det gällde alla 16 språk.
  - En kund som **inte var förenlig** fick "Vi har uppskattat tillgängligheten utan granskning", fast en automatisk granskning just hade gjorts.

  Metodvalet ger nu alltid självskattning, eftersom ett verktyg som kunden själv kör är en självskattning.

  **2. Lagnamn med snedstreck klövs.** Värdena byttes in i mallen innan valen löstes, och valparsern delar på "/". Ett lagnamn som "Real Decreto 1112/2018" eller "(Tillgänglighetslagen / LPTT)" delades därför mitt i. Så här blev det för svensk privat sektor:

  | Kundens utfall  | Före rättelsen                               |
  | --------------- | -------------------------------------------- |
  | Förenlig        | Lagnamnet klipptes av                        |
  | Delvis förenlig | Meningen blev "LPTT)."                       |
  | Inte förenlig   | Kunden fick meningen för **delvis** förenlig |

  Samma fel fanns för Spanien, Portugal, Irland, Finland, Tyskland (privat), Nederländerna (privat) och för varje organisationsnamn som innehåller "/". Värdena byts nu in först efter att valen lösts.

  **3. Komponentens engelska mallar gick förbi lagvalet (bara `@holmdigital/components`).** Mallarna för en-gb, en-us och en-ca hårdkodade lagnamn, samma fel som motorns mallar rättades för i 3.3.8. Den rättelsen nådde aldrig komponenten, och CLI:ts HTML-utlåtanden renderas med komponenten. Följden var:

  - Brittisk privat sektor fick regleringen för offentlig sektor.
  - Amerikansk privat sektor fick Section 508, som bara gäller federala myndigheter.
  - Kanada fick Ontarios AODA som landets lag.

  Mallarna använder nu `{<national_law>}` som resten.

  Ett komponenttest krävde att AODA skulle stå i det kanadensiska utlåtandet, och det passerade just därför att mallen gick förbi lagvalet. Testet är nu omvänt. Nya tester läser mallarna i stället för att räkna upp fraser per språk, så en ny mall omfattas automatiskt. Mot den gamla koden fäller de 37 komponenttester och alla metodtester för delvis och ej förenlig i motorn.

- Updated dependencies [9bdf720]
- Updated dependencies [0538933]
- Updated dependencies [e92c075]
- Updated dependencies [f998d58]
- Updated dependencies [18097bc]
- Updated dependencies [c29822b]
- Updated dependencies [c300588]
- Updated dependencies [318cc77]
  - @holmdigital/standards@5.0.0
  - @holmdigital/components@4.2.0

## 3.3.13

### Patch Changes

- 4f6ef65: Bevakning #8: `html-validate` 11.5.6 till 11.16.0, med belagd nolldrift i utfallet.

  Beroendet var exakt pinnat utan caret, alltså avsiktligt fruset, eftersom dess fynd
  renderas för kund i CLI:ns avsnitt "Structural HTML Issues" och som `htmlErrorsCount`
  i HTML-rapporten. En bump får därför inte göras utan att utfallet jämförs först.

  **Verifiering, före och efter.** Motorns exakta konfiguration
  (`src/core/html-validator.ts` rad 20 till 31) kördes mot samma elva hämtade sidor
  (referenssetet holmdigital.se plus webperf topp 10 offentlig sektor) med båda
  versionerna. Samma bytes in i båda, så sidbrus är uteslutet:

  - 924 fynd totalt i båda versionerna
  - 26 regler i båda, identisk regeluppsättning
  - 0 av 11 sidor med någon skillnad, per regel och per antal

  **Den nya `aria`-optionen ändrar ingenting för oss.** Optionen saknas helt i 11.5.6
  och har `"default": "1.2"` i 11.16.0, läst i paketets eget konfigurationsschema
  (`dist/schema/config.json`), inte i changelogen. ARIA 1.2 är det beteende vi redan
  hade, så 1.3 kräver ett aktivt val vi inte har gjort.

  Scoren berörs inte i något fall: den räknas enbart på axe-härledda fynd
  (`src/core/regulatory-scanner.ts` rad 852 till 860), aldrig på html-validate.

- 370e035: React 18 stöds igen (Intern #89, fynd 1).

  Motorn har `react` och `react-dom` som körberoenden, eftersom HTML-utlåtandet renderas med `renderToStaticMarkup`. Spannet var `^18.3.1 || ^19.0.0`, men en Dependabot-grupp för minor och patch (PR #109, 2026-07-28) skrev om det till `^19.2.8` utan changeset. Varje motorversion sedan dess har därför stängt ute React 18, trots att motorn renderar korrekt med React 18.3.1. Det är verifierat 2026-09-24 med de packade paketen i ett rent projekt.

  Spannet är nu återställt till `^18.3.1 || ^19.0.0`, och ett test låser det. Grundorsaken är också rättad. Dependabot höjde spann även när den nya versionen redan rymdes i dem, och undantaget för React-majors stoppade inte det, eftersom det bara gäller majors. Med `versioning-strategy: increase-if-necessary` lämnas ett spann som redan tillåter versionen orört, och bara låsfilen uppdateras.

- Updated dependencies [94022ff]
  - @holmdigital/standards@4.2.2

## 3.3.12

### Patch Changes

- 67b6231: Intern #53 steg 1 — protokollgrinden i CLI:t stod tom, och därför öppen.

  Kontrollen fanns. Den gjorde rätt. Den anropades på rätt ställe:

  ```ts
  if (!isValidUrl(url)) {
    // ... validation ...
  }
  ```

  Kroppen var tom. `isValidUrl` räknade ut rätt svar och svaret kastades bort, så `file:///etc/passwd` gick rakt in i skanningen. Enligt `git log -S` har det sett ut så sedan `912480e` i februari.

  Det är värre än ingen kontroll alls: den som läser koden och letar efter validering hittar den och drar slutsatsen att den sker. **Vi gjorde precis det** — i Intern #74 rapporterade vi att ett protokoll-allowlist fanns i CLI-lagret. Det gjorde det inte.

  Grinden ligger nu i en egen modul (`cli/url-guard.ts`, samma skäl som `parse-options.ts`: `index.ts` anropar `program.parse()` på modulnivå, så det som ska testas måste ligga utanför) och **kastar i stället för att returnera en boolean**. Ett kastat fel kan inte tappas bort av en tom if-sats — anroparen måste fånga det eller krascha, och båda utfallen är ärliga.

  `http` och `https` släpps igenom. `file:`, `data:`, `javascript:`, `chrome:` och allt annat avvisas med ett fel som namnger schemat, och CLI:t avslutar med 1. Sju regressionstester, varav det som betyder något är att `file://` inte längre passerar.

  **Spärren mot privata adresser och metadatatjänsten ingår INTE.** Den är steg 2 i #53, ett produktbeslut med opt-out (`--allow-private-hosts`) som kan bli en MAJOR, och den ska inte smygas in under en akut protokollfix.

- 982d522: Intern #75 — escapa axe- och regeldatahärlett innehåll konsekvent i utvecklarrapporten.

  Uppföljning på #74. Där var scan-URL:en, som är rå CLI-indata, en verklig sårbarhet. Under den fixen visade en PoC mot varje fält att ytterligare nio renderades rått i utvecklarrapporten, medan klarspråksrapporten redan escapade flera av dem. Samma malldrift, ett steg vidare.

  **Inget av fälten är angriparstyrt i dag** — `ruleId` och `wcagCriteria`/`en301549Criteria` kommer ur axe-cores egen regelidentitet och taggmappning, `dosLagenReference` och `eaaDeadline` ur vår lagdata, `priorityRationale` ur vår i18n, och `remediation.component` är `undefined` från skannern. Det här är alltså en förebyggande åtgärd, inte en sårbarhetsfix.

  Escapade: `report.ruleId` (båda sektionerna), `wcagCriteria`, `en301549Criteria`, `dosLagenReference`, `legalContext.eaaDeadline`, `holmdigitalInsight.priorityRationale`, `remediation.component`.

  **`diggRisk` byggdes in i ett CSS-klassnamn** med `` `badge-${diggRisk}` ``, alltså ren strängkonkatenering in i ett attribut. `escapeHtml` skyddar inte attributkontext som en textnod, så ett oväntat värde kunde bryta ut ur `class=""`. Klassen slås nu upp i en fast tabell: en nyckel som inte finns ger tom sträng, aldrig ett nytt attribut.

  **Det som gör ändringen värd mer än nio escapes: ett svep.** Ett nytt test läser mallfilen och underkänner varje `${report.x}`/`${result.x}` som inte går genom `escapeHtml` eller står i en uttrycklig undantagslista med skäl. Att escapa nio fält hjälper inte mot det tionde som läggs till om ett halvår, och just den glidningen är vad både #74 och #75 handlar om.

  Två av mina egna testförsök var fel och är värda att nämna, eftersom båda felen är lätta att göra igen:

  - Det första badge-testet letade efter substrängen `onmouseover=alert(1)` och "hittade sårbarheten" i korrekt escapad utdata. `escapeHtml` har ingen anledning att koda `=`, `(` eller blanksteg i en textnod — det som gör en payload ofarlig där är att citattecknen är kodade. Testet prövar nu strukturen i stället: klassattributet stängt och tomt, citattecknen kodade.
  - Det första svepet sökte på `report.` i råtexten och träffade fjorton `t('report.x')`-anrop, eftersom i18n-nycklarna heter så. Det strippar nu stränglitteraler först.

- Updated dependencies [982d522]
  - @holmdigital/standards@4.2.1

## 3.3.11

### Patch Changes

- 66a7f8c: Escapa scan-URL och axe-härledd text i den genererade HTML-rapporten.

  Utvecklar- och inconclusive-rapporten skrev in `result.url` via `t()` (som inte escapar) rakt i HTML:en, medan klarspråksrapporten redan escapade. En scan mot en URL som innehåller markup kunde därmed injicera HTML/script i rapporten — en risk när rapporter delas som artefakter, och en skarp vektor dagen skanningen körs hostad (jfr #53). Nu escapas `result.url` i både utvecklar- och inconclusive-mallen, `reasoning`/`swedishInterpretation`/`remediation.description` escapas konsekvent, och `escapeHtml` kodar även `"` och `'`. Regressionstester tillagda. (intern#74)

## 3.3.10

### Patch Changes

- f73caa5: Intern #63 och #66 — lagraden upprepar inte längre namnet, och 14 länder får rättad lagdata i utlåtandet.

  Lagdatan rättades i `@holmdigital/standards` (41 fältändringar, se dess changeset). Motorn plockar upp allt automatiskt, men två poster började rendera namnet **två gånger i rad** när fälten efter attesteringen råkade säga samma sak:

  ```
  Lov om tilgængelighedskrav for produkter og tjenester (Lov om tilgængelighedskrav for produkter og tjenester)
  Accessible Canada Act (S.C. 2019, c. 10) (Accessible Canada Act)
  ```

  Båda fälten var var för sig korrekta mot primärkälla, så **felet syntes inte i någon datadiff.** Det syntes när dokumentet renderades.

  `resolveNationalLawReference` utelämnar nu parentesen när kortnamnet är ett **prefix** av det långa, eftersom den då inte bär någon ny information. Regeln fångade två fall utöver de uppenbara: `pt-eaa` där kortnamnet plus ` de 6 de dezembro` blev det långa, och `dk-wad` där `law` är en ren avkortning. `(DOS-lagen)` och `(DL 83/2018)` är inga prefix och står kvar, vilket är hela poängen.

  Två nya tester: ett som sveper 16 länder × 2 sektorer efter upprepningar, och ett som hindrar att dedupliceringen äter upp parentesen där den bär information.

- Updated dependencies [f73caa5]
- Updated dependencies [f73caa5]
  - @holmdigital/components@4.0.2
  - @holmdigital/standards@4.1.1

## 3.3.9

### Patch Changes

- c96eb15: Intern #63 — tillsynsmyndigheten i utlåtandet får landets eget namn.

  `{<enforcement_body>}` läser `getEnforcementBody()`, som nu härleds ur `national-laws.json`. Fyra länders utlåtanden namnger därmed en annan myndighet än i går, och i samtliga fall är det den datan alltid pekat ut:

  | Land | Sektor    | Före                                                                                | Efter                                                                          |
  | ---- | --------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
  | GB   | offentlig | Equality and Human Rights Commission                                                | Central Digital and Data Office (CDDO)                                         |
  | NL   | offentlig | Logius                                                                              | Ministerie van Binnenlandse Zaken en Koninkrijksrelaties                       |
  | DE   | privat    | Federal Network Agency (Bundesnetzagentur)                                          | Marktüberwachungsbehörden der Länder                                           |
  | SE   | båda      | `Agency for Digital Government (Digg)` / `Swedish Post and Telecom Authority (PTS)` | `Digg (Myndigheten för digital förvaltning)` / `PTS (Post- och telestyrelsen)` |

  Det sista är Intern #65 fynd 3: ett svenskt dokument bar ett engelskt myndighetsnamn bredvid ett korrekt svenskt lagnamn.

  Norsk privat sektor är oförändrad — tillsynssektionen utelämnas fortfarande helt (Intern #23 Fynd B), nu genom en uttrycklig undertryckning i standards i stället för genom en tom rad i en handskriven tabell.

  AU-grenens kommentar speglar Junos slutgiltiga avgörande 2026-09-11: `au-dda` är Australiens enda bindande instrument i båda sektorerna, och uppslaget är entydigt nu när `au-dta` har en egen ramverkskod.

- Updated dependencies [c96eb15]
  - @holmdigital/standards@4.1.0

## 3.3.8

### Patch Changes

- 78db575: Intern #65 fynd 5 och 6 — tre mallar hårdkodade lagnamn och gick förbi lagvalet.

  Lagvalet var rätt sedan #64. Dokumentet sa ändå fel, eftersom `en-ca.json`, `en-gb.json` och `en-us.json` bar lagnamnen i klartext i stället för `{<national_law>}`. **Fixen i #64 var byggd och osynlig precis där den spelade roll.**

  | Land                      | Dokumentet sa                                                                         | Dokumentet säger nu                                            |
  | ------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
  | CA, båda sektorerna       | `the Accessible Canada Act and the Accessibility for Ontarians with Disabilities Act` | Accessible Canada Act, aldrig Ontarios provinslag              |
  | GB privat                 | `the Public Sector Bodies … Regulations 2018` (offentliga sektorns regelverk)         | fallback-frasen — GB har ingen EAA-post                        |
  | US, `technical`-sektionen | `Section 508 of the Rehabilitation Act` i båda sektorerna                             | ADA Title II & Section 508 för offentlig, Title III för privat |

  US-fallet är värt att notera särskilt: `intro` och `enforcement` i `en-us.json` var redan korrekta, så samma dokument kunde säga **ADA Title III i ett stycke och Section 508 i nästa**.

  Sju fält, sju rader, ingen logikändring. Alla 16 mallar är svepta — det var exakt dessa tre.

  **Det som ändras för anropare:** de tre locales namngav tidigare sitt eget lands lag oavsett `country`. Nu följer de `metadata.country` som alla andra mallar. Ett `--lang en-ca` utan `--country CA` ger alltså inte längre kanadensisk lag av en slump.

  Sex nya tester, varav två sveper **alla** mallar mot **alla** lagnamn i datan, så en ny mall eller en ny lag fångas utan att någon behöver minnas det här. Ett av dem spärrar tom lagrad för alla 17 länder × 2 sektorer.

  Tre befintliga tester **låste fast defekten** — de krävde lagnamnet i klartext och gick grönt just för att mallen gick förbi lagvalet. De är rättade, med kommentar om varför.

- Updated dependencies [78db575]
  - @holmdigital/standards@4.0.1

## 3.3.7

### Patch Changes

- 46a8ed8: Intern #63 — privat sektor i Frankrike, Danmark och Spanien får ett namngivet lagrum.

  Tre av EU-länderna vi säger oss täcka saknade EAA-transponering i lagdatan. En privat kund i något av dem fick ingen lag namngiven alls i sin tillgänglighetsredogörelse, bara omskrivningen "applicable accessibility requirements", trots att EAA gäller i alla tre sedan 2025-06-28. Lagposterna finns nu i `@holmdigital/standards`, och motorn plockar upp dem via `getNationalLawForSector()`:

  | Land | Sektor | Före                   | Efter                                                 |
  | ---- | ------ | ---------------------- | ----------------------------------------------------- |
  | FR   | privat | ingen lag, omskrivning | Code de la consommation, art. L. 412-13               |
  | DK   | privat | ingen lag, omskrivning | Lov om tilgængelighedskrav for produkter og tjenester |
  | ES   | privat | ingen lag, omskrivning | Ley 11/2023, de 8 de mayo                             |

  Tillsynsmyndigheten för fransk privat sektor ändras från Arcom till **DGCCRF**. Arcom var fel som generellt påstående: dess mandat omfattar bara tillgång till audiovisuella medietjänster samt e-böcker. För spansk privat sektor namnges inte längre Ministerio de Consumo, som inte är tillsynsmyndighet enligt lagen — Ley 11/2023 art. 27.3 lägger tillsynen hos de autonoma regionerna.

  Offentlig sektor i de tre länderna är oförändrad, och inget annat land rör sig.

  Läsningen av `enforcement` i `{<enforcement_body>}` är nu skyddad: fältet är valfritt i standards 4.0.0, och saknas det faller motorn till `getEnforcementBody()` i stället för att rendera ett tomt myndighetsnamn i kundtext.

- Updated dependencies [46a8ed8]
- Updated dependencies [46a8ed8]
  - @holmdigital/components@4.0.1
  - @holmdigital/standards@4.0.0

## 3.3.6

### Patch Changes

- 7a6dfb7: Intern #64 — lagvalet går nu på land + scope + inForce, aldrig på `euFramework`, och en lag som inte trätt i kraft renderas aldrig som gällande rätt.

  **M4, felet som nådde kund.** `inForce` deklarerades i typen och lästes ingenstans. `us-hhs-section-504` har `inForce: false` med ikraftträdande 2027-05-11, men namngavs ändå som bindande lag i tillgänglighetsredogörelsen för amerikansk privat sektor. En lag som inte trätt i kraft får aldrig stå som gällande rätt i ett dokument kunden lämnar ifrån sig som sitt eget. Filtret gäller nu båda ställen där en lagpost renderas, även tillsynsmyndigheten.

  **M1, lagvalet.** Den gamla raden frågade efter ramverk EAA på privatspåret och WAD annars. Två följder, båda fel: en lag med `scope: 'both'` blev osynlig för privatspåret om dess ramverk inte råkade heta EAA, och en lag vars ramverk varken var WAD eller EAA kunde aldrig väljas alls. Nu används `getNationalLawForSector()`.

  Fyra av 34 utfall ändras, och alla fyra är de rapporterade felen:

  | Land | Sektor    | Före                            | Efter                                              |
  | ---- | --------- | ------------------------------- | -------------------------------------------------- |
  | NO   | privat    | ingen lag, fallback-fras        | Forskrift om universell utforming av IKT-løsninger |
  | US   | privat    | ADA Title III **& Section 504** | ADA Title III                                      |
  | CA   | offentlig | **AODA** (Ontarios provinslag)  | Accessible Canada Act                              |
  | CA   | privat    | ingen lag, fallback-fras        | Accessible Canada Act                              |

  Inga andra utfall rör sig. AU och US behåller sina egna grenar: AU bär två DDA-lagar och hade tyst bytt till `au-dta` om den routats genom sektorsväljaren, vilket ingen bett om.

  Ett test som fanns låste fast defekten — det krävde att Section 504 nämndes för amerikansk privat sektor. Det är vänt, och ersatt av en generell spärr som failar om **någon** post med `inForce: false` når kundtext, för något land eller sektor. Nästa framtida lag fångas av samma test utan att någon behöver minnas den.

- Updated dependencies [7a6dfb7]
  - @holmdigital/standards@3.1.0

## 3.3.5

### Patch Changes

- d7753d4: Intern #25 — Puppeteer 25.4.0 → 25.6.0, verifierat neutral före bump.

  Kontrollkörning av **tre** versioner mot åtta referenssajter: 25.2.1 (Chrome 150.0.7871.24), 25.4.0 (Chrome 151.0.7922.47) och 25.6.0 (Chrome 151.0.7922.77). Referenssetet är sex av webperfs topp-10 offentlig sektor från Intern #18, plus apotea.se som cookie-tung e-handel och zeppelin-cat.se som carousel-tung sajt.

  **Noll skillnader på alla åtta**, jämfört på score, complianceStatus, regeluppsättning, WCAG-kriteriemappning och antal felnoder. Även apotea, som ger 5 fel över 13 noder, är identisk i alla tre versionerna.

  Det täcker in båda de behaviorrelevanta delarna: cookie-/swap-normaliseringen i 25.3.0, UA-ändringen i 25.5.0 (motorn sätter ändå alltid sin egen user agent via `page.setUserAgent`, så den ändringen kan inte träffa oss) och out-of-process-iframe-fixen i 25.6.0.

  Lockfilen rör bara puppeteer och dess egna beroenden (`@puppeteer/browsers` 3.0.6 → 3.2.0, `modern-tar` 0.7.7 → 0.8.5). Inga nedgraderingar, inga nya sårbarheter — de fyra `npm audit` rapporterar är pre-existerande dev-verktyg (vitest) och transitiva, opåverkade av bumpen. Den stale `packages/engine`-posten i lockfilen (3.3.2) rättades till 3.3.4 på köpet.

## 3.3.4

### Patch Changes

- 1e5d68b: Intern #56 — lagraden bygger nu på Junos tre-grensmodell, och needs-review-texten slutar påstå att posterna inte är hinder.

  **Rättar en överdrift jag släppte i 3.3.3.** Lydelsen för `region` och `heading-order` sa "WCAG 2.2, framgångskriterium 1.3.1 ... (nivå A)". Juno belade mot primärkälla att den påstår ett lagkrav som inte finns: axe taggar båda `best-practice` utan wcag-tagg, SC 1.3.1 kräver varken sekventiell rubrikordning eller att allt innehåll ligger i landmärken, och närmaste kriterier är 2.4.10 (AAA) respektive 2.4.1 (där en skiplänk räcker). Vilmas fastställda lydelse ersätter den, och gäller **båda** sektorerna — det är en klassningsfråga, inte en sektorsfråga, så offentlig sektor får den också i stället för det tidigare "Lagrum okänt".

  **Tre grenar, inte två.** Juno gick igenom alla 48 regler individuellt i stället för att generalisera från två. En tvågrensmodell klassar `color-contrast` fel: den är en riktig WCAG 1.4.3 AA-brist, inte god praxis.

  - **gren 1, 38 regler** — formellt lagkrav. Offentlig citerar DOS-lagen 10 §, privat citerar lagen om vissa produkters och tjänsters tillgänglighet (2023:254) 6 och 9 §§. Båda med kriterium och titel ur regeldatan.
  - **gren 2, 7 regler** — god praxis, samma text för båda sektorerna.
  - **gren 3, 3 regler** (`target-size`, `dragging-movements`, `focus-not-obscured`) — riktiga WCAG 2.2 AA-kriterier som ännu inte är bindande. Skiljs från gren 2: de ÄR framgångskriterier, de är bara inte refererade i EUT än.

  Grenen härleds ur fält rapporten redan bär. Den härledningen reproducerar Junos 38/7/3 exakt, vilket ett test låser mot regeldatan.

  **Privat gren 1 gissar aldrig en EN 301 549-version.** Juno kunde inte belägga vilken version som är citerad för lag 2023:254 mot primärkälla, så raden går ut med markeringen kvar.

  **Datavarning inbyggd i koden:** lagraden får aldrig byggas från `legalContext`. Blocket finns på 45 av 48 regler med identisk text, inklusive alla sju best practice-regler, och kan därför inte skilja lagkrav från god praxis.

  **18 strängar rättade** (9 språk × `needs_review_intro`/`needs_review_note`). Den gamla texten påstod att needs-review-posterna "inte är hinder". Sanningen är att de varken är godkända eller underkända — en människa avgör. Karins källverifierade lydelser säger det. Tar samtidigt bort tankstrecken ur de nycklarna.

## 3.3.3

### Patch Changes

- 69a67c9: Intern #56 — klarspråksrapportens lagrad påstod DOS-lagen även för privata kunder.

  `klarsprakLegalLine` returnerade hårdkodat `"Lagkrav: DOS-lagen (2018:1937), 10 §."` och tog ingen sektor. DOS-lagen gäller **offentlig** sektor, så varje privat kund som fick en klarspråks-PDF pekades mot fel lag — i utgående kundtext. `--sector private` slog igenom på rapportens toppsammanfattning men nådde aldrig lagraden per fynd.

  Funktionen tar nu `{ sector, ruleId }`. **`ruleId` behövs, inte bara sektor:** Junos godkända lydelser är nycklade på regel, inte kriterium — `region` och `heading-order` citerar båda 1.3.1 men skiljer sig i svansen ("sidstruktur" vs "rubrikstruktur").

  För `sector: 'private'` nämns DOS-lagen aldrig. De tre regler Juno godkänt lydelser för får dem ordagrant; övriga faller på den redan godkända "lagrum okänt"-raden i stället för påhittad juridik — vilket dessutom är sant i sak, eftersom EAA:s tillämplighet på en enskild privat aktör beror på om tjänsten är konsumentriktad och inte går att avgöra ur en URL. Byts när Juno definierat en generell privat lydelse.

  Sektorn trådas till alla tre anropsställen: `--plain` (terminal), plain-HTML/PDF och widget-JSON:ens `legalBasis`.

  `opts` är optionellt, så **offentlig sektor är byte-identisk** — verifierat live mot en riktig sajt, och de befintliga testerna från #29 passerar oförändrade. Sidoeffekt: för privat sektor får `region` och `heading-order` nu riktig vägledning i stället för "Lagrum okänt", som de fick före ändringen.

## 3.3.2

### Patch Changes

- bc8bcf9: Intern #43 fynd 1 (Mejas exit-kod-fynd) — en INCONCLUSIVE-scan ger nu non-zero exit **oavsett flaggor**.

  3.3.0 satte `complianceStatus: INCONCLUSIVE` korrekt, men exit-1:an låg bakom `--ci`. En default-körd CLI gav därför **exit 0** på en omätt interstitial-sida — samma kod som ett PASS — så ett skript eller en pipeline som läser `$?` såg fortfarande grönt på en sida vi aldrig mätte.

  En INCONCLUSIVE-scan är en **misslyckad mätning**, inte ett utlåtande. PASS och FAIL är lyckade mätningar och lyder under `--ci`-gaten som förut; INCONCLUSIVE hör i stället ihop med scanfel-grenen, som alltid exit:at 1 oavsett flaggor. Exit:en ligger sist i flödet, så banner, JUnit-fil och moln-besked hinner skrivas först.

  Verifierat end-to-end mot en lokal interstitial-fixtur: interstitial utan `--ci` → **exit 1**; vanlig sida → **exit 0**; `--json` på interstitial → giltig JSON (`INCONCLUSIVE`, `score: 0`, `reports: []`) **och** exit 1.

- Updated dependencies [bc8bcf9]
  - @holmdigital/standards@3.0.6

## 3.3.1

### Patch Changes

- 62e0dfe: Intern #39 — EN-9.x-taggen som `en301549Criteria`-fallback för ärligt omappade fynd.

  För ett fynd utan mappning i vår databas (t.ex. `meta-viewport`, vars WCAG 1.4.4 inte finns i DB) blev `en301549Criteria` `'Unknown'` — trots att axe bär EN-referensen ordagrant i taggmängden (`EN-9.1.4.4`). Ny exporterad `en301549FromTags(tags)` parsar `EN-9.x[.x[.x]]` ur taggarna (framework-taggen `EN-301-549` matchas medvetet inte) och används som **fallback endast** i violation-vägarna (full + light) när vi annars skulle sätta `'Unknown'`.

  Rör aldrig matchade fynd — regeldatan går alltid först (`report?.en301549Criteria || en301549FromTags(...) || 'Unknown'`). Best practice behåller `'N/A'`. `enrichIncompletes` (needs-review, sätter `''`, inte `'Unknown'`) lämnas orörd. Uppföljning av #27 (Mejas EN-9.x-fråga), utanför KRAV-13.

  Tester: 10 i `intern-39.test.ts` (parser + omappat→EN-9.x i båda vägar + matchat behåller regeldata + saknad tagg→Unknown).

## 3.3.0

### Minor Changes

- b1fb148: Intern #43 fynd 1 (omarbetning) — en interstitial-/vänta-/challenge-scan ger nu ett ärligt INCONCLUSIVE-resultat i stället för en vilseledande score.

  Detektionen (`interstitialSuspected`, 3.2.0) räckte inte: motorn scannade fortfarande vänta-sidan och emitterade en vanlig score/compliance (t.ex. w3.org → `score 85, FAIL, 2.2.1` — ett artefakt av vänta-sidans egen meta-refresh). En falsk 85 är värre än ett ärligt "kunde inte mäta" (Karins live-regression 2026-08-27).

  **Nu:** när `interstitialSuspected` är sant kortsluter scan() till ett INCONCLUSIVE-resultat — vänta-sidans egna artefakter släpps (`reports: []`), `stats` nollas, `score` är `0`, och `htmlValidation`/`noScript` (som också mätte fel sida) hängs inte på.

  **⚠️ Kontraktsändring — `complianceStatus` är nu `'PASS' | 'FAIL' | 'INCONCLUSIVE'`.** Konsumenter som grenar på fältet MÅSTE hantera det nya `INCONCLUSIVE`-värdet. Läs `complianceStatus` FÖRST — ett INCONCLUSIVE-`score` (0) är inte ett betyg; `metadata.interstitialSuspected` bär varför.

  Alla reportrar säger det ärligt i stället för att visa ett rent/underkänt resultat:
  - **CLI** (dashboard/light): en tydlig "kunde inte skanna riktigt innehåll"-banner, aldrig "0/100". `--plain` får ett klarspråksbesked för icke-tekniska mottagare.
  - **JUnit**: ett `<error>`-testcase med `errors="1"` i stället för "0 tests" (som såg ut som PASS i CI).
  - **HTML** (developer + plain): en ärlig banner i stället för ett score-kort.
  - **CI**: exit 1 (inte falskt grönt) + en `::warning::`-annotering.
  - **Moln**: en INCONCLUSIVE-scan laddas aldrig upp (inget riktigt innehåll att ingesta; moln-API:ts `compliance_status` är i praktiken PASS/FAIL).
  - **Tillgänglighetsredogörelse** (`--statement`): genereras inte (skulle annars påstå "inga brister" från en omätt sida).

  Nya i18n-nycklar (`cli.inconclusive_*`, `report.inconclusive_*`, `plain.inconclusive`) i alla nio locales. Exporterar `getStandardsVersion` (redan från 3.2.0) oförändrad. 12 tester i `intern-43.test.ts` (INCONCLUSIVE-kortslutning + kontroll-PASS + JUnit + HTML).

## 3.2.0

### Minor Changes

- 66e5f9b: Intern #43 — två robusthetsfynd i motorn.

  **Fynd 1 — interstitial-/vänta-/challenge-detektion.** En sida som fortfarande är en "Vänta…"-/bot-challenge-/omdirigeringssida efter hydration-waiten (t.ex. en Cloudflare-challenge eller en meta-refresh-mellansida) mättes tidigare av axe som om den vore det riktiga innehållet, vilket gav ett vilseledande resultat för en platshållarsida. Motorn känner nu av detta (`isInterstitialPage`, exporterad): en tydlig vänta-titel, ELLER en meta-refresh på en nästan tom sida. När det upptäcks sätts `ScanMetadata.interstitialSuspected: true` och en varning loggas som föreslår ett högre `--wait-for-hydration <ms>`. Rådgivande — påverkar aldrig score, stats eller compliance. En kort men riktig sida flaggas inte.

  **Fynd 3 — `standardsVersion` blev "unknown".** `getStandardsVersion()` (nu exporterad) resolvade `@holmdigital/standards/package.json`, men standards `exports` exponerade inte den subpathen, så anropet föll på `ERR_PACKAGE_PATH_NOT_EXPORTED` och versionen i metadata blev `unknown`. Fixas av standards patch-släpp (exponerar `./package.json`); motorn läser nu den riktiga semvern.

### Patch Changes

- Updated dependencies [66e5f9b]
  - @holmdigital/standards@3.0.5

## 3.1.5

### Patch Changes

- 2dc20f1: Harden the axe-rule → criterion mapping so a correct label can never depend on file order (Intern #27 KRAV-13, K3). The functional fix already shipped (Intern #30/#29): the engine derives the WCAG criterion from axe's own `wcagNNN` tags and looks a rule up by `wcagCriteria`, in both the full and the light path. But a criterion held by several of our rules (e.g. 1.3.1, held by `info-and-relationships` plus seven self-matching landmark/heading rules) resolved to whichever rule came first in the data. It now **prefers a general rule over a self-matching one** — a rule whose id is an axe rule id, only reachable via the direct id match — and uses a self-matching rule only when it alone holds the criterion (so a future axe rule on e.g. `wcag143` still maps to `color-contrast` instead of silently going unmapped). The self-matching set is derived from axe's own rule list, not a hardcoded table.

  Adds the full KRAV-13 red-test suite with verbatim axe tag arrays (RT1–RT8), the two regression guards (RG1–RG2), the K3 order-independence test, and the K6 measurable outcome (every installed axe rule through the mapping asserts **zero silent errors**). No behaviour change for any finding that was already correct.

## 3.1.4

### Patch Changes

- 15e4bbf: Fix two defects in the generated accessibility statement (Intern #23 Fynd B). For a **private Norwegian** entity the "Tilsyn" (enforcement) section rendered with empty holes — "​ har ansvaret for tilsyn med …" — because `NO.eaa` has no supervisory authority (private Norwegian actors are bound by the requirements but there is no market-surveillance body to name). The empty section also implied a reporting duty a private actor does not have. The enforcement section is now **omitted entirely** when there is no authority to name (the data is unchanged — `.eaa` is deliberately not filled with the public-sector uu-tilsynet). Separately, a title-less template section (present in every locale, holding the conditional non-compliance list) rendered as a bare **"## undefined"** heading that reached the customer; a section with no title now renders its content without a heading, and sections that resolve to empty are dropped. No change to any statement that has an authority (e.g. Norwegian public sector still names uu-tilsynet).

## 3.1.3

### Patch Changes

- cfefbbf: Show the legal basis to the customer (Intern #29). The DOS-lagen reference corrected in Intern #28 never reached the two surfaces where it matters most — the klarspråk report and the public scan widget.

  **Klarspråk (`--plain` + plain HTML):** each finding now carries a one-line legal basis, in Juno's approved Swedish wordings, branched on the content of `dosLagenReference` (order matters — the WCAG 2.2 case is tested before the default so a not-yet-binding criterion is never labelled a legal requirement):
  - a real DOS-lagen A/AA requirement → `Lagkrav: DOS-lagen (2018:1937), 10 §.`
  - a WCAG 2.2 criterion (`ännu inte lagkrav`) → `Ännu inte lagkrav under DOS-lagen (WCAG 2.2-kriterium). Blir bindande när EN 301 549 V4.x refereras i EU:s officiella tidning.`
  - unmapped / a non-law fallback phrase → `Lagrum okänt. Fyndet kunde inte kopplas till ett specifikt lagrum.`

  `--plain` and the plain HTML share one helper (`klarsprakLegalLine`) so they cannot drift apart. Swedish only for now (Juno approved Swedish wordings). "10 §" is not derived blindly from data — flag Juno if `standards` ever emits a different paragraph for a requirement.

  **Light mode:** `enrichResultsLight` filled `dosLagenReference`/`en301549Criteria` with empty strings, so the widget never saw the reference. It now resolves the rule the same way `enrichResults` does (direct id → criterion fallback, Intern #30) and fills both fields; an unmapped finding says the legal basis is unknown, never an empty string or a phrase posing as a law. The light-JSON `topIssues` gains a single `legalBasis` field carrying the same short three-case klarspråk as `--plain` (not the raw string — otherwise the WCAG 2.2 findings would read as legal requirements in the widget). Light-JSON stays compact.

  No change to the developer report, JUnit, GitHub Actions or full JSON.

## 3.1.2

### Patch Changes

- 389d889: Fix: the engine no longer mislabels a rule when axe's rule id is not a direct match in our database (Intern #30). The old fallback matched on any shared tag and took the first entry in file order — `color-contrast` (which carries the `wcag2a`/`wcag21aa` level tags) therefore won every rule bearing a level tag, so an image with no `alt` was reported to the customer as a contrast failure on a button, with the wrong WCAG criterion, wrong remediation and wrong legal reference (68 of 77 mapped axe rules affected).

  The fallback now derives the WCAG **criterion** from axe's own `wcagNNN` tags (`wcag111` → 1.1.1, `wcag258` → 2.5.8) and looks up a rule by its `wcagCriteria` field. When an axe rule declares several mapped criteria the lowest criterion wins — the earliest WCAG principle, deterministic and stable — except `link-name` and `area-alt`, which map explicitly to 4.1.2 (Name, Role, Value) because the failure is a missing accessible name (ratified by Karin, Intern #30). Verified: `image-alt`→alt-text (1.1.1), `label`→name-role-value (4.1.2), `link-name`→link-purpose (2.4.4), `html-has-lang`→language-of-page (3.1.1), `list`→info-and-relationships (1.3.1), `object-alt`→alt-text (1.1.1), `frame-title`→name-role-value (4.1.2). Rules with no matching criterion fall to the existing honest "no specific mapping" branch.

  Side fix (same family): the unmapped branches in `enrichResultsLight` and the `cantTell` fallback no longer write a level tag like `wcag2a` into `wcagCriteria` — a criterion field carries a real criterion or nothing. `enrichIncomplete`'s mapping and needs-review behaviour are otherwise unchanged. Added a test that runs every axe rule id through the mapping and asserts zero wrong criterion.

## 3.1.1

### Patch Changes

- a445cf9: Fix: a `--sector private` accessibility statement no longer renders an empty national-law reference (Intern #31). Six countries without an EAA post in the data (NO, DK, FR, ES, GB, CA) produced sentences like "…complies with , any known accessibility issues…" — a broken clause in a document the customer hands over as their own.

  The national-law logic is extracted into `resolveNationalLawReference(country, sector, lang)`, which never returns an empty string: when no naming law exists in the data it rewords the sentence to be true **without** naming a law (a localised "applicable accessibility requirements" phrase). It never invents a law and never claims an EU directive is a country's national law. Naming the actual transposition for DK/FR/ES is tracked separately (Intern #32, awaiting Juno's wording); this is the safety net that must survive even after the data is complete.

  Added a test that walks all 16 countries × both sectors asserting the reference is non-empty — the test that would have caught this — plus statement-level checks for FR/GB/NO private. No data or `euFramework` values were changed.

## 3.1.0

### Minor Changes

- e92b6a4: Carry axe-core's `incomplete` results forward (KRAV-3, Intern #12). Until now the engine read only `violations` and `passes` and dropped `incomplete` entirely — checks axe could not decide (for example a contrast node whose background is overlapped) vanished from the report: not flagged, not passed, not "review". A reader asking "do we have a contrast problem?" got an answer that never mentioned the element.

  The engine now reads `incomplete` and carries each item into `ScanResult.reports` marked `cantTell` ("needs review" to the user). Marked posts are **excluded from `stats` (`total`, `critical`/`high`/`medium`/`low`), `score`, `complianceStatus` and `legalSummary`** — they are surfaced, never counted as failures. A new informational `stats.needsReview` counts them.

  The reason is read from axe's `messageKey`/`message`, not from `contrastRatio`: in the `bgOverlap` case `contrastRatio` is `0`, which means "could not be determined", not "zero contrast" (Intern #20). The carried post therefore reports the real reason and never a fabricated measurement.

  Reporter/CLI presentation of "needs review" as a distinct section is a follow-up; this change is the engine data model.

- 36b251a: Present "needs review" (KRAV-3 `cantTell`, Intern #12) as a distinct category across every reporter — the follow-up promised by the engine data-model change. Items axe-core could not decide are surfaced separately and are never mixed into the violation lists or counts:

  - **CLI dashboard & light output:** category scores, legal-risk heuristics and the "Top Violations" list are computed from real violations only; a new "Needs review" section lists the `cantTell` items, and the light output/JSON keep them out of `topIssues` (the count rides on `stats.needsReview`).
  - **HTML (developer & plain-language):** violations and the impact breakdown exclude `cantTell`; a separate, low-alarm "needs review" section renders them. A page whose only finding is "needs review" no longer claims "0 issues".
  - **JUnit:** `cantTell` becomes `<skipped>` (and a `skipped=` count), never `<failure>`.
  - **GitHub Actions:** `cantTell` is annotated as `::notice`, never `::error`/`::warning`, so it can never fail a build.
  - **Cloud payload:** violations exclude `cantTell`; new `needs_review` and `needs_review_count` fields carry them separately.
  - **Accessibility statement:** the legal non-compliance list excludes `cantTell` (a "could not determine" is not a declared failure).

  New localised strings (`plain.needs_review_*`, `report.needs_review_*`) added for all nine locales.

### Patch Changes

- d5efb31: When axe's `incomplete` carries a color-contrast item with mixed reasons, surface the one that actually needs review (Intern #20). In the frozen acceptance case, benign `nonBmp` nodes (icon-only glyphs like `→`) precede the `bgOverlap` node in axe's output; the previous logic took the first node, so the `bgOverlap` concern was labelled `nonBmp` and could be truncated out of the carried nodes. The engine now orders "could not determine contrast" nodes (those whose check data carries `contrastRatio`/`expectedContrastRatio`) ahead of the benign ones, so `reviewReason` and `failingNodes` reflect the real review need. The ordering is stable, so nodes of equal significance keep axe's order.
- Updated dependencies [26e4f8d]
- Updated dependencies [299f376]
- Updated dependencies [0a99805]
- Updated dependencies [e92b6a4]
  - @holmdigital/standards@3.0.2

## 3.0.2

### Patch Changes

- caa24e9: Fix Norwegian CLI verdict string (Intern #23). The `no` locale's `cli.not_compliant` referenced _Diskriminerings- og tilgjengelighetsloven_, a law repealed 1 January 2018. It now names the forskrift that is actually in force: `forskrift om universell utforming av IKT-løsninger`. Also picks up the corrected Norwegian law-reference data from `@holmdigital/standards`.
- Updated dependencies [caa24e9]
  - @holmdigital/standards@3.0.1

## 3.0.1

### Patch Changes

- af69027: Bump axe-core 4.12.1 → 4.13.0.

  Verifierad score-effekt före bump (Intern #18): regeluppsättningen är **identisk** mellan versionerna (105 regler, inga nya/borttagna, inga ändrade WCAG-taggar), så motorns WCAG→lag-mappning är oförändrad. Kontrollkörning på webperf top-10 offentlig sektor + W3C BAD-demo + Wikipedia gav identiskt utfall på 9/10 sajter; enda stabila skillnaden var en (1) extra `color-contrast`-nod på en enskild sida, från 4.13.0:s något noggrannare kontrast-check. Ingen API-ändring.

## 3.0.0

### Major Changes

- 3b35e3f: Declare Node >=22.22.0 via `engines`

  The published packages carried no `engines` field, so npm performed no
  version check at install time. `@holmdigital/engine` already required
  Node 22 in practice — `html-validate` needs `^22.22.0 || >=24.8.0`, and
  `commander` and `puppeteer` both need `>=22.12.0` — but a consumer on
  Node 18 or 20 installed it without any warning and only failed at
  runtime.

  All three packages now declare `node >=22.22.0`, matching the strictest
  floor the monorepo's dependency tree imposes and the only Node version
  CI exercises. This is a breaking change for consumers below that
  version, hence the major across the board.

  Documentation examples that used Node 20 (the README's GitLab CI
  snippet, the CI/CD integration guide, the developer cookbooks and the
  CI/CD strategy doc) have been corrected to Node 22 — as written they
  could not have run the CLI.

### Patch Changes

- Updated dependencies [3b35e3f]
  - @holmdigital/components@4.0.0
  - @holmdigital/standards@3.0.0

## 2.13.0

### Minor Changes

- 95f624c: Robustness without JavaScript: `--noscript-check`, an impact line, a withheld badge, and a `--wait-for-hydration` flag.

  **1. `--noscript-check` (new, opt-in).** The engine loads the page a second time with JavaScript disabled and compares the amount of visible text against the normal, hydrated scan. The metric is content coverage, not axe error count: an empty page has almost no axe errors, so error counts would be meaningless. Content inside `<noscript>` elements is excluded, since it only renders when JavaScript is off and would otherwise inflate the ratio. Verdicts: `ok` (50 % or more), `partial` (5 to 49 %), `empty` (below 5 %), `unknown` (probe failed).

  The finding is advisory and is presented separately from the compliance result. No WCAG 2.x success criterion requires a page to work without JavaScript, so it never affects `score`, `stats` or `complianceStatus`, and it is never reported as a WCAG violation. `result.noScript.isWcagViolation` and `result.noScript.affectsScore` are permanently `false`.

  **2. The report says who the finding affects.** When the verdict is `empty` or `partial`, the CLI, the developer HTML report and the plain-language report all state who is hit: not the people who chose to turn JavaScript off, but the people whose scripts never arrived (weak mobile network, corporate proxy, misbehaving browser extension, timeout). Without that line the finding is waved away with "everyone has JavaScript". The wording is qualitative and carries no statistic, and is localised in all nine languages (`cli.noscript_impact`). Advisory text only, no score effect.

  **3. The shareable badge is withheld on an `empty` verdict.** A 100/100 page that is blank without JavaScript keeps its score and its PASS: it is genuinely WCAG conformant, and lowering the score would misrepresent the law. But the CLI no longer prints the shareable "Perfect Score" badge for it. It prints one line instead (`cli.badge_withheld`, all nine languages): the score is clean, the robustness check is not, so no badge. The badge is a marketing artefact, not a legal verdict, and we do not award one to a page that a user on a weak network never sees. Only `empty` withholds it, `partial` still earns the badge. The predicate is the pure, tested `isBadgeWithheldByRobustness()` in `reporting/badge-generator.ts`. Behaviour is unchanged unless `--noscript-check` is used.

  **4. `--wait-for-hydration <ms>` (bug fix).** `ScannerOptions.waitForHydrationMs` existed with a 2500 ms default but could not be set from the CLI, so every CLI user was locked at 2500 ms. The flag now exists: whole milliseconds, `0` disables the wait, maximum 60000, invalid input exits with code 1 and a message naming both the bad value and the expected format. Precedence is CLI > `.a11yrc` (`waitForHydrationMs`) > default. The scanner constructor also no longer lets an explicitly `undefined` value overwrite the 2500 ms default, which would otherwise have silently turned the wait off for every CLI run and brought back false 100/100 scores on unhydrated SPAs.

  MINOR: additive and backwards compatible. New CLI flags (off or defaulted), new optional `ScannerOptions.noScriptCheck` field (default `false`), new optional `ScanResult.noScript` field. No existing call site, output or score changes when the new flags are not used.

## 2.12.0

### Minor Changes

- 18b1133: Klarspråk i light-skanningen (den publika snabbskanningen).

  Light-läget (`--light`, som den publika `/scan-light` använder) mappade tidigare axe-severity rakt av utan någon standards-uppslagning, så fynden saknade `plainLanguage` och kunde bara visas som råa regelkoder. Nu attacherar light-vägen klarspråkscopy (`plainLanguage`: rubrik, vad som händer, vem drabbas, affärspåverkan, så fixar du, påverkansnivå) för de åtta översta fynden, via `generateRegulatoryReport(id, lang)` med den inbyggda engelska fallbacken. Språket följer `getCurrentLang()`, så en svensk skanning ger svensk klarspråk.

  Light-lägets JSON (`--json --light`) exponerar dessutom `headline`, `businessImpact` och `impactLevel` per fynd i `topIssues` för API-konsumenter. Bakåtkompatibelt: fälten är valfria och saknas för otäckta regler och fynd bortom topp-8.

## 2.11.0

### Minor Changes

- 2560b6f: `--plain` levererar nu en rapport i alla länder i stället för att neka.

  Tidigare vägrade `--plain` att köra på ett språk vars kärnregler inte var översatta (språkspärren avbröt med felkod). Nu serveras rapporten på engelska (klarspråksgolvet) i stället för att avvisas, med en tydlig notis högst upp: "Plain language is not yet available in [språk], so this report is shown in English." Så får varje land en läsbar klarspråksrapport direkt, och vi fyller språk natively land för land.

  Engelska är default för `--plain`, `--lang sv` ger svenska, och ett språk som redan är fyllt natively renderas oförändrat på sitt eget språk. Notisen visas i både terminalrapporten och HTML/PDF-rapporten. Nya regressionstester täcker båda ytorna.

### Patch Changes

- Updated dependencies [2560b6f]
  - @holmdigital/standards@2.10.0

## 2.10.0

### Minor Changes

- 0e6a7dc: Klarspråksläget (`--plain`) spärras nu för språk som ännu inte har egna klarspråksrubriker.

  Tidigare kunde `--plain --lang de` (eller franska, spanska och så vidare) köras trots att de språken saknar egen klarspråkstext. Resultatet blev en rapport som via fallback visades på engelska under en icke-engelsk flagg, vilket motverkar hela klarspråkspoängen.

  CLI:n vägrar nu klarspråk på ett språk som inte täcker kärnreglerna och pekar i stället mot ett språk som stöds (svenska eller engelska) eller utvecklarrapporten. Engelska och dess regionala varianter räknas alltid som stödda, eftersom engelsk klarspråk är äkta och inte en tyst fallback. Stödet beräknas ur regeldatan och uppdaterar sig självt när fler språk fylls i. JSON-utdata påverkas inte.

## 2.9.0

### Minor Changes

- 602d23e: Klarspråksrapporten visar nu en svensk rubrik per regel i stället för den råa engelska axe-regelkoden.

  Tidigare satte både terminalrapporten (`--plain`) och plain-HTML-rapporten regelns engelska `ruleId` ("region", "color-contrast" och så vidare) som kortets rubrik, även i `--lang sv`. En svensk mottagare förstår inte "region", vilket undergrävde hela klarspråkspoängen.

  Renderarna använder nu `plainLanguage.headline` (den svenska klarspråksrubriken som redan fanns i regeldatan) som primär rubrik. Den engelska regelkoden ligger kvar som en liten sekundär teknisk referens i parentes, så utvecklare fortfarande kan slå upp regeln. När en regel saknar `headline` faller renderarna tillbaka på den rena regelkoden precis som förut.

## 2.8.0

### Minor Changes

- 2a23c40: Konfigurerbar hydration-wait (`waitForHydrationMs`, default 2500 ms) så klientrenderade SPA:er hydrerar innan axe körs. Tidigare gav ohydrerade SPA:er falskt 100/100.

  Ny option på `ScannerOptions.waitForHydrationMs` (default 2500, sätt 0 för att stänga av). Waiten körs efter `waitForNetworkIdle` och före metadata-capture (`page.title()`), så all nedströms (HTML-validering, Virtual DOM, axe) arbetar mot en hydrerad DOM.

  Bakgrund och bevis: klarna.com utan wait gav score 100 (fel), med ~3000 ms wait score 10 (sant). networkidle räcker inte: bundlen hinner laddas innan ramverket byggt komponentträdet, så `axe.run(document, ...)` körs mot pre-hydration-DOM:en.

  Stänger holmdigital/a11y-hd issue 49. Specens fast-track-default 2500 ms gör att CLI-användare (`hd-a11y-scan`) får rätt beteende utan att veta att flaggan finns. Latens-tillägg per scan: 2,5 sekunder, försumbart mot puppeteer-uppstart, navigering och axe.

## 2.7.0

### Minor Changes

- cd4ab8f: Klarspråksrapport: launch-blockerande fixar (KRAV 1-4)
  - **KRAV 1 (engine):** gruppera fynd av samma regel till ett enda klarspråkskort med antal förekomster ("color-contrast, 5 förekomster"), i både terminal- och PDF-renderaren. Identiska fynd staplas inte längre som dubblettkort. Grupperingen sker per `ruleId` oavsett position; introtexten ("Hittade N hinder") räknar fortfarande det totala antalet fynd.
  - **KRAV 2 (standards):** ta bort det oinfriade löftet "Vi anger exakt vilka färger…" / "We specify exactly which colours…" ur color-contrast-copyn (sv + en). Den kvarvarande fix-meningen står på egen hand utan hex-koder eller kontrastkvot.
  - **KRAV 3 kort sikt (engine):** läck inte axe-cores råa engelska hjälptext in i en svensk klarspråksrapport. Omappade fynd visar nu en översatt, självbärande ram-mening i stället; engelska rapporter behåller den tekniska detaljen.
  - **KRAV 4 (engine):** visa en fördelningsrad direkt under "Hittade N hinder" med antal per affärspåverkansnivå ("7 hinder: 6 Försämrar upplevelsen, 1 Värt att putsa"), räknat per förekomst så delsummorna summerar till totalen, ordnat efter affärspåverkan, bara nivåer med fynd, badge-etiketter via t(). Gäller terminal och PDF.

### Patch Changes

- Updated dependencies [cd4ab8f]
- Updated dependencies [18fe29c]
  - @holmdigital/standards@2.8.0

## 2.6.1

### Patch Changes

- Updated dependencies
  - @holmdigital/components@3.0.0

## 2.6.0

### Minor Changes

- aa05346: **Plain-language report mode (klarspråksläge)** (2026-06-12):

  Opt-in plain-language report for non-technical recipients — `--plain` / `--audience plain`.

  **CLI flags (PLAIN-04):**
  - `--audience <developer|plain>` — explicit audience selector (default `developer`)
  - `--plain` — alias for `--audience plain`; takes precedence over `--audience` when both are set
  - Flag precedence: `--json > --light > --plain > dashboard` (D-12)
  - `--plain --json` outputs JSON (with `plainLanguage` data); `--plain --light` outputs light report

  **Terminal renderer:**
  - `renderPlainReport(result, lang)` — business-impact-sorted terminal report
  - Opening framing (no blame, no invented statistics), per-issue list (5 business-first labeled fields + chalk badge), neutral closing
  - Badge colors: `stoppar-kop` = red bold, `hindrar` = red, `forsamrar` = yellow, `putsning` = gray
  - All chrome via `t('plain.*')` i18n keys (D-01)
  - No compliance score (D-05)

  **Plain PDF (PLAIN-05, D-08):**
  - `generateReportHTML(result, sector, audience?)` — third param `audience` defaulted to `'developer'`; existing two-arg callers compile and produce byte-for-byte identical output (D-13 snapshot guard)
  - `audience='plain'` generates a plain HTML document mirroring the terminal: opening + impact-sorted numbered list (5 fields + badge) + neutral closing + footer with URL/scan date/engine version (D-16)
  - No score, no WCAG/DIGG tables, no legal sections in the plain PDF
  - `result.url` HTML-escaped before interpolation (T-34-08 mitigation)

  **i18n chrome:**
  - `plain.*` namespace (19 keys) in all 9 locale files (en/sv real translations; de/fr/es/nl/fi/dk/no English-valued pending native review)
  - `plain.attribution` — discreet report attribution line rendered in terminal footer and plain PDF footer
  - `plain.fallback_framing` — framing line rendered before technical description for findings without plainLanguage copy

  **D-13 developer-PDF regression lock:**
  - Snapshot test on `generateReportHTML(result, sector)` (two-arg calls) ensures the developer HTML is byte-for-byte unchanged when the `audience` param lands

  **D-16 footer version source:**
  - Plain PDF footer version comes from `getEngineVersion()` (`__ENGINE_VERSION__` injected at build time from `packages/engine/package.json` via tsup define) — never a root or standards version

  **PDF page-break safety:**
  - Plain HTML template sets `break-inside: avoid; page-break-inside: avoid` on each finding item, ensuring findings shorter than a full page are never split across a page boundary in the PDF

### Patch Changes

- Updated dependencies [aa05346]
  - @holmdigital/standards@2.7.0

## 2.5.6

### Patch Changes

- 5d7716e: Public discoverability pass (npm metadata only, no runtime changes):
  - **engine**: description now leads with the differentiator (WCAG/EN 301 549 failure mapping to national law and enforcement bodies across 17 jurisdictions) instead of tech internals. Keywords: fixed `ead` typo to `eaa`, added `en-301-549`, `accessibility-testing`, `cli`. README clarifies the 12-language total vs per-subsystem locale file counts (9 CLI output files, 16 statement templates).
  - **standards**: description no longer leads with a single national law (DOS Act); now leads with the 17-jurisdiction WCAG-to-EN 301 549-to-national-law mapping with enforcement-body lookups. Keywords: added `en-301-549`, `eaa`.
  - **components**: description sharpened to lead with regulation-ready components and the 12-locale accessibility-statement generator. Keywords: added `en-301-549`, `eaa`, `accessibility-statement`.
  - All three packages: `homepage` now points to https://wiki.holmdigital.se (the developer documentation front door).

- Updated dependencies [5d7716e]
  - @holmdigital/standards@2.6.1
  - @holmdigital/components@2.7.2

## 2.5.4

### Patch Changes

- c75ea8a: PUB-09 (Phase 33): `verify` script now chains `lint` (eslint) and `typecheck` (tsc --noEmit) before `check:exports` / `check:types` / `test:ci`. `prepublishOnly` unchanged. Fixed 2 pre-existing lint errors in `src/core/regulatory-scanner.ts` (`__ENGINE_VERSION__` ESLint readonly global, `@ts-ignore` → `@ts-expect-error`). Public API byte-equivalent to 2.5.2.
- Updated dependencies [0b911ef]
- Updated dependencies [c75ea8a]
- Updated dependencies [c75ea8a]
  - @holmdigital/components@2.7.0
  - @holmdigital/standards@2.5.3

## 2.5.3

### Patch Changes

- PUB-09 (Phase 33): `verify` script now chains `lint` (eslint) and `typecheck` (tsc --noEmit) before `check:exports` / `check:types` / `test:ci`. `prepublishOnly` unchanged — `npm publish` now fails if lint or typecheck reports errors.
- Resolved 2 pre-existing lint errors in `src/core/regulatory-scanner.ts`:
  - Declared `__ENGINE_VERSION__` as an ESLint readonly global via source-level `/* global __ENGINE_VERSION__ */` comment (chosen over `package.json#eslintConfig` because the repo uses flat config `eslint.config.mjs` which does NOT read legacy `eslintConfig`; the type was already declared via `src/globals.d.ts`).
  - Swapped `// @ts-ignore` for `// @ts-expect-error` with rationale comment (per `@typescript-eslint/ban-ts-comment` rule defaults). The directive remains needed — `window.axe` is injected by the axe-core script tag at runtime and is not part of `lib.dom`.
- TS2724 / `--skipLibCheck` contingency NOT triggered: `tsc --noEmit` exits 0 cleanly under puppeteer 23.10.4 + TypeScript 5.7.2. No skipLibCheck flag applied.
- No source-behavior changes. Public API byte-equivalent to 2.5.2.

## 2.5.2

### Patch Changes

- ef3d381: Add HHS Section 504 (REHAB framework) routing for US private-sector statements

  `statement-generator.ts` now references both ADA Title III and Section 504 (HHS Final Rule) when rendering accessibility statements with `--country US --sector private`. Healthcare and HHS-funded private organisations (hospitals, FQHCs, research institutions, health plans) previously got a statement that omitted their primary obligation under 45 C.F.R. Part 84.

  Output format mirrors the existing US public-sector pattern (ADA Title II + Section 508):

  > Americans with Disabilities Act Title III (ADA Title III) & Section 504 of the Rehabilitation Act of 1973 (Section 504 (HHS Final Rule))

  Requires `@holmdigital/standards@2.5.1` for the Section 504 entry and the `'REHAB'` framework value.

- Updated dependencies [ef3d381]
  - @holmdigital/standards@2.5.1

## 2.5.1

### Patch Changes

- Fix: PDF-rapport och violation-badges filtreras nu korrekt baserat på `--sector`.

  Tidigare visades alltid både WAD och EAA oavsett vald sektor. Nu gäller:
  - `--sector public` (default): visar enbart WAD-violations och WAD-badges
  - `--sector private`: visar enbart EAA-violations, EAA deadline-stats och EAA-badges

  GitHub Actions-exemplet i README uppdaterat med `--sector` och förklarande kommentar.

## 2.5.0

### Minor Changes

- b30249a: Add ADA Title II and Title III support for US accessibility compliance

  **Background:** DOJ's final rule (28 CFR Part 35, published 2024-04-24) requires
  state and local governments to meet WCAG 2.1 Level AA by 2026-04-24 (entities
  serving 50,000+ population) or 2027-04-24 (smaller entities).

  **@holmdigital/standards:**
  - New `LegalFramework` value: `'ADA'`
  - Two new US laws in `national-laws.json`: `us-ada-title-ii` (public sector) and
    `us-ada-title-iii` (private sector)
  - New DOJ authority id `us-doj`
  - New optional `NationalLaw.complianceDeadlines` field (Title II: 2026-04-24 /
    2027-04-24)
  - ADA framework added to `frameworks.json` with WCAG 2.1 AA
  - 46 convergence rules across all 12 rule-locale files now tagged with `"ADA"`
    in `legalContext.appliesTo`
  - Fixed inconsistency: `ENFORCEMENT_BODIES_DETAILED.US.wad` is now
    `'General Services Administration (GSA)'` to align with the Section 508
    enforcement entry. `.eaa` remains DOJ. `ENFORCEMENT_BODIES.US` unchanged (DOJ).
  - New statement tool: ITIC VPAT template (`itic-vpat`)

  **@holmdigital/engine:**
  - Statement generator is now sector-aware for US: `--country US --sector public`
    references ADA Title II + Section 508 with DOJ as enforcement body;
    `--sector private` references ADA Title III with DOJ as enforcement body
  - en-us.json template's intro and enforcement sections now use
    `{<national_law>}` placeholder for dynamic law resolution

  **Migration:** No breaking changes. Consumers using
  `getNationalLawByFramework('WAD', 'US')` still receive Section 508.

### Patch Changes

- Updated dependencies [b30249a]
  - @holmdigital/standards@2.4.0

## 2.4.1

### Patch Changes

- 43aaaf3: fix(engine): distinguish best-practice rules from unmapped WCAG rules
  - axe-core rules tagged as 'best-practice' (e.g. aria-allowed-role, presentation-role-conflict) now show 'Best Practice' instead of 'WCAG Unknown' with risk level 'low' instead of 'medium'
  - Fallback messages for best-practice and unmapped rules are now localized across all 9 supported languages (en, sv, no, fi, da, de, fr, es, nl)
  - Previously all fallback strings were hardcoded in Swedish regardless of the --lang flag

## 2.4.0

### Minor Changes

- 4cb76cd: feat: add Australia as supported jurisdiction (DDA, AHRC, en-au)
  - Extended `LegalFramework` type with `'DDA'` — first non-EU framework
  - Added `'AU'` to `Country` type (17 countries total)
  - DDA + DTA law entries in `national-laws.json` with AHRC enforcement body
  - `en-au` AccessibilityStatement template with voluntary DDA framing and AHRC complaint pathway
  - `en-au.json` engine statement template with DDA-specific prose
  - `.au` TLD auto-detection (.au, .com.au, .gov.au)
  - Critical `{<national_law>}` DDA fallback fix for non-WAD/EAA frameworks
  - 292 tests across 3 packages with full auto-syncing coverage

### Patch Changes

- Updated dependencies [4cb76cd]
  - @holmdigital/standards@2.3.0
  - @holmdigital/components@2.3.0

## 2.3.0

### Minor Changes

- Add --light CLI flag for fast score-only scanning. Skips HTML validation and Virtual DOM build, uses direct axe severity mapping. Returns compact output ideal for API consumption via --json --light.

## 2.2.0

### Minor Changes

- Add IT, PT, PL locale support and EAA sector-aware enforcement bodies and national laws

### Patch Changes

- Updated dependencies
  - @holmdigital/standards@2.2.0
  - @holmdigital/components@2.2.0

## 2.1.7

### Patch Changes

- dd9a7b8: Fix unresolved choice blocks in Markdown statement output when templates contain nested placeholders

## 2.1.6

### Patch Changes

- fd94d05: v0.1 Stability Pass — type safety, version accuracy, and locale coverage

  **@holmdigital/standards**
  - Added typed `FailingNode`, `EnrichedReport`, and `LegalContext` interfaces
  - Tightened `HolmDigitalInsight` type (removed index signature, added `reasoning` field)
  - All type exports are now fully typed with zero `as any` casts

  **@holmdigital/components**
  - `AccessibilityStatement` now supports 9 locales: en, sv, no, fi, da, nl, de, fr, es
  - Fixed placeholder substitution across all locales (Norwegian `publiseringsdato` bug)
  - FormField accessibility and ESM compatibility fix
  - Button component now spreads `...props` to `<button>` element (fixes onClick, aria-label, type being silently dropped)

  **@holmdigital/engine**
  - Build-time version injection via tsup `define` — replaces 3 hardcoded version strings
  - Zero `as any` casts in production code (was 4)
  - Scan results return fully typed `EnrichedReport[]` with `failingNodes` and `legalContext`
  - Upgraded axe-core from 4.10.2 to 4.11.1

- Updated dependencies [fd94d05]
  - @holmdigital/standards@2.1.1
  - @holmdigital/components@2.1.3

## 2.1.4

### Patch Changes

- Upgrade axe-core from 4.10.2 to 4.11.1 for improved color contrast detection (oklch/oklab), Shadow DOM support, and RGAA standard tags. Updated fallback version and dynamic test assertions.

## 2.1.3

### Patch Changes

- Fix three known bugs: cloud client now sends correct engine version from package.json instead of hardcoded '1.4.4', CLI --version reports actual version instead of '0.1.0', and AccessibilityStatement component now correctly renders Norwegian (no/nb) locale templates instead of falling back to English.
- Updated dependencies
  - @holmdigital/components@2.1.1

## 2.1.2

### Patch Changes

- 38763da: fix(engine): replace hardcoded engineVersion with dynamic package.json read

  The internal `engineVersion` metadata was stuck at `1.4.7` and `standardsVersion` at `1.2.2` regardless of the actual published version. Now reads versions dynamically from `package.json` at runtime using `readFileSync` with CJS/ESM compatibility.

## 2.1.1

### Patch Changes

- bc43b05: # Jenkins Build Fix
  - **Improved Build Process**: Added cross-platform asset copying to ensure accessibility statement templates and logos are correctly bundled and resolved in production builds, resolving `ENOENT` errors in CI/CD environments like Jenkins.
  - **Robust Path Resolution**: Hardened path resolution for assets to support multiple execution environments (src, dist, CI).

## 2.1.0

### Minor Changes

- a5f0169: # Accessibility Statement Enhancements

  Significant improvements to the accessibility statement generation system:
  - **Multi-Language Support**: Added comprehensive support for 9 European languages (EN, SV, NO, DA, FI, NL, DE, FR, ES).
  - **Externalized Templates**: Templates are now managed as separate JSON files in `@holmdigital/engine`, allowing for professional legal phrasing and easier localization.
  - **Enhanced Component**: Refactored the `AccessibilityStatement` component in `@holmdigital/components` to support template-driven rendering, localized date formatting, and automatic icon mapping for all supported languages.
  - **Centralized Enforcement Data**: Moved regulatory authority data to `@holmdigital/standards` for consistent use across all packages.
  - **Improved Substitution Logic**: Built-in support for conditional blocks and choice strings in both HTML and Markdown outputs.
  - **Hardened JUnit Generation**: Enhanced the JUnit XML reporter to include rich metadata properties, successful test case counts, and detailed failure information (DOM targets and HTML snippets) in `<system-out>` blocks for better CI diagnostics.

### Patch Changes

- Updated dependencies [a5f0169]
  - @holmdigital/components@2.1.0
  - @holmdigital/standards@2.1.0

## 2.0.1

### Patch Changes

- e574824: harden junit generation and fallback logic

## 2.0.0

### Major Changes

- 7013ff2: # 🚀 Release Overview: Premium Ecosystem & Nordic Expansion

  This release marks a major evolution of the HolmDigital Accessibility Ecosystem, transitioning from a technical scanner to a full-scale regulatory compliance suite.

  ## ⚖️ Standards & Legal Database (National Laws)
  - **Nordic Expansion**: Added full support for **Norway (Forskrift om universell utforming)**, **Finland (Laki digitaalisten palvelujen)**, and **Denmark (Lov om tilgængelighed)**.
  - **National Law Mapping**: New database for 12+ countries mapping WCAG to specific national legislations and enforcement bodies (e.g., Digg in SE, Traficom in FI).
  - **Sanctions & Enforcement**: Integrated data on legal sanctions and maximum fines for non-compliance across EU/Nordic regions.
  - **Statement Tools**: Registry of official national accessibility statement generators.

  ## 🚂 Engine: CI/CD & Reporting
  - **Premium V2 Statements**: Complete overhaul of the accessibility statement generator with glassmorphism card design, embedded Lucide-style icons, and micro-animations.
  - **Automatic Badge**: Sites with 100% compliance now automatically trigger a green Shields.io badge in the CLI and reports.
  - **GitHub Actions Integration**: Added native output formatting for GitHub Actions summary pages.
  - **JUnit Reporting**: Support for standard JUnit XML output for CI/CD dashboards (GitLab, Azure DevOps).
  - **Expanded CLI**: New flags for `--publish-date`, `--org`, `--response-time`, and `--country`.
  - **New Locales**: Added `no`, `fi`, `da` (and `nb`, `dk` aliases) for all engine outputs and statements.

  ## 🧱 Components: Prescriptive UI
  - **29+ Accessible Components**: Full library includes `DataTable`, `Combobox`, `TreeView`, `DatePicker`, `MultiSelect`, `NavigationMenu`, and more.
  - **Compliant by Default**: Built-in ARIA management, focus traps, and WCAG AAA contrast patterns.
  - **Premium V2 Statement Component**: The `AccessibilityStatement` component now supports rich metadata for multi-company deployments.

  ## 📚 Documentation
  - **Centralized Docs**: Moved all package-specific guides to a structured root `/docs` directory.
  - **New Guides**: Added "EU Legal Framework", "Nordic Authorities", and "CI/CD Integration" master guides.

### Patch Changes

- Updated dependencies [7013ff2]
  - @holmdigital/components@2.0.0
  - @holmdigital/standards@2.0.0

## 1.2.0

### Minor Changes

- 4c06ccf: feat: add cloud integration and CLI options

## 1.0.0

### Major Changes

- # Initial Public Release 🚀

  We are proud to announce that the HolmDigital Accessibility Ecosystem is now public!

  ### 🔍 @holmdigital/engine

  The core scanning engine is now available for public use.
  - **CLI Tool**: Run accessibility scans directly from your terminal or CI/CD pipeline.
  - **Regulatory Compliance**: Automated mapping of WCAG failures to EN 301 549 and DOS-lagen.
  - **PDF Reporting**: Generate beautiful, shareable compliance reports.
  - **HTML Validation**: Integrated `html-validate` checks for semantic correctness.

  ### 📚 @holmdigital/standards

  The single source of truth for accessibility rules.
  - **Machine-Readable Rules**: Complete database of WCAG 2.1 criteria mapped to legal requirements.
  - **Multi-Language Support**: Rules available in English, Swedish, German, French, and Spanish.
  - **Risk Assessment**: "DIGG-aligned" risk levels to help prioritize remediation.

  ### 🧩 @holmdigital/components

  A library of accessible-by-default React components.
  - **Core Components**: Button, FormField, Modal, Dialog, NavigationMenu, and more.
  - **Compliance Built-in**: Pre-configured ARIA attributes, keyboard navigation, and contrast ratios.

### Patch Changes

- Updated dependencies
  - @holmdigital/standards@1.0.0

## 1.0.0

### Major Changes

- # Initial Public Release 🚀

  We are proud to announce that the HolmDigital Accessibility Ecosystem is now public!

  ### 🔍 @holmdigital/engine

  The core scanning engine is now available for public use.
  - **CLI Tool**: Run accessibility scans directly from your terminal or CI/CD pipeline.
  - **Regulatory Compliance**: Automated mapping of WCAG failures to EN 301 549 and DOS-lagen.
  - **PDF Reporting**: Generate beautiful, shareable compliance reports.
  - **HTML Validation**: Integrated `html-validate` checks for semantic correctness.

  ### 📚 @holmdigital/standards

  The single source of truth for accessibility rules.
  - **Machine-Readable Rules**: Complete database of WCAG 2.1 criteria mapped to legal requirements.
  - **Multi-Language Support**: Rules available in English, Swedish, German, French, and Spanish.
  - **Risk Assessment**: "DIGG-aligned" risk levels to help prioritize remediation.

  ### 🧩 @holmdigital/components

  A library of accessible-by-default React components.
  - **Core Components**: Button, FormField, Modal, Dialog, NavigationMenu, and more.
  - **Compliance Built-in**: Pre-configured ARIA attributes, keyboard navigation, and contrast ratios.

### Patch Changes

- Updated dependencies
  - @holmdigital/standards@1.0.0

## 0.3.0

### Minor Changes

- feat: localize accessibility rules to Swedish, German, French, and Spanish
  fix: correct legal references in localized rules

### Patch Changes

- Updated dependencies
  - @holmdigital/standards@0.3.0

## 0.2.2

### Patch Changes

- chore: ensure license files are included in package
- Updated dependencies
  - @holmdigital/standards@0.2.2

## 0.2.1

### Patch Changes

- docs: update README with HTML validation feature
- Updated dependencies
  - @holmdigital/standards@0.2.1

## 0.2.0

### Minor Changes

- Initial public release of the engine and standards packages.

### Patch Changes

- Updated dependencies
  - @holmdigital/standards@0.2.0
