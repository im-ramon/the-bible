import { ThemeMode } from '@/constants/preferences';

export interface AppColors {
    PRIMARY: string;
    SECONDARY: string;
    PRIMARY_SOFT: string;
    BACKGROUND: string;
    SURFACE: string;
    SURFACE_MUTED: string;
    TEXT: string;
    TEXT_SECONDARY: string;
    TEXT_MUTED: string;
    BORDER: string;
    DIVIDER: string;
    BLACK: string;
    WHITE: string;
    GRAY: string;
    DANGER: string;
    WARNING: string;
    SUCCESS: string;
    INFO: string;
    LIGHT: string;
    DARK: string;
    HIGHLIGHT_BG: string;
    HIGHLIGHT_TEXT: string;
    OVERLAY: string;
    HOME_OVERLAY: string;
    TAB_BAR_BG: string;
}

export const LIGHT_COLORS: AppColors = {
    PRIMARY: '#5073a2',
    SECONDARY: '#263d5c',
    PRIMARY_SOFT: '#5073a222',
    BACKGROUND: '#ffffff',
    SURFACE: '#ffffff',
    SURFACE_MUTED: '#f4f4f5',
    TEXT: '#141414',
    TEXT_SECONDARY: '#4b5563',
    TEXT_MUTED: '#71717a',
    BORDER: '#d4d4d8',
    DIVIDER: '#e5e7eb',
    BLACK: '#141414',
    WHITE: '#FFFFFF',
    GRAY: '#CCCCCC',
    DANGER: '#dc3545',
    WARNING: '#ffc107',
    SUCCESS: '#28a745',
    INFO: '#17a2b8',
    LIGHT: '#f8f9fa',
    DARK: '#343a40',
    HIGHLIGHT_BG: '#fef08a',
    HIGHLIGHT_TEXT: '#141414',
    OVERLAY: 'rgba(0,0,0,0.5)',
    HOME_OVERLAY: 'rgba(255,255,255,0.2)',
    TAB_BAR_BG: '#ffffff',
};

export const DARK_COLORS: AppColors = {
    PRIMARY: '#7aa2d4',
    SECONDARY: '#3a567d',
    PRIMARY_SOFT: '#7aa2d430',
    BACKGROUND: '#121212',
    SURFACE: '#1e1e1e',
    SURFACE_MUTED: '#27272a',
    TEXT: '#f4f4f5',
    TEXT_SECONDARY: '#d4d4d8',
    TEXT_MUTED: '#a1a1aa',
    BORDER: '#3f3f46',
    DIVIDER: '#27272a',
    BLACK: '#141414',
    WHITE: '#FFFFFF',
    GRAY: '#52525b',
    DANGER: '#ef5350',
    WARNING: '#ffca28',
    SUCCESS: '#43a047',
    INFO: '#29b6f6',
    LIGHT: '#27272a',
    DARK: '#f4f4f5',
    HIGHLIGHT_BG: '#854d0e',
    HIGHLIGHT_TEXT: '#fef9c3',
    OVERLAY: 'rgba(0,0,0,0.72)',
    HOME_OVERLAY: 'rgba(18,18,18,0.88)',
    TAB_BAR_BG: '#18181b',
};

export function getThemeColors(mode: ThemeMode): AppColors {
    return mode === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}

export const THEME = {
    COLORS: LIGHT_COLORS,
    SIZE: {
        BORDER_RADIUS: 8,
        BORDER_WIDTH: 0.8,
    },
};
