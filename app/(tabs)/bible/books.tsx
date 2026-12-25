import { useAppContext } from '@/contexts/app.context';
import { getBooks } from '@/services/db';
import { Book } from '@/types/types';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollText, TableOfContents } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function BooksScreen() {
    const params = useLocalSearchParams();
    const sectionListRef = useRef<SectionList>(null);
    const { colors, translation } = useAppContext();

    const [sections, setSections] = useState<{ title: string; data: Book[] }[]>([]);
    const router = useRouter();

    const ITEM_HEIGHT = 54.7;

    useEffect(() => {
        let isMounted = true;
        (async () => {
            const { oldTestament, newTestament } = await getBooks(translation);
            if (isMounted) {
                setSections([
                    { title: 'Antigo Testamento', data: oldTestament },
                    { title: 'Novo Testamento', data: newTestament },
                ]);
            }
        })();
        return () => {
            isMounted = false;
        };
    }, [translation]);

    useEffect(() => {
        if (params.title === 'Novo Testamento' && sections.length > 1) {
            sectionListRef.current?.scrollToLocation({
                sectionIndex: 1,
                itemIndex: 0,
                animated: true,
            });
        } else if (params.title === 'Antigo Testamento' && sections.length > 1) {
            sectionListRef.current?.scrollToLocation({
                sectionIndex: 0,
                itemIndex: 0,
                animated: true,
            });
        }
    }, [sections, params.title]);

    const handlePressBook = (book: Book) => {
        router.navigate({
            pathname: '/(tabs)/bible/chapters',
            params: {
                bookId: book.id,
                bookName: book.name,
            },
        });
    };

    const getChaptersCount = (book: Book): number => {
        return book.chaptersCount ?? book.chapters?.length ?? 0;
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.BACKGROUND }]}>
            <SectionList
                ref={sectionListRef}
                sections={sections}
                keyExtractor={(item) => item.id.toString()}
                getItemLayout={(_, index) => ({
                    length: ITEM_HEIGHT,
                    offset: ITEM_HEIGHT * index,
                    index,
                })}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        onPress={() => handlePressBook(item)}
                        style={[
                            styles.item,
                            {
                                borderBottomColor: colors.DIVIDER,
                                backgroundColor: colors.BACKGROUND,
                            },
                        ]}
                    >
                        <Text style={[styles.itemText, { color: colors.TEXT }]}>{item.name}</Text>
                        <View style={styles.chapterMeta}>
                            <Text style={{ color: colors.TEXT_MUTED }}>{getChaptersCount(item)}</Text>
                            <TableOfContents size={16} color={colors.TEXT_MUTED} />
                        </View>
                    </TouchableOpacity>
                )}
                renderSectionHeader={({ section: { title } }) => (
                    <View
                        style={[
                            styles.sectionHeader,
                            {
                                backgroundColor: colors.SURFACE_MUTED,
                                paddingTop: title === 'Novo Testamento' ? 28 : 10,
                            },
                        ]}
                    >
                        <ScrollText size={22} color={colors.PRIMARY} />
                        <Text style={[styles.header, { color: colors.TEXT }]}>{title}</Text>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 12,
    },
    sectionHeader: {
        paddingHorizontal: 16,
        paddingBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    header: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    item: {
        padding: 15,
        borderBottomWidth: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingRight: 20,
    },
    itemText: {
        fontSize: 18,
    },
    chapterMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
});
