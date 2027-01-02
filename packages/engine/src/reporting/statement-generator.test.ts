import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { generateStatementContent, resolveNationalLawReference } from './statement-generator';
import type { ScanResult } from '../core/regulatory-scanner';
import type { StatementMetadata } from './statement-generator';
import {
    getEnforcementBody,
    getEnforcementStatementText,
    getNationalLawByFramework,
    getNationalLawForSector,
    getNationalLaws,
    isNameAttested,
    NATIONAL_LAW_FALLBACK,
} from '@holmdigital/standards';
import type { Country, NationalLaw } from '@holmdigital/standards';

/**
 * Intern #82: vad lagplatsen ska visa. Namnet om lagnamnet är attesterat,
 * annars fallback-frasen på utlåtandets språk. Testerna följer registret i
 * stället för att låsa dagens läge, så att ett land som tänds inte kräver att
 * någon skriver om dem.
 */
const lagplatsen = (law: NationalLaw | null | undefined, lang: string): string =>
    law && isNameAttested(law)
        ? law.fullName
        : NATIONAL_LAW_FALLBACK[lang.split('-')[0]] ?? NATIONAL_LAW_FALLBACK.en;

const TEMPLATES_DIR = path.join(__dirname, 'templates');
const templateFiles = fs.readdirSync(TEMPLATES_DIR).filter(f => f.endsWith('.json'));

// Mock ScanResult with representative data to exercise substitution paths
const mockResult: ScanResult = {
    url: 'https://example.se',
    timestamp: new Date().toISOString(),
    metadata: {
        engineVersion: '2.1.6',
        axeCoreVersion: '4.11.1',
        standardsVersion: '1.0.0',
        scanDuration: 1200,
        pageTitle: 'Example Site',
        pageLanguage: 'en',
    },
    reports: [
        {
            ruleId: 'color-contrast',
            wcagCriteria: '1.4.3',
            impact: 'serious',
            severity: 'high',
            description: 'Elements must have sufficient color contrast',
            help: 'Ensure sufficient color contrast',
            helpUrl: 'https://dequeuniversity.com/rules/axe/4.6/color-contrast',
            nodes: [],
            element: '',
            selector: '.example',
            regulatoryMapping: {
                eaaArticle: '3.1',
                wadDirective: '4.1',
            },
        },
    ],
    stats: {
        passed: 45,
        critical: 0,
        high: 1,
        medium: 0,
        low: 0,
        total: 46,
    },
    score: 85,
    complianceStatus: 'partial',
    legalSummary: {
        wadViolations: 1,
        eaaViolations: 0,
        eaaDeadlineViolations: 0,
    },
};

const metadata: StatementMetadata = {
    organizationName: 'Test Organization',
    contactEmail: 'test@example.se',
    phoneNumber: '+46-70-123-4567',
    responseTime: '2 days',
    country: 'SE',
    publishDate: '2024-06-15',
};

// Regex matching the {<placeholder>} pattern used in templates
const PLACEHOLDER_REGEX = /\{<[^>]+>\}/g;

describe('Template placeholder exhaustiveness', () => {
    it.each(templateFiles)(
        'should produce output with no leftover placeholders for %s',
        async (file) => {
            const lang = file.replace('.json', '');
            const output = await generateStatementContent(mockResult, lang, 'md', metadata);

            const leftover = output.match(PLACEHOLDER_REGEX);
            expect(
                leftover,
                `Found unsubstituted placeholders in ${lang} output: ${leftover?.join(', ')}`
            ).toBeNull();
        }
    );

    it('should throw a clear error for a non-existent locale', async () => {
        await expect(
            generateStatementContent(mockResult, 'xx', 'md', metadata)
        ).rejects.toThrow(/template not found for locale "xx"/i);
    });

    it('should discover all 16 expected template files', () => {
        expect(templateFiles.length).toBeGreaterThanOrEqual(16);
        const langs = templateFiles.map(f => f.replace('.json', '')).sort();
        expect(langs).toEqual(
            expect.arrayContaining(['da', 'de', 'en', 'en-au', 'en-ca', 'en-gb', 'en-us', 'es', 'fi', 'fr', 'it', 'nl', 'no', 'pl', 'pt', 'sv'])
        );
    });
});

/**
 * Locale-specific output verification.
 * Validates ENGI-01/02/03: each EU locale produces locale-specific evaluationMethod
 * text and compliance status phrases in Markdown output — not English fallbacks.
 *
 * The status phrases come from the template choice blocks (not the STATUS_LABELS map),
 * so we verify distinctive locale-specific compliance wording from the actual templates.
 */
describe('Locale-specific output verification', () => {
    // [lang, expectedEvalMethodSubstring, expectedStatusPhrase]
    // mockResult has score=85, complianceLevel='partial', so the partial choice text appears.
    // Status phrases are extracted from each template's technical-section choice block.
    const localeExpectations: [string, string, string][] = [
        ['sv', 'Automatiserad granskning', 'delvis förenlig'],
        ['en', 'Automated scan', 'partially compliant'],
        ['en-au', 'Automated scan', 'partially compliant'],
        ['no', 'Automatisert gjennomgang', 'delvis i samsvar'],
        ['fi', 'Automaattinen tarkistus', 'osittain'],
        ['da', 'Automatiseret gennemgang', 'delvist i overensstemmelse'],
        ['de', 'Automatisierte Prüfung', 'teilweise mit den Barrierefreiheitsanforderungen vereinbar'],
        ['fr', 'Analyse automatisée', 'partiellement conforme'],
        ['es', 'Análisis automatizado', 'parcialmente conforme'],
        ['nl', 'Geautomatiseerde controle', 'gedeeltelijk in overeenstemming'],
        // Intern #65: dessa tre hade tidigare ett lagnamn i sin förväntan, och det
        // var defekten. Namnet stod i mallen i klartext, så testet gick grönt
        // just för att mallen gick förbi lagvalet. Lagnamnet kommer nu ur datan
        // via {<national_law>}, alltså ur metadata.country — som i den här
        // fixturen är 'SE'. Rätt förväntan är därför samma neutrala fras som
        // 'en' och 'en-au' redan har. Lagvalet per land täcks av egna tester.
        ['en-gb', 'Automated scan', 'partially compliant'],
        ['en-us', 'Automated scan', 'partially compliant'],
        ['en-ca', 'Automated scan', 'partially compliant'],
    ];

    it.each(localeExpectations)(
        'should produce locale-specific evaluationMethod and status label for %s',
        async (lang, expectedEvalMethod, expectedStatusPhrase) => {
            const output = await generateStatementContent(mockResult, lang, 'md', metadata);

            // Verify locale-specific evaluationMethod text appears
            expect(output).toContain(expectedEvalMethod);

            // Verify locale-specific compliance status phrase appears in the output
            expect(output.toLowerCase()).toContain(expectedStatusPhrase.toLowerCase());

            // Verify English fallback text is NOT present (except for English locale)
            if (!lang.startsWith('en')) {
                expect(output).not.toContain('Automated scan');
                expect(output.toLowerCase()).not.toContain('partially compliant');
            }
        }
    );
});

