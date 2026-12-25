import { useAppContext } from '@/contexts/app.context';
import { THEME } from '@/styles/styles';
import { Verse } from '@/types/types';
import { getFavoriteVerses } from '@/utils/local_storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { Share2, Trash2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Button } from 'react-native-paper';

export default function Bookmarks() {
    const router = useRouter();
    const { colors, resolvedFontFamily } = useAppContext();

    const [favorites, setFavorites] = useState<(Verse & { bookName: string })[]>([]);
    const [loading, setLoading] = useState(false);
    const navigation = useNavigation();

    async function fetchFavorites() {
        setLoading(true);
        const favs = await getFavoriteVerses();
        setFavorites(favs);
        setLoading(false);
    }

    useEffect(() => {
        fetchFavorites();
        const unsubscribe = navigation.addListener('focus', fetchFavorites);
        return unsubscribe;
    }, [navigation]);

    async function handleDelete(verse: Verse & { bookName: string }) {
        const stored = await AsyncStorage.getItem('favoriteVerses');
        let favs: (Verse & { bookName: string })[] = stored ? JSON.parse(stored) : [];
        favs = favs.filter(
            (v) => !(v.bookName === verse.bookName && v.chapter === verse.chapter && v.verse === verse.verse)
        );
        await AsyncStorage.setItem('favoriteVerses', JSON.stringify(favs));
        setFavorites(favs);
    }

    async function handleClearAll() {
        Alert.alert(
            'Limpar todos?',
            'Tem certeza que deseja remover todos os versos favoritos?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Confirmar',
                    style: 'destructive',
                    onPress: async () => {
                        await AsyncStorage.removeItem('favoriteVerses');
                        setFavorites([]);
                    },
                },
            ]
        );
    }

    function handleShare(verse: Verse & { bookName: string }) {
        const msg = `${verse.bookName} ${verse.chapter}:${verse.verse} - ${verse.text}`;
        Share.share({ message: msg });
    }

    function handleNavigate(verse: Verse & { bookName: string }) {
        router.navigate({
            pathname: '/(tabs)/bible/verses',
            params: {
                bookName: verse.bookName,
                bookId: parseInt(String(verse.book_id), 10),
                chapter: parseInt(String(verse.chapter), 10),
                highlightedVerse: parseInt(String(verse.verse), 10),
            },
        });
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.BACKGROUND }]}>
            {favorites.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.TEXT_MUTED }]}>
                    Nenhum verso favorito salvo.
                </Text>
            ) : loading ? (
                <ActivityIndicator size="large" color={colors.PRIMARY} style={{ marginTop: 20 }} />
            ) : (
                <ScrollView>
                    {favorites.map((v, idx) => (
                        <View
                            key={`${v.bookName}-${v.chapter}-${v.verse}-${idx}`}
                            style={[styles.verseRow, { borderColor: colors.DIVIDER }]}
                        >
                            <TouchableOpacity style={{ flex: 1 }} onPress={() => handleNavigate(v)}>
                                <Text
                                    style={[
                                        styles.verseText,
                                        {
                                            color: colors.TEXT,
                                            fontFamily: resolvedFontFamily,
                                        },
                                    ]}
                                >
                                    <Text style={[styles.verseNumber, { color: colors.PRIMARY }]}>
                                        {v.bookName} {v.chapter}:{v.verse}{' '}
                                    </Text>
                                    {v.text}
                                </Text>
                            </TouchableOpacity>
                            <View style={styles.actions}>
                                <TouchableOpacity
                                    onPress={() => handleShare(v)}
                                    style={[styles.actionBtn, { backgroundColor: colors.SURFACE_MUTED }]}
                                >
                                    <Share2 size={18} color={colors.PRIMARY} />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => handleDelete(v)}
                                    style={[styles.actionBtn, { backgroundColor: colors.SURFACE_MUTED }]}
                                >
                                    <Trash2 size={19} color={colors.DANGER} />
                                </TouchableOpacity>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            )}
            {favorites.length > 0 && !loading && (
                <Button
                    mode="contained-tonal"
                    style={[styles.clearAllBtn, { backgroundColor: colors.DANGER + '22' }]}
                    textColor={colors.DANGER}
                    onPress={handleClearAll}
                    icon={() => <Trash2 size={18} color={colors.DANGER} />}
                >
                    Limpar todos os versos salvos
                </Button>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
    },
    clearAllBtn: {
        alignSelf: 'center',
        borderRadius: 8,
        marginBottom: 10,
        marginTop: 8,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
    },
    verseRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    verseText: {
        fontSize: 16,
        lineHeight: 23,
        flexShrink: 1,
        marginRight: 8,
    },
    verseNumber: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionBtn: {
        marginLeft: 8,
        padding: 8,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
    },
});
