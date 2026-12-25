import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
    clampFontSize,
    DEFAULT_FONT_FAMILY,
    DEFAULT_FONT_SIZE,
    DEFAULT_THEME_MODE,
    DEFAULT_TRANSLATION,
    FONT_FAMILY_OPTIONS,
    FONT_SIZE_MAX,
    FONT_SIZE_MIN,
    getTranslationInfo,
    normalizeBreakLine,
    normalizeFontFamily,
    normalizeThemeMode,
    normalizeTranslation,
    parseFontSize,
    resolveFontFamily,
    STORAGE_KEYS,
    TRANSLATIONS,
} from '../constants/preferences.ts';

describe('Preferences helpers', () => {
    it('preserves legacy AsyncStorage keys for fontSize and hasBreakLine', () => {
        assert.equal(STORAGE_KEYS.fontSize, 'fontSize');
        assert.equal(STORAGE_KEYS.hasBreakLine, 'hasBreakLine');
        assert.equal(STORAGE_KEYS.fontFamily, 'fontFamily');
        assert.equal(STORAGE_KEYS.themeMode, 'themeMode');
        assert.equal(STORAGE_KEYS.translation, 'translation');
    });

    it('normalizes theme mode with light as default', () => {
        assert.equal(normalizeThemeMode(undefined), DEFAULT_THEME_MODE);
        assert.equal(normalizeThemeMode(null), 'light');
        assert.equal(normalizeThemeMode('invalid'), 'light');
        assert.equal(normalizeThemeMode('light'), 'light');
        assert.equal(normalizeThemeMode('dark'), 'dark');
    });

    it('normalizes font family and resolves platform font names', () => {
        assert.equal(normalizeFontFamily(undefined), DEFAULT_FONT_FAMILY);
        assert.equal(normalizeFontFamily('unknown'), 'default');
        assert.equal(normalizeFontFamily('serif'), 'serif');
        assert.equal(normalizeFontFamily('monospace'), 'monospace');
        assert.equal(FONT_FAMILY_OPTIONS.length, 3);

        assert.equal(resolveFontFamily('default', 'android'), undefined);
        assert.equal(resolveFontFamily('default', 'ios'), undefined);
        assert.equal(resolveFontFamily('serif', 'ios'), 'Georgia');
        assert.equal(resolveFontFamily('serif', 'android'), 'serif');
        assert.equal(resolveFontFamily('monospace', 'ios'), 'Courier New');
        assert.equal(resolveFontFamily('monospace', 'android'), 'monospace');
    });

    it('clamps and parses font sizes safely within allowed range', () => {
        assert.equal(clampFontSize(5), FONT_SIZE_MIN);
        assert.equal(clampFontSize(100), FONT_SIZE_MAX);
        assert.equal(clampFontSize(18.6), 19);
        assert.equal(clampFontSize(Number.NaN), DEFAULT_FONT_SIZE);

        assert.equal(parseFontSize(undefined), DEFAULT_FONT_SIZE);
        assert.equal(parseFontSize(''), DEFAULT_FONT_SIZE);
        assert.equal(parseFontSize('22'), 22);
        assert.equal(parseFontSize('2'), FONT_SIZE_MIN);
        assert.equal(parseFontSize('99'), FONT_SIZE_MAX);
        assert.equal(parseFontSize('abc'), DEFAULT_FONT_SIZE);
    });

    it('normalizes break line flag compatibly with legacy "0"/"1" values', () => {
        assert.equal(normalizeBreakLine('1'), '1');
        assert.equal(normalizeBreakLine('0'), '0');
        assert.equal(normalizeBreakLine(null), '0');
        assert.equal(normalizeBreakLine('true'), '0');
    });
});

describe('Bible translations registry', () => {
    it('registers ACF, AS21, and NTLH translations with matching SQLite files on disk', () => {
        const ids = TRANSLATIONS.map((t) => t.id);
        assert.deepEqual(ids, ['ACF', 'AS21', 'NTLH']);

        for (const translation of TRANSLATIONS) {
            const dbPath = path.join(process.cwd(), 'assets', 'sqlite', translation.dbFileName);
            assert.equal(
                fs.existsSync(dbPath),
                true,
                `Expected SQLite file to exist: ${dbPath}`
            );
        }
    });

    it('normalizes invalid translation values back to ACF default', () => {
        assert.equal(normalizeTranslation(undefined), DEFAULT_TRANSLATION);
        assert.equal(normalizeTranslation('UNKNOWN'), 'ACF');
        assert.equal(normalizeTranslation('AS21'), 'AS21');
        assert.equal(normalizeTranslation('NTLH'), 'NTLH');
        assert.equal(getTranslationInfo('AS21').name, 'Almeida Século 21');
        assert.equal(getTranslationInfo('NTLH').shortName, 'NTLH');
    });
});