describe('TLD country detection for en-* locales', () => {
    it('should detect .uk TLD as GB country', async () => {
        const ukResult = { ...mockResult, url: 'https://example.gov.uk' };
        const output = await generateStatementContent(ukResult, 'en-gb', 'md', { ...metadata, country: undefined });
        // Intern #63: myndighetsnamnet kommer nu ur lagposten i stället för ur en
        // handskriven tabell som sa emot datan. Testet mäter TLD-detektion, och
        // gör det lika bra med det rättade namnet.
        expect(output).toContain('Central Digital and Data Office');
    });

    it('should detect .us TLD as US country', async () => {
        const usResult = { ...mockResult, url: 'https://example.us' };
        const output = await generateStatementContent(usResult, 'en-us', 'md', { ...metadata, country: undefined });
        expect(output).toContain('Department of Justice');
    });

    it('should detect .ca TLD as CA country', async () => {
        const caResult = { ...mockResult, url: 'https://example.gc.ca' };
        const output = await generateStatementContent(caResult, 'en-ca', 'md', { ...metadata, country: undefined });
        expect(output).toContain('Accessibility Commissioner');
    });

    it('should detect .com.au TLD as AU country', async () => {
        const auResult = { ...mockResult, url: 'https://example.com.au' };
        const output = await generateStatementContent(auResult, 'en-au', 'md', { ...metadata, country: undefined });
        expect(output).toContain(getEnforcementBody('AU'));
    });

    it('should not detect .gov TLD as any specific country — falls back to EU', async () => {
        const govResult = { ...mockResult, url: 'https://example.gov' };
        const output = await generateStatementContent(govResult, 'en-us', 'md', { ...metadata, country: undefined });
        // .gov is unmapped, defaults to EU (not SE or US)
        expect(output).not.toContain('Department of Justice');
        expect(output).toContain('DG CNECT');
    });
});

/**
 * Intern #94 fråga 4 (Juno 2026-09-24): AU-mallens avsnitt om regeringens
 * digitalpolicy beskriver en policy för federala myndigheter och ingen annan.
 * I ett utlåtande från ett privat företag är det sakligt fel, oavsett datumen.
 */
describe('Avsnitt som bara gäller en sektor', () => {
    const au = { ...metadata, country: 'AU' as Country };

    it.each(['md', 'html'] as const)('AU-policyavsnittet renderas bara för offentlig sektor (%s)', async (format) => {
        const offentlig = await generateStatementContent(mockResult, 'en-au', format, { ...au, sector: 'public' });
        const privat = await generateStatementContent(mockResult, 'en-au', format, { ...au, sector: 'private' });
        expect(offentlig).toContain('Digital Inclusion Standard');
        for (const text of ['Australian Government digital policy', 'Digital Inclusion Standard', 'Commonwealth agencies']) {
            expect(privat).not.toContain(text);
        }
        // Resten av utlåtandet står kvar.
        expect(privat).toContain('Australian Human Rights Commission');
    });

    it('varje sektorsbegränsning i mallarna nämner bara giltiga sektorer', () => {
        for (const file of templateFiles) {
            const template = JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, file), 'utf-8'));
            for (const s of template.sections) {
                if (s.sectors === undefined) continue;
                expect(Array.isArray(s.sectors) && s.sectors.length > 0, `${file}:${s.id}`).toBe(true);
                for (const sector of s.sectors) expect(['public', 'private'], `${file}:${s.id}`).toContain(sector);
            }
        }
    });
});

describe('TLD detection — extended country coverage', () => {
    it('should detect .de TLD as DE country', async () => {
        const deResult = { ...mockResult, url: 'https://example.de' };
        const output = await generateStatementContent(deResult, 'de', 'md', { ...metadata, country: undefined });
        expect(output).toContain('BFIT-Bund');
    });

    it('should detect .fr TLD as FR country', async () => {
        const frResult = { ...mockResult, url: 'https://example.fr' };
        const output = await generateStatementContent(frResult, 'fr', 'md', { ...metadata, country: undefined });
        expect(output).toContain('DINUM');
    });

    it('should detect .nl TLD as NL country', async () => {
        const nlResult = { ...mockResult, url: 'https://example.nl' };
        const output = await generateStatementContent(nlResult, 'nl', 'md', { ...metadata, country: undefined });
        // Intern #63: myndighetsnamnet kommer nu ur lagposten i stället för ur en
        // handskriven tabell som sa emot datan. Testet mäter TLD-detektion, och
        // gör det lika bra med det rättade namnet.
        expect(output).toContain('Binnenlandse Zaken');
    });

    it('should detect .es TLD as ES country', async () => {
        const esResult = { ...mockResult, url: 'https://example.es' };
        const output = await generateStatementContent(esResult, 'es', 'md', { ...metadata, country: undefined });
        // Intern #63: myndighetsnamnet kommer nu ur lagposten i stället för ur en
        // handskriven tabell som sa emot datan. Testet mäter TLD-detektion, och
        // gör det lika bra med det rättade namnet.
        expect(output).toContain('Ministerio para la Transformación Digital');
    });

    it('should detect .it TLD as IT country', async () => {
        const itResult = { ...mockResult, url: 'https://example.it' };
        const output = await generateStatementContent(itResult, 'en', 'md', { ...metadata, country: undefined });
        expect(output).toContain('AgID');
    });

    it('should fall back to EU for .eu TLD (not SE)', async () => {
        const euResult = { ...mockResult, url: 'https://example.eu' };
        const output = await generateStatementContent(euResult, 'en', 'md', { ...metadata, country: undefined });
        // Must NOT contain the Swedish authority: EU fallback should show DG CNECT
        expect(output).not.toContain('Digitaliseringsmyndigheten');
        expect(output).toContain('DG CNECT');
    });

    it('should fall back to EU for .com TLD (not SE)', async () => {
        const comResult = { ...mockResult, url: 'https://example.com' };
        const output = await generateStatementContent(comResult, 'en', 'md', { ...metadata, country: undefined });
        // Must NOT contain the Swedish authority
        expect(output).not.toContain('Digitaliseringsmyndigheten');
        expect(output).toContain('DG CNECT');
    });

    it('metadata.country overrides TLD detection', async () => {
        const deResult = { ...mockResult, url: 'https://example.de' };
        const output = await generateStatementContent(deResult, 'sv', 'md', { ...metadata, country: 'SE' });
        // metadata.country='SE' wins over .de TLD
        expect(output).toContain('Digitaliseringsmyndigheten');
    });
});

