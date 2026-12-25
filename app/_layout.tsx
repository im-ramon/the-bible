import { AppProvider, useAppContext } from '@/contexts/app.context';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as NavigationBar from 'expo-navigation-bar';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from 'react-native-paper';
import 'react-native-reanimated';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

export const unstable_settings = {
    anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

function RootNavigator() {
    const { isDark, colors } = useAppContext();

    useEffect(() => {
        SplashScreen.hideAsync();
    }, []);

    useEffect(() => {
        if (Platform.OS === 'android') {
            NavigationBar.setStyle(isDark ? 'light' : 'dark');
        }
    }, [isDark]);

    const navigationTheme = useMemo(() => {
        const base = isDark ? DarkTheme : DefaultTheme;
        return {
            ...base,
            colors: {
                ...base.colors,
                primary: colors.PRIMARY,
                background: colors.BACKGROUND,
                card: colors.SURFACE,
                text: colors.TEXT,
                border: colors.BORDER,
            },
        };
    }, [isDark, colors]);

    const paperTheme = useMemo(() => {
        const base = isDark ? MD3DarkTheme : MD3LightTheme;
        return {
            ...base,
            colors: {
                ...base.colors,
                primary: colors.PRIMARY,
                secondary: colors.SECONDARY,
                background: colors.BACKGROUND,
                surface: colors.SURFACE,
                onSurface: colors.TEXT,
                onBackground: colors.TEXT,
                outline: colors.BORDER,
            },
            roundness: 2,
            fonts: {
                ...base.fonts,
                default: {
                    ...base.fonts.default,
                    fontSize: 14,
                },
            },
        };
    }, [isDark, colors]);

    return (
        <ThemeProvider value={navigationTheme}>
            <PaperProvider theme={paperTheme}>
                <SafeAreaProvider>
                    <SafeAreaView style={{ flex: 1, backgroundColor: colors.BACKGROUND }}>
                        <Stack screenOptions={{ contentStyle: { backgroundColor: colors.BACKGROUND } }}>
                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                        </Stack>
                    </SafeAreaView>
                </SafeAreaProvider>
            </PaperProvider>
            <Toast topOffset={60} />
            <StatusBar style={isDark ? 'light' : 'dark'} />
        </ThemeProvider>
    );
}

export default function RootLayout() {
    return (
        <AppProvider>
            <RootNavigator />
        </AppProvider>
    );
}
