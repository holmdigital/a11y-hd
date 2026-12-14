# @holmdigital/components

## 4.2.2

### Patch Changes

- 31c473c: `Checkbox`, `HelpText`, `Select` och `Toast` drar inte längre med sig alla lucide-ikoner till besökaren. De hämtade ikonerna med `import('lucide-react').then((m) => m.Check)`, och då kan bundlaren inte se vilka exporter som används. Nu plockas ikonerna ut direkt i parametern, så att Vite, webpack och Next kan rensa bort sådant som inte används.

  `lucide-react` är fortfarande valfritt. Utan paketet visas samma texttecken som förut, och ikonerna ser likadana ut.

## 4.2.1

### Patch Changes

- b28c06e: Intern #146: tillsynsavsnittet utelämnas när det inte finns någon tillsynsmyndighet. HTML-utlåtandet för privat norsk sektor hade tomma hål i kundtext:

  > "Tilsyn har ansvaret for tilsyn med gjeldende tilgjengelighetskrav. Du kan klage til hvis du mener …"

  Motorn hade regeln redan (Intern #23, `statement-generator.ts`), men HTML-utlåtandet renderas av `AccessibilityStatement`, som saknade den. Nu utelämnas avsnittet när myndighetsnamnet är tomt och det inte heller finns någon text för delad tillsyn. Svensk privat sektor behåller sin text om delad tillsyn, och norsk offentlig sektor behåller UU-tilsynet.

  Felet hittades när livekörningen i Intern fick en fungerande utplockning av myndighetsnamnet. Av alla 32 kombinationer av land och sektor drabbades bara Norge, privat sektor. Nya tester täcker alla tre fallen. Det första var rött före rättningen.

- Updated dependencies [aed787c]
  - @holmdigital/standards@5.1.0

## 4.2.0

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
- Updated dependencies [c29822b]
  - @holmdigital/standards@5.0.0

## 4.1.0

### Minor Changes

- 3725b99: ToastProvider: new optional `ariaLabel` and `closeLabel` props set the accessible names of the toast region and of each toast's close button, so they can match the language of the page (WCAG 3.1.2). Defaults are unchanged ("Notifications" and "Close"). The empty toast region no longer catches pointer events (`pointer-events-none`), only the toasts do (`pointer-events-auto`).

## 4.0.2

### Patch Changes

- f73caa5: Intern #63 och #66 — `AccessibilityStatement` bar hela defektuppsättningen från Intern #64, som lagades i motorn men aldrig här.

  Verifierat mot publicerad **components 4.0.1**. Så här renderade komponenten lagraden:

  | Land | Sektor    | Renderade                                                                                       |
  | ---- | --------- | ----------------------------------------------------------------------------------------------- |
  | CA   | offentlig | **AODA** — Ontarios provinslag namngiven som Kanadas                                            |
  | CA   | privat    | **tom sträng**                                                                                  |
  | NO   | privat    | **tom sträng**                                                                                  |
  | GB   | privat    | **tom sträng**                                                                                  |
  | US   | privat    | ADA Title III **& Section 504** — `inForce: false` till 2027-05-11, namngiven som bindande rätt |

  Raden som orsakade allt var samma uttryck motorn hade före #64:

  ```ts
  getNationalLawByFramework(sector === "private" ? "EAA" : "WAD", country) ??
    getNationalLawByFramework("DDA", country);
  ```

  Alltså M1 (lagval på ramverk i stället för sektor), M4 (`inForce` läses inte) och Intern #31:s tomma lagrad, alla tre levande i ett publicerat paket som kunder renderar utlåtanden ur. Ingen av dem var ny — de rättades i `@holmdigital/engine` 3.3.6 och komponenten divergerade tyst.

  **Nu speglar logiken motorns `statement-generator.ts` exakt:**

  - `getNationalLawForSector(country, sector)` — land, `scope`, `inForce`, och subnationella lagar uteslutna, vilket är det som håller AODA ute från Kanadas landsnyckel
  - egna grenar för **AU** (Juno 2026-09-11: `au-dda` är Australiens enda bindande instrument i båda sektorerna) och **US** (parallella federala författningar), båda `inForce`-filtrerade
  - `NATIONAL_LAW_FALLBACK` med ordagrant samma tolv strängar som motorn, så ett utlåtande inte säger olika saker beroende på om det kom ur CLI:t eller komponenten
  - samma prefix-deduplicering, så lagnamnet inte upprepas i parentes

  **Ett test låste fast M4 även här.** `US private sector resolves to ADA Title III + HHS Section 504` krävde att Section 504 nämndes. Det är tredje gången i det här repot ett test kodifierade felet det skulle skydda mot. Det är vänt, och kompletterat med en svepning över CA, NO och GB i båda sektorerna som failar på tom lagrad och på att Ontario namnges.

- Updated dependencies [f73caa5]
  - @holmdigital/standards@4.1.1

## 4.0.1

### Patch Changes

- 46a8ed8: Intern #63 — `AccessibilityStatement` följer de rättade tillsynsmyndigheterna.

  Komponenten läser `getEnforcementBody(country, sector)` ur `@holmdigital/standards`, så två renderade värden ändras med 4.0.0:

  - **FR, privat sektor:** Arcom → DGCCRF. Arcom var fel som generellt påstående; dess EAA-behörighet omfattar bara tillgång till audiovisuella medietjänster samt e-böcker och läsprogramvara.
  - **ES, privat sektor:** Ministerio de Consumo → tillsynsmyndighet utsedd av den autonoma regionen, eller av Ceuta eller Melilla (Ley 11/2023 art. 27.3). Ministeriet är inte tillsynsmyndighet enligt lagen, och Spanien har inget enskilt nationellt organ att namnge.

  Ingen API-ändring. Komponenten läser varken `NationalLaw.enforcement` eller `.sanctions` direkt, så att de blev valfria i 4.0.0 påverkar den inte.

- Updated dependencies [46a8ed8]
  - @holmdigital/standards@4.0.0

## 4.0.0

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
  - @holmdigital/standards@3.0.0

## 3.1.0

### Minor Changes

- 316a441: Add React 19 compatibility. Fixed three `cloneElement`/ref typing issues (Accordion, Select, Tooltip) that only surfaced under React 19's stricter types. Runtime behavior is unchanged: the full component suite passes under both React 18 and React 19 (649 tests on each).

  The `react`/`react-dom` peer dependency range remains `>=18.0.0` and the published type surface is unchanged, so existing React 18 consumers are unaffected — at runtime and at the type level.

  React 19 is now the **development** baseline. The package's own `tsc --noEmit` requires React 19 types: `Select.tsx` passes an internal `RefObject<HTMLDivElement | null>` that React 18's `LegacyRef` rejects. That ref is internal context state and does not appear in the published `.d.ts`, so the constraint stops at this repository and never reaches consumers.

## 3.0.0

### Major Changes

- **Retroactive semver correction — no runtime changes since 2.7.5.**

  The `DatePicker` public API changed in **2.7.0** (`value: string` → `value?: Date`, new `onChange?: (date: Date) => void`, native `<input type="date">` replaced with a W3C APG dialog-grid calendar, and the `React.InputHTMLAttributes` passthrough removed), but 2.7.0 was published to npm as a MINOR. This `3.0.0` declares that breaking change honestly. There are **no code changes versus 2.7.5** — it is a semver-hygiene correction so the published version history matches the actual API contract.

  Migration (legacy ≤2.4 `string` API → 2.7+/3.0 `Date` API):

  ```diff
  - <DatePicker label="Birthday" value="2026-03-14" onChange={e => setVal(e.target.value)} />
  + <DatePicker label="Birthday" value={new Date(2026, 2, 14)} onChange={d => setVal(d)} />
  ```

  Notes:
  - Construct the `Date` with explicit numeric args (`new Date(2026, 2, 14)` = local midnight) rather than `new Date('2026-03-14')`, which parses as **UTC** midnight and can land on the previous day in negative-offset timezones.
  - `onChange` now receives a `Date` directly (no `event.target.value`).
  - Added props: `minDate?: Date`, `maxDate?: Date`, `locale?: string` (default `'en'`), `placeholder?: string`.
  - Removed: arbitrary HTML attribute passthrough (`name`, `min`, `max`, `data-*`) and `forwardRef`.

  Published `2.7.0`–`2.7.2` carry this change undeclared and will be `npm deprecate`-d with a pointer here (2.7.5 is intentionally left undeprecated — `@holmdigital/engine@2.6.0` resolves its `^2.7.2` range there).

## 2.7.5

### Patch Changes

- DataTable correctness and test determinism fixes (opus audit of 2.7.4 fixes):
  - **WR-03 follow-up**: DataTable sort collation is now pinned to the Swedish (`sv`) locale. The 2.7.4 `localeCompare` call used `undefined` as the locale, causing å/ä/ö to collate incorrectly on non-`sv` hosts (e.g. en-US/de CI runners and end-user browsers). Pinning `'sv'` makes ordering deterministic and correct for the Swedish home market. A new discriminating test confirms that `Åsa` sorts before `Ängla` (Å < Ä in Swedish collation), the opposite of the old code-unit order.
  - **De-flake**: The 2.7.4 regression tests for CR-01, CR-02, WR-01, and WR-03 performed synchronous DOM reads immediately after `await user.click()` / `rerender()`, producing a timing-sensitive 9-test failure signature under CPU load (reproduced by two opus auditors). All post-interaction assertions are now wrapped in `waitFor` for deterministic results.
  - **WR-02 documentation**: Added a JSDoc note on `DataTableProps` clarifying that `column.render` cells with their own uncontrolled/stateful DOM are keyed positionally and their state may not follow the row after a sort. A stable `rowKey` prop to address this is planned for 2.8.0. No behavior change; no new props added.

## 2.7.4

### Patch Changes

- DataTable accessibility bug fixes (Phase 30 code-review findings CR-01, CR-02, IN-01, IN-02, IN-03, IN-04, IN-05, WR-01, WR-03):
  - **CR-01 / WR-01**: Grid `onKeyDown` handler now ignores events that bubble up from interactive descendants (inputs, buttons, links) inside cells — clicks and keypresses on child widgets no longer hijack grid navigation or accidentally trigger sort on the wrong column.
  - **CR-02**: Roving anchor is clamped immediately when `data` shrinks below the current anchor row/col, ensuring exactly one `tabindex=0` cell is always present.
  - **IN-01**: `data-state="focused"` is now gated on actual grid focus — the Name column header no longer shows `data-state="focused"` on initial mount before the grid receives focus.
  - **IN-02**: Replaced `useLayoutEffect` with an isomorphic wrapper (`useIsomorphicLayoutEffect`) to eliminate the SSR `useLayoutEffect` warning.
  - **IN-03**: Extracted `rovingCellProps` helper to deduplicate `tabIndex`, `data-state`, `ref`, and `onClick` props across `<th>` and `<td>` cells.
  - **IN-04**: Space key now calls `e.preventDefault()` inside focused grid cells and non-sortable headers (after the CR-01 target guard, so Space typed in consumer-rendered inputs is unaffected) to suppress page scroll.
  - **IN-05**: Sort changes are now announced via a `<LiveRegion>` with `clearAfter={1000}` (e.g. "Sorted by Name, ascending"), fixing WCAG 4.1.3 Status Messages.
  - **WR-03**: Sort comparator replaced with a null-safe, locale-aware `localeCompare` with `{sensitivity:'base', numeric:true}` — null values sort last, numeric strings sort naturally (User2 before User10), null accessor renders as empty string.

## 2.7.3

### Patch Changes

- DataTable APG grid now exposes a single Tab stop (the roving cell anchor) — the inner sort `<button>` in sortable headers was incorrectly tab-focusable, so each sortable column added an extra document Tab stop, breaking the APG single-tab-stop contract (WCAG 2.1.1 keyboard navigation). The button now carries `tabIndex={-1}`; keyboard sorting is unchanged (Enter/Space on a focused sortable header still sorts via the roving-cell delegation per D-03) and mouse sorting is unchanged. Closes Phase 30 UAT Test 1 regression.

## 2.7.2

### Patch Changes

- 5d7716e: Public discoverability pass (npm metadata only, no runtime changes):
  - **engine**: description now leads with the differentiator (WCAG/EN 301 549 failure mapping to national law and enforcement bodies across 17 jurisdictions) instead of tech internals. Keywords: fixed `ead` typo to `eaa`, added `en-301-549`, `accessibility-testing`, `cli`. README clarifies the 12-language total vs per-subsystem locale file counts (9 CLI output files, 16 statement templates).
  - **standards**: description no longer leads with a single national law (DOS Act); now leads with the 17-jurisdiction WCAG-to-EN 301 549-to-national-law mapping with enforcement-body lookups. Keywords: added `en-301-549`, `eaa`.
  - **components**: description sharpened to lead with regulation-ready components and the 12-locale accessibility-statement generator. Keywords: added `en-301-549`, `eaa`, `accessibility-statement`.
  - All three packages: `homepage` now points to https://wiki.holmdigital.se (the developer documentation front door).

- Updated dependencies [5d7716e]
  - @holmdigital/standards@2.6.1

## 2.7.1

### Patch Changes

- Patch bump to publish updated README links and npm metadata (repo topics, `homepage` → wiki.holmdigital.se). No runtime changes.

## 2.7.0

### BREAKING — semver erratum (undeclared at release; corrected in 3.0.0)

> **Retroactive correction (2026-06-13).** The `DatePicker` public API changed in this release, but 2.7.0 was published to npm as a MINOR. The breaking change is recorded here, under the version where it actually shipped on the wire (verified against the published tarballs: 2.4.0 still had the `string` API; 2.7.0 has the `Date` API). It is declared honestly in `3.0.0`, which is otherwise code-identical to 2.7.5. See the `3.0.0` entry for the full migration guide.

- **`DatePicker` `value` prop type changed: `string` → `Date`** (Phase 28, source commit `dfc6f2d` `feat(28-01)!`). The pre-2.7.0 implementation rendered a native `<input type="date">` and inherited `value: string | number | readonly string[]` from `React.InputHTMLAttributes`. 2.7.0 replaced it with a W3C APG dialog-grid calendar; the public surface is now `value?: Date`, `onChange?: (date: Date) => void`.
  - Removed `extends React.InputHTMLAttributes<HTMLInputElement>` — arbitrary HTML attrs (`name`, `min`, `max`, `data-*`) no longer pass through.
  - `forwardRef` removed (the native input ref target is gone).
  - Added: `minDate?: Date`, `maxDate?: Date`, `locale?: string` (default `'en'`), `placeholder?: string`.

### Minor Changes

- 0b911ef: WCAG 2.1 AA conformance pass — closes 14 false-compliance gaps across Tooltip, Dialog, Modal, Toast, NavigationMenu, Combobox, and Select

  A post-2.3.0 audit found that several components advertised WCAG conformance their code did not deliver. This minor closes every BLOCKER finding and adds shared infrastructure to prevent recurrence.

  **New shared hooks** (`src/_hooks/`)
  - `useFocusTrap(containerRef, active, initialFocusRef?)` — moves focus into the container on activation, traps Tab inside, restores focus to the opener on deactivation.
  - `useScrollLock(active)` — ref-counted singleton so stacked dialogs/toasts compose safely.

  **Tooltip** (WCAG 1.4.13 Content on Hover or Focus — Dismissible + Hoverable)
  - Adds Escape-to-dismiss with proper guards (`if (open)` + `stopPropagation`) so it doesn't double-dismiss an enclosing dialog.
  - Adds `dismissed`-state so the tooltip doesn't immediately reopen while the trigger is still hovered/focused; resets on blur/leave so the next interaction starts fresh.
  - Adds `onMouseEnter`/`onMouseLeave` to `TooltipContent` with a 100 ms close delay so the pointer can transit from trigger to content (Hoverable).
  - Replaces `Math.random()` id with `useId()` for SSR-stable identifiers.

  **Dialog / Modal** (focus trap, focus restore, role/ARIA correctness)
  - Wires `useFocusTrap` so focus moves into the dialog on open and returns to the opener on close.
  - Adds `initialFocusRef?: RefObject<HTMLElement>` prop so consumers can land focus on the safe choice (e.g. Cancel) for destructive confirms.
  - `variant="alert"` now produces `role="alertdialog"` (was `dialog`).
  - Adds `aria-modal="true"`.
  - Replaces hardcoded `id="dialog-title"` / `id="dialog-desc"` with `useId()` — multiple dialogs on the same page no longer collide.
  - Backdrop-click detection now uses `e.target === dialog` instead of geometric comparison — works correctly for transformed/scaled dialogs.
  - Adds `closeOnBackdropClick?: boolean` and `closeOnEscape?: boolean` props (both default `true`).
  - Close button now calls `onClose` directly; `useScrollLock` replaces the local boolean and stays in sync across stacked dialogs.

  **Toast** (WCAG 2.2.1 Timing Adjustable, 4.1.3 Status Messages)
  - `error` toasts default to `Infinity` duration (sticky until dismissed).
  - Non-error toasts use a reading-rate-aware duration: `max(5000ms, content.length * 50ms)`.
  - Auto-dismiss timer pauses on hover or focus; resumes on leave/blur.
  - `role` and `aria-live` are now severity-aware: `alert`/`assertive` for error/warning, `status`/`polite` for info/success.
  - `ToastProvider` listens for Escape at the document level and dismisses the most-recent urgent (error/warning) toast.
  - Replaces `Math.random()` id with a monotonic counter ref.

  **NavigationMenu**
  - Adds `aria-controls` linking the trigger button to a stable `useId()` dropdown id.
  - Adds `ArrowDown` on the closed trigger to open the submenu and focus the first item (per APG Disclosure Navigation Menu).
  - Adds focus parity: submenu opens on `onFocus` of the `<li>`, not just hover.
  - Escape now `stopPropagation()`s so it doesn't double-dismiss a parent dialog.
  - JSDoc updated to accurately describe the disclosure pattern (not the menu/menuitem pattern).

  **Combobox** (APG keyboard contract)
  - Adds `Home`, `End`, `PageUp`, `PageDown` to the keyboard handler.
  - Escape now `stopPropagation()`s so it doesn't double-dismiss a parent dialog.

  **Select** (APG Listbox + visual-only focus → AT-announced focus)
  - Adds `aria-controls` on the trigger pointing to the listbox `useId()` id.
  - Adds `aria-activedescendant` on the trigger so screen readers announce the focused option as the user navigates.
  - Adds full APG keyboard support: `Home`, `End`, `PageUp`, `PageDown`, type-ahead with 500 ms reset window.
  - Escape now `stopPropagation()`s so it doesn't double-dismiss a parent dialog.
  - Refactors option tracking from a fragile ref-array (broke on commit-timing) to a DOM-query approach that always reflects the current options.

  **Tests**
  - New per-component test files for Tooltip (9), Dialog (6), Toast (6), Select (5) covering the new keyboard / focus / ARIA behaviour.
  - Total: 162 components tests, all green.

### Patch Changes

- c75ea8a: PUB-09 (Phase 33): `verify` script now chains `lint` (eslint) and `typecheck` (tsc --noEmit) before `check:exports` / `check:types` / `test:ci`. `prepublishOnly` unchanged. Added `@types/node@^22.10.2` as devDependency. Resolved 27 pre-existing `tsc --noEmit` errors across 5 categories (Node types, vitest-axe matcher augmentation, read-only ref assignment, unused @ts-expect-error, LiveRegionLocale narrowing). Public API byte-equivalent to 2.6.0.
- Updated dependencies [c75ea8a]
  - @holmdigital/standards@2.5.3

> **Release-train note (2026-06-13 erratum).** The `2.6.1`, `2.6.0`, and `2.5.0` entries below were internal release-train bumps that were **not individually published to npm** — the published wire went `2.4.0` → `2.7.0`. Their contents (Phase 31/32/33 work) reached npm bundled inside `2.7.0`. Kept here for development history.

## 2.6.1 — 2026-05-12

### Changed — Publish hygiene (PUB-09, Phase 33)

- `verify` script now chains `lint` (eslint) and `typecheck` (tsc --noEmit) before `check:exports` / `check:types` / `test:ci`. `prepublishOnly` unchanged — `npm publish` now fails if lint or typecheck reports errors.
- Added `@types/node@^22.10.2` to devDependencies (matches engine + standards monorepo pin). Dev-side only — does not affect published runtime bundle.
- Resolved 27 pre-existing `tsc --noEmit` errors across 5 categories (all dev-side; public API byte-equivalent to 2.6.0):
  1. Node.js types — `@types/node` resolution for `node:fs` / `node:path` / `node:url` / `__dirname` in test files (Route A1: devDependency install + minimal `tsconfig.json` `types: ["node"]` overlay so TS picks it up)
  2. vitest-axe matcher type augmentation — `declare module 'vitest'` for `toHaveNoViolations` in `src/_test/setup.ts`
  3. Read-only `ref.current` assignment in Phase-22 template-setter pattern — `MutableRefObject` cast applied across 8 files (Button, Checkbox, FormField, Heading, RadioGroup, SkipLink test files + `_test/helpers/expectKeyboardSequence` helper site); expanded from the 2 files originally planned after preflight grep surfaced the same pattern repo-wide
  4. Removed unused `@ts-expect-error` directive in `expectKeyboardSequence.test.ts`
  5. Narrowed `LiveRegionLocale` resolution in `_i18n/live-region-strings.ts` at the two locale-fallback sites (`getAnnouncement` + `getDateAnnouncement`)
- Resolved 5 pre-existing lint errors absorbed into PUB-09 scope (dormant on master because lint wasn't part of any gate pre-Phase-33):
  - 4 × `'React' is not defined` (no-undef) in DatePicker.tsx source + Dialog/Modal/NavigationMenu test files → added `import type React from 'react'` (TS-only namespace import, zero runtime impact)
  - 1 × `Rule react-hooks/exhaustive-deps not found` at DatePicker.tsx:124 inline-disable comment → installed `eslint-plugin-react-hooks@7.1.1` at monorepo root devDeps and narrowly registered ONLY the `exhaustive-deps` rule (full `react-hooks/recommended` set surfaces 18 pre-existing react-compiler violations deferred to a dedicated v0.7 audit plan)
  - Plus 1 × unused React import removed in Breadcrumbs.test.tsx
- No public exports changed. No test behavior changed. No `as any` casts introduced.

## 2.6.0 — 2026-05-12

### Added — Test coverage (TC-15, Phase 32)

- **Tier 1 + Tier 2 test suites for the 7 remaining uncovered components**:
  - Card, Skeleton, Heading, SkipLink, ProgressBar, Switch, Pagination
  - Each new `*.test.tsx` follows the Phase 22 template-setter shape:
    - `// @vitest-environment jsdom` first line
    - `WCAG SCs covered:` JSDoc header
    - `describe('Tier 1: Table Stakes', …)` + `describe('Tier 2: …', …)`
    - ≥ 1 `expectNoAxeViolations` smoke per file
    - D-02a anti-pattern grep gate clean (zero `querySelector` / `configureAxe` / `toMatchSnapshot` / `fireEvent` in the new files)
- **Tooltip.test.tsx audited** and augmented in place: appended Tier 1 + Tier 2 blocks + axe smoke. Legacy SC 1.4.13 hover/escape/aria-describedby suite preserved under a documented D-02a waiver (fake-timer + user-event v14 + vitest 4 deadlock; race-condition surface is the tighter constraint).
- **Test-file count: 22 → 29** colocated component `*.test.tsx` (+7 new files). `check-wcag-headers.mjs` enumerates all test files (including `_hooks/useFocusTrap.test.tsx` and the AccessibilityStatement regression file) carrying the marker.

### ROADMAP arithmetic reconciliation

- Success criterion #4 stated "28 → 36" test files; actual baseline was 22 (excluding `_test/` helpers, `index.test.ts`, `date-utils.test.ts`, `*.regression.test.tsx`, and `useFocusTrap.test.tsx`); actual target is 29. ROADMAP updated.
- Success criterion #5 stated `test:wcag-headers` "24 → 32"; actual baseline 22, target 29. ROADMAP updated.
- Success criterion #1 stated "8 new test files"; actual: 7 new + 1 augmented (Tooltip already existed).

### Not changed

- No source modifications. Public API byte-equivalent to 2.5.0. MINOR bump per project precedent (Phase 22/24/30/31): every test-coverage milestone in this codebase ships as MINOR even when source is untouched, so that downstream consumers see an honest release-train tick.

## 2.5.0 — 2026-05-12

### Added

- **NavigationMenu APG Menubar opt-in (TC-14-IMPL, Phase 31)**
  - New optional prop `pattern?: 'disclosure' | 'menubar'` on `NavigationMenuProps`. Default `'disclosure'` preserves v0.6 byte-for-byte.
  - `pattern="menubar"` enables the full W3C APG Menubar contract:
    - `role="menubar"` / `role="menuitem"` / `role="menu"` / `role="none"` chain
    - Single-`tabindex="0"` roving across top-level items
    - Arrow horizontal/vertical (clamped at first/last), Home/End
    - ArrowDown opens submenu + focuses first; ArrowUp opens + focuses last
    - Inside open submenu: ArrowUp/Down (clamped), ArrowLeft closes + refocuses trigger, ArrowRight crosses to next menubar parent's submenu
    - Escape closes submenu + refocuses trigger + `stopPropagation` (Phase 24 Dialog-ancestor safety)
    - Enter/Space on trigger opens submenu; on leaf `<a>` preserves native activation (D-04)
    - Type-ahead first-character match with 500 ms buffer timeout (D-02); locale-naive `.toLowerCase()` (D-08); scope-aware (buffer resets on menubar↔submenu boundary)
    - WCAG 2.1.1 / 2.4.3 / 4.1.2 claimed in source JSDoc
  - Test surface 20 → 43 tests; new Tier 2 Menubar block is D-02a-clean (zero `fireEvent` / `querySelector` / `configureAxe` / `toMatchSnapshot`). Whole-file `fireEvent` count preserved at pre-phase baseline 23 (legacy Disclosure block byte-equivalent).
- **No breaking changes** — `NavigationMenuProps` adds only `pattern`; `NavItem` byte-identical.

### Deferred

- Default flip to `pattern="menubar"` — future major (3.0.0).
- Locale-aware type-ahead (`toLocaleLowerCase('sv-SE')`).
- Submenu wrap-around.

## 2.4.0 — 2026-05-12

### Added

- **DataTable APG Grid Cell-Wise Keyboard Navigation (TC-12-IMPL, Phase 30)**
  - `<table role="grid">` + `<tr role="row">` + `<th role="columnheader">` + `<td role="gridcell">` overlay on the existing native table semantics.
  - Full APG grid keyboard matrix:
    - Arrow Left/Right/Up/Down — cell-wise navigation (clamped at row/col bounds; header row at `row = -1`)
    - Home / End — first / last column of the current row
    - Ctrl+Home / Ctrl+End — table corners (first `<th>` / last `<td>`)
    - PageUp / PageDown — 10-row paging (`PAGE_SIZE = 10`, module-scope const)
  - Single-`tabindex="0"` roving anchor across header + data rows; click on any cell moves the anchor.
  - Enter / Space on a focused sortable `<th>` delegates to the existing `handleSort` (direct call, not inner-`<button>.click()`).
  - Arrow / Home / End / PageUp / PageDown / Ctrl+Home / Ctrl+End **never** trigger sort (focus-only — D-07).
  - WCAG 2.1.1 Keyboard claimed in source JSDoc; axe-clean smoke passes on default and sorted renders.
- DataTable test surface expanded from 17 to 33 tests; Phase 24 no-throw stubs converted to real focus assertions with `toHaveFocus()` + `tabindex` checks. D-02a anti-pattern gate clean (zero `querySelector` / `configureAxe` / `toMatchSnapshot` / `fireEvent`).

### Unchanged (no breaking changes)

- `DataTableProps` interface body byte-identical — no new prop added (`PAGE_SIZE` is a module-scope const).
- Sortable-header contract (`scope="col"`, `aria-sort` cycling undefined→ascending→descending, inner `<button>` with hidden glyph) preserved byte-equivalent.

## 2.3.0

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

## 2.2.0

### Minor Changes

- Add IT, PT, PL locale support and EAA sector-aware enforcement bodies and national laws

### Patch Changes

- Updated dependencies
  - @holmdigital/standards@2.2.0

## 2.1.3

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

## 2.1.1

### Patch Changes

- Fix three known bugs: cloud client now sends correct engine version from package.json instead of hardcoded '1.4.4', CLI --version reports actual version instead of '0.1.0', and AccessibilityStatement component now correctly renders Norwegian (no/nb) locale templates instead of falling back to English.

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
  - @holmdigital/standards@2.1.0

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
  - @holmdigital/standards@2.0.0

## 1.1.0

### Minor Changes

- 4c06ccf: feat: add Heading component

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