describe('EU locale enforcement body and national law verification', () => {
    const euLocales: [string, string][] = [
        ['sv', 'SE'],
        ['no', 'NO'],
        ['da', 'DK'],
        ['nl', 'NL'],
        ['de', 'DE'],
        ['fr', 'FR'],
        ['es', 'ES'],
        ['fi', 'FI'],
    ];

    it.each(euLocales)(
        'should produce correct enforcement body for %s locale (country %s)',
        async (lang, countryCode) => {
            const output = await generateStatementContent(
                mockResult,
                lang,
                'md',
                { ...metadata, country: countryCode }
            );
            const expectedBody = getEnforcementBody(countryCode as Country, 'public');
            expect(output).toContain(expectedBody);
        }
    );

    it.each(euLocales)(
        'should produce correct national law name for %s locale (country %s)',
        async (lang, countryCode) => {
            const output = await generateStatementContent(
                mockResult,
                lang,
                'md',
                { ...metadata, country: countryCode }
            );
            const law = getNationalLawByFramework('WAD', countryCode as Country);
            if (law) {
                // Intern #82: namnet bara när det är attesterat, annars frasen.
                expect(output).toContain(lagplatsen(law, lang));
                if (!isNameAttested(law)) expect(output).not.toContain(law.fullName);
            }
        }
    );
});

describe('TLD detection for EU locales', () => {
    const euTldTests: [string, string, string][] = [
        ['de', 'https://example.de', 'DE'],
        ['fr', 'https://example.fr', 'FR'],
        ['nl', 'https://example.nl', 'NL'],
        ['es', 'https://example.es', 'ES'],
    ];

    it.each(euTldTests)(
        'should detect .%s TLD and produce correct enforcement body',
        async (tld, url, countryCode) => {
            const tldResult = { ...mockResult, url };
            const output = await generateStatementContent(
                tldResult,
                tld,
                'md',
                { ...metadata, country: undefined }
            );
            const expectedBody = getEnforcementBody(countryCode as Country, 'public');
            expect(output).toContain(expectedBody);
        }
    );
});

describe('National law substitution', () => {
    // These tests verify the substitution key is registered in statement-generator's substitution map.
    // Templates don't currently use {<national_law>} so we verify via the exhaustiveness test
    // (no leftover placeholder) and via direct unit-testing of the resolved value.

    it('should not leave {<national_law>} as unsubstituted placeholder for DE', async () => {
        const deResult = { ...mockResult, url: 'https://example.de' };
        const output = await generateStatementContent(deResult, 'de', 'md', { ...metadata, country: 'DE' });
        expect(output).not.toMatch(/\{<national_law>\}/);
    });

    it('should not leave {<national_law>} as unsubstituted placeholder for SE', async () => {
        const output = await generateStatementContent(mockResult, 'sv', 'md', { ...metadata, country: 'SE' });
        expect(output).not.toMatch(/\{<national_law>\}/);
    });

    it('should not leave {<national_law>} as unsubstituted placeholder for GB (no WAD law)', async () => {
        const gbResult = { ...mockResult, url: 'https://example.gov.uk' };
        const output = await generateStatementContent(gbResult, 'en-gb', 'md', { ...metadata, country: 'GB' });
        // GB has no WAD law — {<national_law>} should produce empty string (no leftover placeholder)
        expect(output).not.toMatch(/\{<national_law>\}/);
    });

    it('should not leave {<national_law>} as unsubstituted placeholder for EU fallback', async () => {
        const output = await generateStatementContent(mockResult, 'en', 'md', { ...metadata, country: 'EU' });
        expect(output).not.toMatch(/\{<national_law>\}/);
    });
});

describe('Engine HTML output pipeline smoke test', () => {
    it('should produce HTML output with markup and locale-specific content for en', async () => {
        const output = await generateStatementContent(mockResult, 'en', 'html', metadata);

        // Verify HTML markup was produced (not Markdown)
        expect(output).toContain('<');

        // Verify English title marker from component renderer
        expect(output).toContain('Accessibility of');

        // Verify no leftover placeholders
        expect(output).not.toMatch(PLACEHOLDER_REGEX);
    });
});

describe('TLD detection — pt and pl', () => {
    it('should detect .pt TLD as PT country', async () => {
        const ptResult = { ...mockResult, url: 'https://example.pt' };
        const output = await generateStatementContent(ptResult, 'pt', 'md', { ...metadata, country: undefined });
        expect(output).toContain(getEnforcementBody('PT', 'public'));
    });

    it('should detect .pl TLD as PL country', async () => {
        const plResult = { ...mockResult, url: 'https://example.pl' };
        const output = await generateStatementContent(plResult, 'pl', 'md', { ...metadata, country: undefined });
        expect(output).toContain(getEnforcementBody('PL', 'public'));
    });
});

