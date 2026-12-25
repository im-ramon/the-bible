import { useAppContext } from '@/contexts/app.context';
import { getChapters } from '@/services/db';
import { Chapter } from '@/types/types';
import { useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function ChaptersScreen() {
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const route = useRoute();
    const { bookId, bookName } = route.params as { bookId: number; bookName: string };
    const router = useRouter();
    const { colors, translation } = useAppContext();

    useEffect(() => {
        let isMounted = true;
        (async () => {
            const fetchedChapters = await getChapters(bookId, translation);
            const padded = [...fetchedChapters];
            const difTo5 = 5 - (padded.length % 5);
            if (difTo5 < 5) {
                for (let i = 0; i < difTo5; i++) {
                    padded.push({ chapter: -(i + 1) });
                }
            }
            if (isMounted) {
                setChapters(padded);
            }
        })();
        return () => {
            isMounted = false;
        };
    }, [bookId, bookName, translation]);

    const handlePressChapter = (chapter: number) => {
        router.navigate({
            pathname: '/(tabs)/bible/select-verse',
            params: {
                bookId,
                chapter,
                bookName,
            },
        });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.BACKGROUND }]}>
            <FlatList
                data={chapters}
                keyExtractor={(item) => item.chapter.toString()}
                numColumns={5}
                renderItem={({ item }) =>
                    item.chapter < 0 ? (
                        <View style={[styles.item, { borderWidth: 0 }]} />
                    ) : (
                        <TouchableOpacity
                            onPress={() => handlePressChapter(item.chapter)}
                            style={[
                                styles.item,
                                {
                                    borderColor: colors.BORDER,
                                    backgroundColor: colors.SURFACE,
                                },
                            ]}
                        >
                            <Text style={[styles.itemText, { color: colors.TEXT }]}>{item.chapter}</Text>
                        </TouchableOpacity>
                    )
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 10,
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
