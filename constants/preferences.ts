export type ThemeMode = 'light' | 'dark';

export type FontFamilyId = 'default' | 'serif' | 'monospace';

export type TranslationId = 'ACF' | 'AS21' | 'NTLH';

export interface FontFamilyOption {
    id: FontFamilyId;
    label: string;
    description: string;
}

export interface TranslationInfo {
    id: TranslationId;
    shortName: string;
    name: string;
    description: string;
    dbFileName: string;
    copyright?: string;
}

export const STORAGE_KEYS = {
    fontSize: 'fontSize',
    hasBreakLine: 'hasBreakLine',
    fontFamily: 'fontFamily',
    themeMode: 'themeMode',
    translation: 'translation',
} as const;

export const FONT_SIZE_MIN = 10;
export const FONT_SIZE_MAX = 34;
export const DEFAULT_FONT_SIZE = 18;
export const DEFAULT_HAS_BREAK_LINE: '0' | '1' = '0';
export const DEFAULT_FONT_FAMILY: FontFamilyId = 'default';
export const DEFAULT_THEME_MODE: ThemeMode = 'light';
export const DEFAULT_TRANSLATION: TranslationId = 'ACF';

export const FONT_FAMILY_OPTIONS: FontFamilyOption[] = [
    {
        id: 'default',
        label: 'Padrão',
        description: 'Fonte sem serifa limpa e moderna',
    },
    {
        id: 'serif',
        label: 'Serifada',
        description: 'Clássica, confortável para leitura longa',
    },
    {
        id: 'monospace',
        label: 'Monoespaçada',
        description: 'Espaçamento fixo entre caracteres',
    },
];

export const TRANSLATIONS: TranslationInfo[] = [
    {
        id: 'ACF',
        shortName: 'ACF',
        name: 'Almeida Corrigida e Fiel',
        description: 'Tradução clássica e literal (1994, SBTB)',
        dbFileName: 'ACF.sqlite',
        copyright: 'Almeida Corrigida e Fiel - 1994 (SBTB)',
    },
    {
        id: 'AS21',
        shortName: 'AS21',
        name: 'Almeida Século 21',
        description: 'Linguagem atualizada mantendo fidelidade textual',
        dbFileName: 'AS21.sqlite',
    },
    {
        id: 'NTLH',
        shortName: 'NTLH',
        name: 'Nova Tradução na Linguagem de Hoje',
        description: 'Linguagem clara, natural e de fácil compreensão',
        dbFileName: 'NTLH.sqlite',
    },
];

export function isValidThemeMode(value: string): value is ThemeMode {
    return value === 'light' || value === 'dark';
}

export function normalizeThemeMode(value: string | null | undefined): ThemeMode {
    return value && isValidThemeMode(value) ? value : DEFAULT_THEME_MODE;
}

export function isValidFontFamily(value: string): value is FontFamilyId {
    return FONT_FAMILY_OPTIONS.some((option) => option.id === value);
}

export function normalizeFontFamily(value: string | null | undefined): FontFamilyId {
    return value && isValidFontFamily(value) ? value : DEFAULT_FONT_FAMILY;
}

export function isValidTranslation(value: string): value is TranslationId {
    return TRANSLATIONS.some((item) => item.id === value);
}

export function normalizeTranslation(value: string | null | undefined): TranslationId {
    return value && isValidTranslation(value) ? value : DEFAULT_TRANSLATION;
}

export function getTranslationInfo(id: TranslationId): TranslationInfo {
    return TRANSLATIONS.find((item) => item.id === id) ?? TRANSLATIONS[0];
}

export function clampFontSize(value: number): number {
    if (!Number.isFinite(value)) {
        return DEFAULT_FONT_SIZE;
    }
    return Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, Math.round(value)));
}

export function parseFontSize(value: string | null | undefined): number {
    if (!value) {
        return DEFAULT_FONT_SIZE;
    }
    const parsed = Number(value);
    return clampFontSize(parsed);
}

export function normalizeBreakLine(value: string | null | undefined): '0' | '1' {
    return value === '1' ? '1' : '0';
}

export function resolveFontFamily(
    id: FontFamilyId,
    os: 'ios' | 'android' | 'web' | string
): string | undefined {
    switch (id) {
        case 'serif':
            if (os === 'ios') return 'Georgia';
            if (os === 'android') return 'serif';
            return 'Georgia, serif';
        case 'monospace':
            if (os === 'ios') return 'Courier New';
            if (os === 'android') return 'monospace';
            return 'monospace';
        case 'default':
        default:
            return undefined;
    }
}