describe('New locale enforcement body and national law verification (it/pt/pl)', () => {
    const newLocales: [string, string][] = [
        ['it', 'IT'],
        ['pt', 'PT'],
        ['pl', 'PL'],
    ];

    it.each(newLocales)(
        'should produce correct enforcement body for %s locale (country %s)',
        async (lang, countryCode) => {
            const output = await generateStatementContent(
                mockResult,
                lang,
                'md',
                { ...metadata, country: countryCode }
            );
            const expectedBody = getEnforcementBody(countryCode as Country, 'public');
            expect(output).toContain(expectedBody);
        }
    );

    it.each(newLocales)(
        'should produce correct national law name for %s locale (country %s)',
        async (lang, countryCode) => {
            const output = await generateStatementContent(
                mockResult,
                lang,
                'md',
                { ...metadata, country: countryCode }
            );
            const law = getNationalLawByFramework('WAD', countryCode as Country);
            if (law) {
                // Intern #82: namnet bara när det är attesterat, annars frasen.
                if (isNameAttested(law)) expect(output).toContain(law.law);
                else {
                    expect(output).toContain(lagplatsen(law, lang));
                    expect(output).not.toContain(law.law);
                }
            }
        }
    );
});

describe('EAA sector support', () => {
    it('should use EAA enforcement body when sector is private for DE', async () => {
        const output = await generateStatementContent(
            mockResult, 'de', 'md',
            { ...metadata, country: 'DE', sector: 'private' }
        );
        const eaaBody = getEnforcementBody('DE', 'private');
        expect(output).toContain(eaaBody);
    });

    it('should name all five enforcement bodies when sector is private for SE', async () => {
        // Intern #83 och #94 fråga 2: tillsynen över LPTT är delad, så
        // avsnittet anger fördelningen i stället för en ensam myndighet. Från
        // 2027-01-01 står Digitaliseringsmyndigheten där PTS stod (Intern #156).
        const output = await generateStatementContent(
            mockResult, 'sv', 'md',
            { ...metadata, country: 'SE', sector: 'private' }
        );
        for (const namn of ['Digitaliseringsmyndigheten', 'Mediemyndigheten', 'Myndigheten för tillgängliga medier', 'Konsumentverket', 'Transportstyrelsen']) {
            expect(output).toContain(namn);
        }
        // Mallens mening namnger en ensam myndighet och ska inte användas här.
        expect(output).not.toContain(`${getEnforcementBody('SE', 'private')} har ansvaret för tillsyn över`);
    });

    it('should use EAA national law when sector is private for DE', async () => {
        const output = await generateStatementContent(
            mockResult, 'de', 'md',
            { ...metadata, country: 'DE', sector: 'private' }
        );
        const eaaLaw = getNationalLawByFramework('EAA', 'DE');
        expect(eaaLaw).not.toBeNull();
        // Intern #82: namnet bara när det är attesterat, annars frasen. Den
        // offentliga sektorns lag får aldrig stå i dess ställe.
        expect(output).toContain(lagplatsen(eaaLaw, 'de'));
        expect(output).not.toContain(getNationalLawByFramework('WAD', 'DE')!.fullName);
    });

    it('should use WAD national law when sector is public for DE', async () => {
        const output = await generateStatementContent(
            mockResult, 'de', 'md',
            { ...metadata, country: 'DE', sector: 'public' }
        );
        const wadLaw = getNationalLawByFramework('WAD', 'DE');
        expect(wadLaw).not.toBeNull();
        expect(output).toContain(wadLaw!.fullName);
    });

    it('should default to WAD when no sector is specified', async () => {
        const output = await generateStatementContent(
            mockResult, 'de', 'md',
            { ...metadata, country: 'DE' }
        );
        const wadBody = getEnforcementBody('DE', 'public');
        expect(output).toContain(wadBody);
        const wadLaw = getNationalLawByFramework('WAD', 'DE');
        if (wadLaw) {
            expect(output).toContain(wadLaw.fullName);
        }
    });

    it('should produce different enforcement bodies for WAD vs EAA for DE', async () => {
        const wadBody = getEnforcementBody('DE', 'public');
        const eaaBody = getEnforcementBody('DE', 'private');
        // Sanity check: they should actually differ
        expect(wadBody).not.toBe(eaaBody);
    });

    it('should produce different law names for WAD vs EAA for DE', async () => {
        const wadLaw = getNationalLawByFramework('WAD', 'DE');
        const eaaLaw = getNationalLawByFramework('EAA', 'DE');
        expect(wadLaw).not.toBeNull();
        expect(eaaLaw).not.toBeNull();
        expect(wadLaw!.fullName).not.toBe(eaaLaw!.fullName);
    });
});

describe('US ADA — sector-aware national law routing', () => {
    // US has three laws: Section 508 (federal, public), ADA Title II (state/local, public),
    // ADA Title III (private). statement-generator must resolve sector → correct ADA law.

    it('should reference ADA Title II AND Section 508 for US public sector', async () => {
        const usResult = { ...mockResult, url: 'https://example.gov' };
        const output = await generateStatementContent(
            usResult,
            'en-us',
            'md',
            { ...metadata, country: 'US', sector: 'public' }
        );
        expect(output).toContain('ADA Title II');
        expect(output).toContain('Section 508');
    });

    it('should reference ADA Title III for US private sector (not Title II)', async () => {
        const usResult = { ...mockResult, url: 'https://shop.example.com' };
        const output = await generateStatementContent(
            usResult,
            'en-us',
            'md',
            { ...metadata, country: 'US', sector: 'private' }
        );
        // Intern #82: Title III står där bara när dess namn är attesterat.
        const titleIII = getNationalLaws('US').find(l => l.id === 'us-ada-title-iii');
        if (isNameAttested(titleIII)) expect(output).toContain('ADA Title III');
        else expect(output).toContain(lagplatsen(titleIII, 'en-us'));
        // ADA Title II must not be cited as primary law in private-sector statement.
        expect(output).not.toMatch(/ADA Title II[^I]/);
    });

    it('should reference DOJ as enforcement body for US (both sectors)', async () => {
        const outputPublic = await generateStatementContent(
            { ...mockResult, url: 'https://example.gov' },
            'en-us', 'md',
            { ...metadata, country: 'US', sector: 'public' }
        );
        const outputPrivate = await generateStatementContent(
            { ...mockResult, url: 'https://shop.example.com' },
            'en-us', 'md',
            { ...metadata, country: 'US', sector: 'private' }
        );
        expect(outputPublic).toContain('Department of Justice');
        expect(outputPrivate).toContain('Department of Justice');
    });

    it('should not leave {<national_law>} unsubstituted for US/public', async () => {
        const output = await generateStatementContent(
            mockResult,
            'en-us',
            'md',
            { ...metadata, country: 'US', sector: 'public' }
        );
        expect(output).not.toMatch(/\{<national_law>\}/);
    });

    it('should not leave {<national_law>} unsubstituted for US/private', async () => {
        const output = await generateStatementContent(
            mockResult,
            'en-us',
            'md',
            { ...metadata, country: 'US', sector: 'private' }
        );
        expect(output).not.toMatch(/\{<national_law>\}/);
    });

    it('must NOT name HHS Section 504 for US private sector while it is not in force', async () => {
        // Intern #64 (M4). This test previously asserted the opposite, and by
        // doing so locked in the defect: Section 504's compliance date moved to
        // 2027-05-11 and `inForce` went false, but the engine kept naming it as
        // binding law. A statute that has not entered into force must never be
        // rendered as current law in a document the customer signs off as their
        // own. When `inForce` flips true the reference returns on its own.
        const output = await generateStatementContent(
            { ...mockResult, url: 'https://hospital.example.com' },
            'en-us',
            'md',
            { ...metadata, country: 'US', sector: 'private' }
        );
        const titleIII = getNationalLaws('US').find(l => l.id === 'us-ada-title-iii');
        expect(output).toContain(isNameAttested(titleIII) ? 'ADA Title III' : lagplatsen(titleIII, 'en-us'));
        expect(output).not.toContain('Section 504');
    });
});

