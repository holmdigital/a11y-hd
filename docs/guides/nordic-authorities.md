# Accessibility Enforcement Authorities Guide

Quick reference for accessibility enforcement authorities across supported countries.

## Sweden 🇸🇪

### Digitaliseringsmyndigheten - Public Sector (WAD) and Private Sector (EAA)
**Responsibility, public sector:** Enforces DOS-lagen  
**Responsibility, private sector:** Market surveillance for products, plus sector authority for electronic communications, banking and e-commerce services; coordinates when a case may concern several supervisory authorities  
**Website:** https://digitaliseringsmyndigheten.se  
**Since:** 2027-01-01. Until 2026-12-31 the authorities were Digg (public sector) and PTS (private sector). Their registry entries, `se-digg` and `se-pts`, are kept as history.

**Other sector authorities** (tillsyn is split by service type: Digitaliseringsmyndigheten is one of five authorities, not the sole or parent authority):
| Authority | Sector |
|-----------|--------|
| Konsumentverket | Passenger transport services: websites, mobile apps, electronic ticketing |
| Mediemyndigheten | Audiovisual media services (streaming) |
| MTM | E-books and e-book software |
| Transportstyrelsen | Passenger transport services: remaining parts not covered by Konsumentverket |

## Norway 🇳🇴

### UU-tilsynet
**Full name:** Tilsynet for universell utforming av IKT  
**Responsibility:** Both public and private sector  
**Website:** https://uutilsynet.no  
**Note:** Very active with inspections. Norway follows EU via EEA agreement.

**Sanctions:** Daily fines (tvangsmulkt) until issues are fixed.

## Denmark 🇩🇰

### Digitaliseringsstyrelsen
**Responsibility:** Public sector accessibility  
**Website:** https://digst.dk

**Sanctions:** Police reports and fines for severe/repeated violations.

## Finland 🇫🇮

### AVI - Public Sector
**Full name:** Regionförvaltningsverket i Södra Finland  
**Responsibility:** Public websites and apps  
**Website:** https://saavutettavuusvaatimukset.fi

### Traficom - Private Sector (EAA)
**Responsibility:** Transport and communications  
**Website:** https://www.traficom.fi

### Valvira
**Responsibility:** Health and social services  

## Germany DE

### BFIT-Bund - Public Sector (WAD)
**Full name:** Uberwachungsstelle des Bundes fur Barrierefreiheit von Informationstechnik
**Responsibility:** Federal monitoring of public sector accessibility
**Website:** https://www.bfit-bund.de

### Marktuberwachungsbehorden - Private Sector (EAA)
**Responsibility:** Market surveillance for BFSG compliance

## France FR

### DINUM - Public Sector (WAD)
**Full name:** Direction interministerielle du numerique
**Responsibility:** Enforces RGAA for public sector
**Website:** https://accessibilite.numerique.gouv.fr

## Netherlands NL

### Logius - Public Sector (WAD)
**Responsibility:** Public sector digital accessibility
**Website:** https://www.digitoegankelijk.nl

## Spain ES

### OAW - Public Sector (WAD)
**Full name:** Observatorio de Accesibilidad Web
**Responsibility:** Public sector web accessibility monitoring

## Italy IT

### AgID - Public and Private Sector
**Full name:** Agenzia per l'Italia Digitale
**Responsibility:** Both WAD and EAA enforcement
**Website:** https://www.agid.gov.it

## Portugal PT

### AMA - Public Sector (WAD)
**Full name:** Agencia para a Modernizacao Administrativa
**Responsibility:** Public sector digital accessibility
**Website:** https://www.acessibilidade.gov.pt

## Poland PL

### Ministerstwo Cyfryzacji - Public Sector
**Full name:** Ministry of Digital Affairs
**Responsibility:** Public sector digital accessibility
**Website:** https://www.gov.pl/web/cyfryzacja

## Ireland IE

### NDA - Public Sector (WAD)
**Full name:** National Disability Authority
**Responsibility:** Public sector accessibility monitoring
**Website:** https://nda.ie

---

## Using the API

```typescript
import {
  getEnforcementBody,
  getNordicAuthoritiesByCountry,
  getNordicAuthority
} from '@holmdigital/standards';

// Get enforcement body by sector
getEnforcementBody('SE', 'public');   // → "Digitaliseringsmyndigheten"
getEnforcementBody('SE', 'private');  // → "Digitaliseringsmyndigheten"
getEnforcementBody('IT', 'public');   // → "Agency for Digital Italy (AgID)"

// Get all Swedish authorities (the current one, plus Digg and PTS as history)
const swedish = getNordicAuthoritiesByCountry('SE');

// Get specific authority data
const current = getNordicAuthority('se-digitaliseringsmyndigheten');
```
