import { useAppContext } from '@/contexts/app.context';
import { THEME } from '@/styles/styles';
import { Verse } from '@/types/types';
import { getFavoriteVerses } from '@/utils/local_storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { Share2, Trash2 } from 'lucide-react-native';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ActivityIndicator, Button } from 'react-native-paper';

type FavoriteVerse = Verse & { bookName: string };

interface BookmarkRowProps {
    item: FavoriteVerse;
    textColor: string;
    primaryColor: string;
    dangerColor: string;
    dividerColor: string;
    surfaceMutedColor: string;
    fontFamily: string | undefined;
    onNavigate: (verse: FavoriteVerse) => void;
    onShare: (verse: FavoriteVerse) => void;
    onDelete: (verse: FavoriteVerse) => void;
}

const BookmarkRow = memo(function BookmarkRow({
    item,
    textColor,
    primaryColor,
    dangerColor,
    dividerColor,
    surfaceMutedColor,
    fontFamily,
    onNavigate,
    onShare,
    onDelete,
}: BookmarkRowProps) {
    return (
        <View style={[styles.verseRow, { borderColor: dividerColor }]}>
            <TouchableOpacity style={{ flex: 1 }} onPress={() => onNavigate(item)}>
                <Text style={[styles.verseText, { color: textColor, fontFamily }]}>
                    <Text style={[styles.verseNumber, { color: primaryColor }]}>
                        {item.bookName} {item.chapter}:{item.verse}{' '}
                    </Text>
                    {item.text}
                </Text>
            </TouchableOpacity>
            <View style={styles.actions}>
                <TouchableOpacity
                    onPress={() => onShare(item)}
                    style={[styles.actionBtn, { backgroundColor: surfaceMutedColor }]}
                >
                    <Share2 size={18} color={primaryColor} />
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => onDelete(item)}
                    style={[styles.actionBtn, { backgroundColor: surfaceMutedColor }]}
                >
                    <Trash2 size={19} color={dangerColor} />
                </TouchableOpacity>
            </View>
        </View>
    );
});

export default function Bookmarks() {
    const router = useRouter();
    const { colors, resolvedFontFamily } = useAppContext();

    const [favorites, setFavorites] = useState<FavoriteVerse[]>([]);
    const [loading, setLoading] = useState(false);
    const navigation = useNavigation();
    const isMountedRef = useRef(true);

    const fetchFavorites = useCallback(async () => {
        setLoading(true);
        const favs = await getFavoriteVerses();
        if (isMountedRef.current) {
            setFavorites(favs);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        isMountedRef.current = true;
        void fetchFavorites();
        const unsubscribe = navigation.addListener('focus', () => {
            void fetchFavorites();
        });
        return () => {
            isMountedRef.current = false;
            unsubscribe();
        };
    }, [fetchFavorites, navigation]);

    const handleDelete = useCallback(async (verse: FavoriteVerse) => {
        const stored = await AsyncStorage.getItem('favoriteVerses');
        let favs: FavoriteVerse[] = stored ? JSON.parse(stored) : [];
        favs = favs.filter(
            (v) =>
                !(
                    v.bookName === verse.bookName &&
                    v.chapter === verse.chapter &&
                    v.verse === verse.verse
                )
        );
        await AsyncStorage.setItem('favoriteVerses', JSON.stringify(favs));
        if (isMountedRef.current) {
            setFavorites(favs);
        }
    }, []);

    const handleClearAll = useCallback(() => {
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
                        if (isMountedRef.current) {
                            setFavorites([]);
                        }
                    },
                },
            ]
        );
    }, []);

    const handleShare = useCallback((verse: FavoriteVerse) => {
        const msg = `${verse.bookName} ${verse.chapter}:${verse.verse} - ${verse.text}`;
        void Share.share({ message: msg });
    }, []);

    const handleNavigate = useCallback(
        (verse: FavoriteVerse) => {
            router.navigate({
                pathname: '/(tabs)/bible/verses',
                params: {
                    bookName: verse.bookName,
                    bookId: parseInt(String(verse.book_id), 10),
                    chapter: parseInt(String(verse.chapter), 10),
                    highlightedVerse: parseInt(String(verse.verse), 10),
                    scrollRequestId: String(Date.now()),
                },
            });
        },
        [router]
    );

    const renderItem = useCallback(
        ({ item }: { item: FavoriteVerse }) => (
            <BookmarkRow
                item={item}
                textColor={colors.TEXT}
                primaryColor={colors.PRIMARY}
                dangerColor={colors.DANGER}
                dividerColor={colors.DIVIDER}
                surfaceMutedColor={colors.SURFACE_MUTED}
                fontFamily={resolvedFontFamily}
                onNavigate={handleNavigate}
                onShare={handleShare}
                onDelete={handleDelete}
            />
        ),
        [
            colors.DANGER,
            colors.DIVIDER,
            colors.PRIMARY,
            colors.SURFACE_MUTED,
            colors.TEXT,
            handleDelete,
            handleNavigate,
            handleShare,
            resolvedFontFamily,
        ]
    );

    const keyExtractor = useCallback(
        (item: FavoriteVerse, idx: number) =>
            `${item.bookName}-${item.chapter}-${item.verse}-${idx}`,
        []
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.BACKGROUND }]}>
            {favorites.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.TEXT_MUTED }]}>
                    Nenhum verso favorito salvo.
                </Text>
            ) : loading ? (
                <ActivityIndicator size="large" color={colors.PRIMARY} style={{ marginTop: 20 }} />
            ) : (
                <FlatList
                    data={favorites}
                    keyExtractor={keyExtractor}
                    renderItem={renderItem}
                    initialNumToRender={12}
                    maxToRenderPerBatch={12}
                    windowSize={7}
                    removeClippedSubviews
                />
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