/**
 * Intern #64 — lagvalet går på land + scope + inForce, aldrig på euFramework.
 */
describe('Intern #64 — nationellt lagval', () => {
    it('M4: ingen lag med inForce: false når kundtext, för något land eller sektor', () => {
        // Junos uttryckliga krav: en spärr som failar om en ikraft-lös post
        // renderas. Generell, inte bunden till Section 504 — nästa framtida lag
        // fångas av samma test utan att någon behöver komma ihåg den.
        const countries: Country[] = ['SE', 'NO', 'DK', 'FI', 'NL', 'DE', 'FR', 'ES', 'IE', 'IT', 'PT', 'PL', 'GB', 'US', 'CA', 'AU', 'EU'];
        const leaks: string[] = [];
        for (const country of countries) {
            const notInForce = getNationalLaws(country).filter(l => l.inForce === false);
            for (const sector of ['public', 'private'] as const) {
                const rendered = resolveNationalLawReference(country, sector, 'en');
                for (const law of notInForce) {
                    if (rendered.includes(law.law) || rendered.includes(law.fullName)) {
                        leaks.push(`${country}/${sector}: "${law.law}" (ikraft ${law.effectiveDate})`);
                    }
                }
            }
        }
        expect(leaks, `Lag utan ikraftträdande i kundtext:\n${leaks.join('\n')}`).toEqual([]);
    });

    it('M1: Kanada får den federala lagen, aldrig Ontarios provinslag', () => {
        for (const sector of ['public', 'private'] as const) {
            const line = resolveNationalLawReference('CA', sector, 'en');
            // Lagvalet ger den federala lagen; grinden (Intern #82) avgör om
            // dess namn skrivs ut eller frasen.
            expect(getNationalLawForSector('CA', sector)?.id, sector).toBe('ca-aca');
            expect(line, sector).toContain(lagplatsen(getNationalLawForSector('CA', sector), 'en'));
            // AODA gäller Ontario. Att rendera den för landet Kanada är sakligt
            // fel oavsett sektor, hur rätt den än är för provinsen.
            expect(line, sector).not.toContain('Ontarians');
        }
    });

    it('M1: Norge privat får sin forskrift, inte en lagtom fallback-fras', () => {
        // no-ikt har scope 'both'. Den var osynlig för privatspåret bara för att
        // dess ramverk inte heter EAA — vi hade rätt lag i datan och använde den inte.
        // Regressionen gällde valet, så valet prövas direkt. Grinden (Intern #82)
        // avgör sedan om forskriftens namn eller frasen skrivs ut.
        const vald = getNationalLawForSector('NO', 'private');
        expect(vald?.id).toBe('no-ikt');
        expect(resolveNationalLawReference('NO', 'private', 'en')).toContain(lagplatsen(vald, 'en'));
    });

    it('M5: getNationalLawByFramework respekterar scope när det anges', () => {
        // Utan scope returneras första ramverksträffen, alltså alltid Title II.
        expect(getNationalLawByFramework('ADA', 'US')?.scope).toBe('public');
        expect(getNationalLawByFramework('ADA', 'US', 'private')?.id).toBe('us-ada-title-iii');
        expect(getNationalLawByFramework('ADA', 'US', 'public')?.id).toBe('us-ada-title-ii');
    });

    it('inget land tappar sitt lagnamn av ändringen', () => {
        // Regressionsvakt: fallback-frasen är rätt svar för länder utan lagdata,
        // men den får inte börja gälla någon som tidigare fick ett lagnamn.
        for (const country of ['SE', 'GB', 'US', 'AU', 'DE', 'FR'] as Country[]) {
            for (const sector of ['public', 'private'] as const) {
                const line = resolveNationalLawReference(country, sector, 'en');
                expect(line.length, `${country}/${sector}`).toBeGreaterThan(0);
            }
        }
    });
});

/**
 * Intern #65 fynd 5 och 6 — ingen mall får hårdkoda ett lagnamn förbi lagvalet.
 *
 * Lagvalet var rätt sedan #64. Dokumentet sa ändå AODA för Kanada, eftersom
 * en-ca.json bar lagnamnen i klartext och aldrig frågade lagvalet. Fixen var
 * alltså byggd och osynlig precis där den spelade roll, och varken min
 * matriskörning eller standards egna tester kunde se det: båda mätte lagvalet,
 * inte det renderade dokumentet.
 *
 * Testet nedan mäter mallarna. Det sveper ALLA mallar mot ALLA lagnamn i datan,
 * så en ny mall eller en ny lag fångas utan att någon behöver minnas det här.
 */
