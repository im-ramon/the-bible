import { useAppContext } from '@/contexts/app.context';
import { getVerses } from '@/services/db';
import { Verse } from '@/types/types';
import { navigateToBibleReference } from '@/utils/bibleNavigation';
import { useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { BookOpen } from 'lucide-react-native';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface VerseTileItem {
    id: string;
    verse: number;
}

interface VerseTileProps {
    verse: number;
    borderColor: string;
    surfaceColor: string;
    textColor: string;
    onPress: (verse: number) => void;
}

const VerseTile = memo(function VerseTile({
    verse,
    borderColor,
    surfaceColor,
    textColor,
    onPress,
}: VerseTileProps) {
    if (verse < 0) {
        return <View style={[styles.item, { borderWidth: 0 }]} />;
    }
    return (
        <TouchableOpacity
            onPress={() => onPress(verse)}
            style={[
                styles.item,
                {
                    borderColor,
                    backgroundColor: surfaceColor,
                },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Versículo ${verse}`}
        >
            <Text style={[styles.itemText, { color: textColor }]}>{verse}</Text>
        </TouchableOpacity>
    );
});

export default function SelectVerseScreen() {
    const route = useRoute();
    const router = useRouter();
    const { colors, translation } = useAppContext();
    const { bookId, chapter, bookName } = route.params as {
        bookId: number;
        chapter: number;
        bookName: string;
    };

    const currentBookId = Number(bookId);
    const currentChapter = Number(chapter);

    const [verses, setVerses] = useState<Verse[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        (async () => {
            try {
                const fetched = await getVerses(currentBookId, currentChapter, translation);
                if (isMounted) {
                    setVerses(fetched);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        })();
        return () => {
            isMounted = false;
        };
    }, [currentBookId, currentChapter, translation]);

    const gridItems = useMemo<VerseTileItem[]>(() => {
        const items: VerseTileItem[] = verses.map((v) => ({
            id: `v-${v.verse}`,
            verse: v.verse,
        }));
        const remainder = items.length % 5;
        if (remainder > 0) {
            const padCount = 5 - remainder;
            for (let i = 0; i < padCount; i++) {
                items.push({ id: `pad-${i}`, verse: -(i + 1) });
            }
        }
        return items;
    }, [verses]);

    const handleSelectVerse = useCallback(
        (verseNumber: number) => {
            navigateToBibleReference(router, {
                bookId: currentBookId,
                chapter: currentChapter,
                bookName,
                verse: verseNumber,
            });
        },
        [bookName, currentBookId, currentChapter, router]
    );

    const handleReadWholeChapter = useCallback(() => {
        navigateToBibleReference(router, {
            bookId: currentBookId,
            chapter: currentChapter,
            bookName,
        });
    }, [bookName, currentBookId, currentChapter, router]);

    const renderItem = useCallback(
        ({ item }: { item: VerseTileItem }) => (
            <VerseTile
                verse={item.verse}
                borderColor={colors.BORDER}
                surfaceColor={colors.SURFACE}
                textColor={colors.TEXT}
                onPress={handleSelectVerse}
            />
        ),
        [colors.BORDER, colors.SURFACE, colors.TEXT, handleSelectVerse]
    );

    const keyExtractor = useCallback((item: VerseTileItem) => item.id, []);

    return (
        <View style={[styles.container, { backgroundColor: colors.BACKGROUND }]}>
            <TouchableOpacity
                onPress={handleReadWholeChapter}
                style={[
                    styles.readAllButton,
                    {
                        backgroundColor: colors.PRIMARY_SOFT,
                        borderColor: colors.PRIMARY,
                    },
                ]}
                accessibilityRole="button"
            >
                <BookOpen size={18} color={colors.PRIMARY} />
                <Text style={[styles.readAllText, { color: colors.PRIMARY }]}>
                    Ler {bookName} {currentChapter} do início
                </Text>
            </TouchableOpacity>

            <Text style={[styles.subtitle, { color: colors.TEXT_MUTED }]}>
                Selecione um versículo ({verses.length})
            </Text>

            {loading ? (
                <ActivityIndicator size="large" color={colors.PRIMARY} style={styles.loader} />
            ) : (
                <FlatList
                    data={gridItems}
                    keyExtractor={keyExtractor}
                    numColumns={5}
                    renderItem={renderItem}
                    initialNumToRender={35}
                    maxToRenderPerBatch={30}
                    windowSize={7}
                    removeClippedSubviews
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
    },
    readAllButton: {
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
        flexDirection: 'row',
        gap: 8,
        justifyContent: 'center',
        marginBottom: 12,
        marginHorizontal: 5,
        paddingVertical: 12,
    },
    readAllText: {
        fontSize: 15,
        fontWeight: '700',
    },
    subtitle: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 6,
        marginHorizontal: 6,
    },
    loader: {
        marginTop: 32,
    },
    item: {
        flex: 1,
        aspectRatio: 1,
        margin: 5,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 6,
    },
    itemText: {
        fontSize: 18,
        fontWeight: '500',
    },
});
