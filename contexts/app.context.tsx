import {
    clampFontSize,
    DEFAULT_FONT_FAMILY,
    DEFAULT_FONT_SIZE,
    DEFAULT_HAS_BREAK_LINE,
    DEFAULT_THEME_MODE,
    DEFAULT_TRANSLATION,
    FontFamilyId,
    getTranslationInfo,
    normalizeBreakLine,
    normalizeFontFamily,
    normalizeThemeMode,
    normalizeTranslation,
    parseFontSize,
    resolveFontFamily,
    STORAGE_KEYS,
    ThemeMode,
    TranslationId,
    TranslationInfo,
} from '@/constants/preferences';
import { usePersistedState } from '@/hooks/usePersistedState';
import { setActiveTranslation } from '@/services/db';
import { AppColors, getThemeColors } from '@/styles/styles';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo } from 'react';
import { Platform } from 'react-native';

interface AppContextProps {
    fontSize: number;
    setFontSize: (size: number) => void;
    fontFamily: FontFamilyId;
    resolvedFontFamily: string | undefined;
    setFontFamily: (family: FontFamilyId) => void;
    hasBreakLine: '0' | '1';
    setHasBreakLine: (value: '0' | '1') => void;
    toggleHasBreakLine: () => void;
    themeMode: ThemeMode;
    isDark: boolean;
    colors: AppColors;
    setThemeMode: (mode: ThemeMode) => void;
    toggleThemeMode: () => void;
    translation: TranslationId;
    translationInfo: TranslationInfo;
    setTranslation: (translation: TranslationId) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
    const [persistedFontSize, setPersistedFontSize] = usePersistedState(
        STORAGE_KEYS.fontSize,
        String(DEFAULT_FONT_SIZE)
    );
    const [persistedBreakLine, setPersistedBreakLine] = usePersistedState(
        STORAGE_KEYS.hasBreakLine,
        DEFAULT_HAS_BREAK_LINE
    );
    const [persistedFontFamily, setPersistedFontFamily] = usePersistedState(
        STORAGE_KEYS.fontFamily,
        DEFAULT_FONT_FAMILY
    );
    const [persistedThemeMode, setPersistedThemeMode] = usePersistedState(
        STORAGE_KEYS.themeMode,
        DEFAULT_THEME_MODE
    );
    const [persistedTranslation, setPersistedTranslation] = usePersistedState(
        STORAGE_KEYS.translation,
        DEFAULT_TRANSLATION
    );

    const fontSize = useMemo(() => parseFontSize(persistedFontSize), [persistedFontSize]);
    const hasBreakLine = useMemo(() => normalizeBreakLine(persistedBreakLine), [persistedBreakLine]);
    const fontFamily = useMemo(() => normalizeFontFamily(persistedFontFamily), [persistedFontFamily]);
    const themeMode = useMemo(() => normalizeThemeMode(persistedThemeMode), [persistedThemeMode]);
    const translation = useMemo(() => normalizeTranslation(persistedTranslation), [persistedTranslation]);

    useEffect(() => {
        setActiveTranslation(translation);
    }, [translation]);

    const handleSetFontSize = useCallback(
        (size: number) => {
            setPersistedFontSize(String(clampFontSize(size)));
        },
        [setPersistedFontSize]
    );

    const handleSetBreakLine = useCallback(
        (value: '0' | '1') => {
            setPersistedBreakLine(normalizeBreakLine(value));
        },
        [setPersistedBreakLine]
    );

    const handleToggleHasBreakLine = useCallback(() => {
        setPersistedBreakLine(hasBreakLine === '1' ? '0' : '1');
    }, [hasBreakLine, setPersistedBreakLine]);

    const handleSetFontFamily = useCallback(
        (family: FontFamilyId) => {
            setPersistedFontFamily(normalizeFontFamily(family));
        },
        [setPersistedFontFamily]
    );

    const handleSetThemeMode = useCallback(
        (mode: ThemeMode) => {
            setPersistedThemeMode(normalizeThemeMode(mode));
        },
        [setPersistedThemeMode]
    );

    const handleToggleThemeMode = useCallback(() => {
        setPersistedThemeMode(themeMode === 'dark' ? 'light' : 'dark');
    }, [themeMode, setPersistedThemeMode]);

    const handleSetTranslation = useCallback(
        (nextTranslation: TranslationId) => {
            const normalized = normalizeTranslation(nextTranslation);
            setActiveTranslation(normalized);
            setPersistedTranslation(normalized);
        },
        [setPersistedTranslation]
    );

    const resolvedFontFamily = useMemo(
        () => resolveFontFamily(fontFamily, Platform.OS),
        [fontFamily]
    );
    const isDark = themeMode === 'dark';
    const colors = useMemo(() => getThemeColors(themeMode), [themeMode]);
    const translationInfo = useMemo(() => getTranslationInfo(translation), [translation]);

    const value = useMemo<AppContextProps>(
        () => ({
            fontSize,
            setFontSize: handleSetFontSize,
            fontFamily,
            resolvedFontFamily,
            setFontFamily: handleSetFontFamily,
            hasBreakLine,
            setHasBreakLine: handleSetBreakLine,
            toggleHasBreakLine: handleToggleHasBreakLine,
            themeMode,
            isDark,
            colors,
            setThemeMode: handleSetThemeMode,
            toggleThemeMode: handleToggleThemeMode,
            translation,
            translationInfo,
            setTranslation: handleSetTranslation,
        }),
        [
            fontSize,
            handleSetFontSize,
            fontFamily,
            resolvedFontFamily,
            handleSetFontFamily,
            hasBreakLine,
            handleSetBreakLine,
            handleToggleHasBreakLine,
            themeMode,
            isDark,
            colors,
            handleSetThemeMode,
            handleToggleThemeMode,
            translation,
            translationInfo,
            handleSetTranslation,
        ]
    );

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};