describe('Intern #65 — mallarna får inte hårdkoda lagnamn', () => {
    /** Varje textfält i en mall som kan nå kundens dokument. */
    function templateFields(file: string): Array<{ field: string; text: string }> {
        const json = JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, file), 'utf8'));
        const out: Array<{ field: string; text: string }> = [];
        if (typeof json.intro === 'string') out.push({ field: 'intro', text: json.intro });
        for (const section of json.sections ?? []) {
            if (typeof section.content === 'string') out.push({ field: `sections.${section.id}`, text: section.content });
        }
        return out;
    }

    /** Alla lagnamn datan känner till, långa nog att inte ge slumpträffar. */
    const lawNames = [...new Set(
        (['SE', 'NO', 'DK', 'FI', 'NL', 'DE', 'FR', 'ES', 'IE', 'IT', 'PT', 'PL', 'GB', 'US', 'CA', 'AU'] as Country[])
            .flatMap(c => getNationalLaws(c))
            .flatMap(l => [l.law, l.fullName])
    )].filter(n => typeof n === 'string' && n.length > 12);

    const templates = templateFiles;

    it('sveper alla mallar: inget lagnamn ur datan står i klartext', () => {
        const leaks: string[] = [];
        for (const file of templates) {
            for (const { field, text } of templateFields(file)) {
                for (const name of lawNames) {
                    if (text.includes(name)) leaks.push(`${file} [${field}] hårdkodar "${name}"`);
                }
            }
        }
        expect(leaks, `Mall som går förbi lagvalet:\n${leaks.join('\n')}`).toEqual([]);
    });

    it('sveper alla mallar: inga kända lagfragment som inte är exakta lagnamn', () => {
        // Kanadas mall bar "the Accessibility for Ontarians with Disabilities Act"
        // som fri text, alltså inte identiskt med något fält i datan. Exakt
        // namnmatchning ensam hade missat det.
        const FRAGMENTS = [
            'Accessibility for Ontarians',
            'Public Sector Bodies (Websites',
            'Section 508 of the Rehabilitation Act',
            'Accessible Canada Act',
            'Americans with Disabilities Act',
        ];
        const leaks: string[] = [];
        for (const file of templates) {
            for (const { field, text } of templateFields(file)) {
                for (const fragment of FRAGMENTS) {
                    if (text.includes(fragment)) leaks.push(`${file} [${field}] hårdkodar "${fragment}"`);
                }
            }
        }
        expect(leaks, `Mall med lagnamn i klartext:\n${leaks.join('\n')}`).toEqual([]);
    });

    it('Kanada namnger den federala lagen i det renderade fältet, aldrig Ontarios', () => {
        for (const sector of ['public', 'private'] as const) {
            const line = resolveNationalLawReference('CA', sector, 'en-ca');
            // Intern #82: den federala lagen, eller frasen om namnet inte är attesterat.
            expect(line, sector).toContain(lagplatsen(getNationalLawForSector('CA', sector), 'en-ca'));
            expect(line, sector).not.toContain('Ontarians');
        }
    });

    it('GB privat faller till fallback-frasen, inte till offentliga sektorns regelverk', () => {
        // Storbritannien har ingen EAA-post. Rätt svar är fallbacken i #31,
        // inte PSBAR 2018 som bara gäller offentlig sektor.
        const priv = resolveNationalLawReference('GB', 'private', 'en-gb');
        expect(priv).not.toContain('Public Sector Bodies');
        expect(priv.trim().length, 'fallbacken får aldrig vara tom').toBeGreaterThan(0);
        expect(resolveNationalLawReference('GB', 'public', 'en-gb')).toContain('Public Sector Bodies');
    });

    it('US skiljer sektorerna i alla fält, inte bara i intro', () => {
        // en-us.json hade rätt intro men hårdkodad technical-sektion, så samma
        // dokument kunde säga ADA Title III i ett stycke och Section 508 i nästa.
        // Intern #82: varje sektor visar sin egen lag eller frasen, aldrig den andras.
        const us = getNationalLaws('US');
        const titleII = us.find(l => l.id === 'us-ada-title-ii');
        const titleIII = us.find(l => l.id === 'us-ada-title-iii');
        const privat = resolveNationalLawReference('US', 'private', 'en-us');
        expect(privat).toContain(lagplatsen(titleIII, 'en-us'));
        expect(privat).not.toContain(titleII!.fullName);
        const offentlig = resolveNationalLawReference('US', 'public', 'en-us');
        expect(offentlig).toContain(lagplatsen(titleII, 'en-us'));
        expect(offentlig).not.toContain(titleIII!.fullName);
    });

    it('ingen mall renderar en tom lagrad för något land eller sektor', () => {
        // Karins kontrollpunkt 2: saknas lag ska fallbacken slå in, aldrig tomt.
        const countries: Country[] = ['SE', 'NO', 'DK', 'FI', 'NL', 'DE', 'FR', 'ES', 'IE', 'IT', 'PT', 'PL', 'GB', 'US', 'CA', 'AU', 'EU'];
        const empties: string[] = [];
        for (const country of countries) {
            for (const sector of ['public', 'private'] as const) {
                if (resolveNationalLawReference(country, sector, 'en').trim() === '') empties.push(`${country}/${sector}`);
            }
        }
        expect(empties, `Tom lagrad:\n${empties.join('\n')}`).toEqual([]);
    });
});

/**
 * Intern #63/#66 — lagraden får aldrig säga samma namn två gånger.
 *
 * Efter Junos attestering bär dk-eaa titeln i både `law` och `fullName`, och
 * ca-aca:s fullName är korttiteln plus lagrumsreferens. Renderingen
 * `${fullName} (${law})` gav då "Lov om tilgængelighedskrav for produkter og
 * tjenester (Lov om tilgængelighedskrav for produkter og tjenester)" i ett
 * danskt kunddokument.
 *
 * Felet syntes inte i någon datadiff — båda fälten var var för sig korrekta
 * mot primärkälla. Det syntes när dokumentet renderades. Det är precis vad
 * livekörningsregeln i Intern #65 finns för, och testet nedan gör det
 * mekaniskt i stället för att förlita sig på att någon läser.
 */
