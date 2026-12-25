import { useAppContext } from '@/contexts/app.context';
import { search } from '@/services/db';
import { THEME } from '@/styles/styles';
import { SearchResult } from '@/types/types';
import { useRouter } from 'expo-router';
import { Search, XCircle } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function SearchScreen() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const router = useRouter();
    const { colors, translation, resolvedFontFamily } = useAppContext();

    const handleSearch = async () => {
        if (query.trim() === '') {
            setResults([]);
            setHasSearched(false);
            return;
        }
        const searchResults = await search(query, translation);
        setResults(searchResults);
        setHasSearched(true);
    };

    useEffect(() => {
        if (!hasSearched || query.trim() === '') {
            return;
        }
        let isMounted = true;
        (async () => {
            const searchResults = await search(query, translation);
            if (isMounted) {
                setResults(searchResults);
            }
        })();
        return () => {
            isMounted = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [translation]);

    const navigateToVerse = (item: SearchResult) => {
        router.navigate({
            pathname: '/(tabs)/bible/verses',
            params: {
                bookId: item.book_id,
                chapter: item.chapter,
                bookName: item.book_name,
                highlightedVerse: item.verse,
            },
        });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.BACKGROUND }]}>
            <View
                style={[
                    styles.search,
                    {
                        backgroundColor: colors.SURFACE,
                        borderColor: colors.BORDER,
                    },
                ]}
            >
                <TextInput
                    style={[styles.input, { color: colors.TEXT }]}
                    placeholder="Buscar na Bíblia..."
                    placeholderTextColor={colors.TEXT_MUTED}
                    value={query}
                    onChangeText={setQuery}
                    onSubmitEditing={handleSearch}
                />
                {query.length > 0 && (
                    <TouchableOpacity
                        onPress={() => {
                            setQuery('');
                            setResults([]);
                            setHasSearched(false);
                        }}
                    >
                        <XCircle size={22} color={colors.DANGER} style={{ marginRight: 4 }} />
                    </TouchableOpacity>
                )}
                <TouchableOpacity
                    style={[styles.searchButton, { backgroundColor: colors.PRIMARY }]}
                    onPress={handleSearch}
                >
                    <Search size={22} color="#FFFFFF" />
                </TouchableOpacity>
            </View>

            {hasSearched && results.length === 0 && query.trim() !== '' && (
                <Text style={[styles.noResultsText, { color: colors.TEXT_MUTED }]}>
                    Nenhum resultado encontrado.
                </Text>
            )}

            <FlatList
                data={results}
                keyExtractor={(item, index) => `${item.book_name}-${item.chapter}-${item.verse}-${index}`}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={[styles.item, { borderBottomColor: colors.DIVIDER }]}
                        onPress={() => navigateToVerse(item)}
                    >
                        <Text
                            style={[
                                styles.itemText,
                                {
                                    color: colors.TEXT,
                                    fontFamily: resolvedFontFamily,
                                },
                            ]}
                        >
                            <Text style={[styles.itemTitle, { color: colors.PRIMARY }]}>
                                {`${item.book_name} ${item.chapter}:${item.verse}`}
                            </Text>{' '}
                            – {item.text}
                        </Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
    },
    search: {
        alignItems: 'center',
        borderRadius: 8,
        borderStyle: 'solid',
        borderWidth: THEME.SIZE.BORDER_WIDTH,
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
        marginTop: 4,
        paddingHorizontal: 14,
        paddingVertical: 6,
        width: '100%',
    },
    searchButton: {
        padding: 7,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
    },
    noResultsText: {
        marginBottom: 'auto',
        marginTop: 24,
        textAlign: 'center',
    },
    item: {
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    itemText: {
        fontSize: 16,
        lineHeight: 23,
    },
    itemTitle: {
        fontWeight: 'bold',
    },
});
