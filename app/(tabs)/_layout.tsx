import TabHeader from '@/components/tab_header';
import { useAppContext } from '@/contexts/app.context';
import { Tabs } from 'expo-router';
import { Bookmark, BookMarked, Home, Search, Settings } from 'lucide-react-native';
import React from 'react';

export default function TabLayout() {
    const { colors } = useAppContext();

    return (
        <Tabs
            screenOptions={{
                headerShown: true,
                tabBarStyle: {
                    height: 70,
                    paddingBottom: 8,
                    paddingTop: 8,
                    backgroundColor: colors.TAB_BAR_BG,
                    borderTopColor: colors.DIVIDER,
                },
                tabBarActiveTintColor: colors.PRIMARY,
                tabBarInactiveTintColor: colors.TEXT_MUTED,
                tabBarActiveBackgroundColor: colors.PRIMARY_SOFT,
                sceneStyle: {
                    backgroundColor: colors.BACKGROUND,
                },
                header: (props) => <TabHeader props={props} />,
            }}
        >
            <Tabs.Screen
                name="configuration"
                options={{
                    title: 'Configurações',
                    tabBarIcon: ({ color }) => <Settings color={color} />,
                }}
            />
            <Tabs.Screen
                name="bible"
                options={{
                    title: 'Bíblia',
                    tabBarIcon: ({ color }) => <BookMarked color={color} />,
                }}
            />
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Página inicial',
                    tabBarIcon: ({ color }) => <Home color={color} />,
                    headerShown: false,
                }}
            />
            <Tabs.Screen
                name="explore"
                options={{
                    title: 'Busca',
                    tabBarIcon: ({ color }) => <Search color={color} />,
                }}
            />
            <Tabs.Screen
                name="bookmarks"
                options={{
                    title: 'Favoritos',
                    tabBarIcon: ({ color }) => <Bookmark color={color} />,
                }}
            />
        </Tabs>
    );
}