describe('Intern #63 — lagraden upprepar inte namnet', () => {
    const COUNTRIES: Country[] = ['SE', 'NO', 'DK', 'FI', 'NL', 'DE', 'FR', 'ES', 'IE', 'IT', 'PT', 'PL', 'GB', 'US', 'CA', 'AU'];

    it('ingen lagrad innehåller samma namn i både text och parentes', () => {
        const repeats: string[] = [];
        for (const country of COUNTRIES) {
            for (const sector of ['public', 'private'] as const) {
                const line = resolveNationalLawReference(country, sector, 'en');
                const match = line.match(/^(.*) \((.+)\)$/);
                if (!match) continue;
                const [, head, tail] = match;
                if (head.trim() === tail.trim() || head.trim().startsWith(tail.trim())) {
                    repeats.push(`${country}/${sector}: "${line}"`);
                }
            }
        }
        expect(repeats, `Lagrad som upprepar namnet:\n${repeats.join('\n')}`).toEqual([]);
    });

    it('kortnamnet står kvar i parentes när det faktiskt skiljer sig', () => {
        // Dedupliceringen får inte äta upp parentesen där den bär information.
        expect(resolveNationalLawReference('SE', 'public', 'sv')).toContain('(DOS-lagen)');
        expect(resolveNationalLawReference('FR', 'public', 'fr')).toContain('(RGAA)');
        // Intern #82: pt-wad har inget attesterat lagnamn än, och då skrivs
        // varken namn eller parentes. Kontrollen tänds med landet.
        // Intern #146: kortnamnet är nu den officiella formen "Decreto-Lei
        // n.º 83/2018", som är ett prefix av det långa, så parentesen faller.
        const ptWad = getNationalLaws('PT').find(l => l.id === 'pt-wad');
        if (isNameAttested(ptWad)) {
            expect(resolveNationalLawReference('PT', 'public', 'pt')).toContain('Decreto-Lei n.º 83/2018, de 19 de outubro');
            expect(resolveNationalLawReference('PT', 'public', 'pt')).not.toContain('(Decreto-Lei');
        }
    });
});

/**
 * Intern #82 avsnitt 6, motordelen. För varje land, sektor och mall: en
 * lagpost utan attesterat lagnamn får aldrig synas med namn, varken i
 * lagplatsen eller någon annanstans i dokumentet.
 */
describe('Intern #82 — lagnamnsgrinden i motorn', () => {
    const COUNTRIES: Country[] = ['SE', 'NO', 'DK', 'FI', 'NL', 'DE', 'FR', 'ES', 'IE', 'IT', 'PT', 'PL', 'GB', 'US', 'CA', 'AU'];
    const LANGS = templateFiles.map(f => f.replace(/\.json$/, ''));
    const EGET_SPRÅK: Record<string, string> = {
        SE: 'sv', NO: 'no', DK: 'da', FI: 'fi', DE: 'de', FR: 'fr', NL: 'nl', ES: 'es',
        IT: 'it', PT: 'pt', PL: 'pl', IE: 'en', GB: 'en-gb', US: 'en-us', CA: 'en-ca', AU: 'en-au',
    };
    /**
     * Känd krock, rapporterad till Juno 2026-09-24 i Intern #82: myndighetsraden
     * för ES och PT privat citerar lagen med lagrum, eftersom tillsynen där inte
     * har en enda myndighet. Specen säger både att myndigheten inte tystnar i
     * det här bygget och att ingen mening får namnge lagen bakvägen. Undantaget
     * gäller exakt de här citaten; varje annan förekomst av namnet fäller testet.
     */
    const MYNDIGHETSRADENS_LAGRUM: Record<string, string> = {
        'es-eaa': 'Ley 11/2023, art. 27.3',
        'pt-eaa': 'Decreto-Lei n.º 82/2022, art. 28.º',
    };
    const läckor = (out: string, utanNamn: NationalLaw[], var_: string): string[] => {
        const fynd: string[] = [];
        for (const lag of utanNamn) {
            const citat = MYNDIGHETSRADENS_LAGRUM[lag.id];
            const text = citat ? out.split(citat).join('') : out;
            if (text.includes(lag.fullName) || text.includes(lag.law)) fynd.push(`${var_} namngav ${lag.id}`);
        }
        return fynd;
    };

    it('mallarna finns för alla språk', () => {
        expect(LANGS.length).toBeGreaterThanOrEqual(16);
    });

    for (const country of COUNTRIES) {
        it(`${country}: ingen lag utan attesterat lagnamn syns, i någon sektor eller mall`, async () => {
            const utanNamn = getNationalLaws(country).filter(l => !isNameAttested(l));
            const fynd: string[] = [];
            for (const sector of ['public', 'private'] as const) {
                for (const lang of LANGS) {
                    const out = await generateStatementContent(mockResult, lang, 'md', { ...metadata, country, sector });
                    fynd.push(...läckor(out, utanNamn, `${country}/${sector}/${lang}/md`));
                }
                const html = await generateStatementContent(mockResult, EGET_SPRÅK[country], 'html', { ...metadata, country, sector });
                fynd.push(...läckor(html, utanNamn, `${country}/${sector}/${EGET_SPRÅK[country]}/html`));
            }
            expect(fynd).toEqual([]);
        }, 60_000); // 34 renderingar per land
    }

    it('lagplatsen visar namnet eller frasen för varje land och sektor', async () => {
        for (const country of COUNTRIES.filter(c => c !== 'US')) {
            for (const sector of ['public', 'private'] as const) {
                const lang = EGET_SPRÅK[country];
                const out = await generateStatementContent(mockResult, lang, 'md', { ...metadata, country, sector });
                expect(out, `${country}/${sector}`).toContain(lagplatsen(getNationalLawForSector(country, sector), lang));
            }
        }
    });
});

describe('Intern #128 (Juno B1) — "testing"-sektionens metodval följer inte complianceLevel', () => {
    // complianceLevel är sedan H1 alltid 'partial' (aldrig 'full'/'non-compliant') ur en ren
    // skanning. Valtexten delar samma {A/B/C}-syntax som används för att välja status i
    // "technical"-sektionen, och råkade därför återanvända complianceLevel som index: varje
    // utlåtande påstod "oberoende granskning" (index 1), även om detta bara är en
    // automatiserad självskanning. Se packages/engine/src/reporting/statement-generator.ts,
    // sectionId === 'testing' i choice-resolutionen.
    const resultWithIssues: ScanResult = mockResult;
    const resultWithoutIssues: ScanResult = {
        ...mockResult,
        reports: [],
        stats: { ...mockResult.stats, high: 0, total: 45 },
    };

    it.each([
        ['sv', 'en självskattning (intern testning)', ['oberoende granskning', 'uppskattat tillgängligheten utan granskning']],
        ['en', 'self-assessment (internal testing)', ['has tested', 'estimated the accessibility without testing']],
    ])('%s: utlåtandet säger självskattning, aldrig oberoende granskning eller ingen testning', async (lang, expectedPhrase, forbiddenPhrases) => {
        for (const result of [resultWithIssues, resultWithoutIssues]) {
            const output = await generateStatementContent(result, lang, 'md', metadata);
            expect(output).toContain(expectedPhrase);
            for (const forbidden of forbiddenPhrases) {
                expect(output).not.toContain(forbidden);
            }
        }
    });
});

describe('Intern #83/#94 fråga 2 (Juno B3) — svensk privat sektors tillsynstext', () => {
    // Karins ordagranna, godkända text (Intern#94 fråga 2 alternativ a, carried
    // in Intern#83): avsnittet ersätts helt, listar alla fem myndigheterna
    // inklusive marknadskontrollmyndighetens egen rad, och innehåller inga DOS-lagen-begrepp.
    // Junos rättade lydelse från 2027-01-01, godkänd av Karin (Intern #156).
    const KARINS_TEXT = 'Tillsynen över lagen (2023:254) om vissa produkters och tjänsters tillgänglighet är uppdelad mellan flera myndigheter beroende på vilken tjänst som erbjuds: Digitaliseringsmyndigheten ansvarar för elektroniska kommunikationstjänster, banktjänster och e-handelstjänster, Mediemyndigheten för tjänster som ger åtkomst till audiovisuella medietjänster, Myndigheten för tillgängliga medier för tillhandahållande av e-böcker, och Konsumentverket respektive Transportstyrelsen för olika delar av passagerartransporttjänster.';

    it('SE privat: avsnittet är exakt Karins text, ordagrant', async () => {
        const output = await generateStatementContent(mockResult, 'sv', 'md', { ...metadata, country: 'SE', sector: 'private' });
        expect(output).toContain(KARINS_TEXT);
    });

    it('SE privat: marknadskontrollmyndighetens egen rad finns med (B3)', async () => {
        const output = await generateStatementContent(mockResult, 'sv', 'md', { ...metadata, country: 'SE', sector: 'private' });
        expect(output).toContain('Digitaliseringsmyndigheten ansvarar för elektroniska kommunikationstjänster, banktjänster och e-handelstjänster');
    });

    it('SE privat: inga DOS-lagen-begrepp kvar', async () => {
        const output = await generateStatementContent(mockResult, 'sv', 'md', { ...metadata, country: 'SE', sector: 'private' });
        expect(output).not.toContain('oskäligt betungande');
        expect(output).not.toContain('tillgänglighetsredogörelse har brister');
        expect(output).not.toContain('begäran om tillgängliggörande');
        expect(output).not.toContain('samordnare; tillsynen i övrigt är delad');
    });

    it('SE offentlig: DOS-lagens text med Junos låsta anmälningsstycke (Intern #156)', async () => {
        const output = await generateStatementContent(mockResult, 'sv', 'md', { ...metadata, country: 'SE', sector: 'public' });
        expect(output).toContain('oskäligt betungande');
        expect(output).toContain('Du kan anmäla direkt till Digitaliseringsmyndigheten via myndighetens sida för anmälan om bristande tillgänglighet: https://digitaliseringsmyndigheten.se/omraden/digital-tillganglighet-och-inkludering/stod-for-att-bli-mer-digital/anmalan-om-bristande-tillganglighet-pa-offentlig-webbplats\n');
        expect(output).toContain('Digitaliseringsmyndigheten har ansvaret för tillsyn över');
        expect(output).not.toContain(KARINS_TEXT);
    });
});

describe('Intern #156 — Digg och PTS namnges inte som tillsyn från 2027-01-01', () => {
    const fall = (['sv', 'en'] as const).flatMap(lang =>
        (['public', 'private'] as const).flatMap(sector =>
            (['md', 'html'] as const).map(format => ({ lang, sector, format }))));

    it.each(fall)('SE $sector, $lang, $format', async ({ lang, sector, format }) => {
        const out = await generateStatementContent(mockResult, lang, format, { ...metadata, country: 'SE', sector });
        expect(out).toContain('Digitaliseringsmyndigheten');
        expect(out).not.toMatch(/\bDigg\b|\bPTS\b|digg\.se|Post- och telestyrelsen/);
    });
});

/**
 * Intern #83 och Karins beslut i #94 fråga 2: tillsynen över LPTT är delad
 * efter tjänstetyp, och motorn vet inte vilken tjänst kunden driver. Både
 * Markdown och HTML anger därför fördelningen, med Karins text.
 */
describe('Intern #83 — delad tillsyn i svensk privat sektor', () => {
    const se = { ...metadata, country: 'SE' as Country };

    it.each(['md', 'html'] as const)('svensk privat sektor anger fördelningen (%s)', async (format) => {
        const text = getEnforcementStatementText('SE', 'private', 'sv');
        expect(text).toMatch(/^Tillsynen över lagen \(2023:254\)/);
        const out = await generateStatementContent(mockResult, 'sv', format, { ...se, sector: 'private' });
        expect(out).toContain(text!);
        // Mallens mening pekar ut en myndighet för alla, också för ett bussbolag.
        expect(out).not.toContain('Du kan anmäla till Digitaliseringsmyndigheten');
    });

    it('offentlig sektor och andra språk behåller mallens tillsynsavsnitt', async () => {
        const text = getEnforcementStatementText('SE', 'private', 'sv')!;
        const offentlig = await generateStatementContent(mockResult, 'sv', 'md', { ...se, sector: 'public' });
        expect(offentlig).not.toContain(text);
        expect(offentlig).toContain(getEnforcementBody('SE', 'public'));
        const engelska = await generateStatementContent(mockResult, 'en', 'md', { ...se, sector: 'private' });
        expect(engelska).not.toContain(text);
    });
});
