import { useAppContext } from '@/contexts/app.context';
import { search, SEARCH_PAGE_SIZE } from '@/services/db';
import { THEME } from '@/styles/styles';
import { SearchResult } from '@/types/types';
import { useRouter } from 'expo-router';
import { Search, XCircle } from 'lucide-react-native';
import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const SEARCH_DEBOUNCE_MS = 300;

interface SearchResultRowProps {
    item: SearchResult;
    textColor: string;
    primaryColor: string;
    dividerColor: string;
    fontFamily: string | undefined;
    onPress: (item: SearchResult) => void;
}

const SearchResultRow = memo(function SearchResultRow({
    item,
    textColor,
    primaryColor,
    dividerColor,
    fontFamily,
    onPress,
}: SearchResultRowProps) {
    return (
        <TouchableOpacity
            style={[styles.item, { borderBottomColor: dividerColor }]}
            onPress={() => onPress(item)}
        >
            <Text style={[styles.itemText, { color: textColor, fontFamily }]}>
                <Text style={[styles.itemTitle, { color: primaryColor }]}>
                    {`${item.book_name} ${item.chapter}:${item.verse}`}
                </Text>{' '}
                – {item.text}
            </Text>
        </TouchableOpacity>
    );
});

export default function SearchScreen() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(false);

    const searchIdRef = useRef(0);
    const isMountedRef = useRef(true);
    const router = useRouter();
    const { colors, translation, resolvedFontFamily } = useAppContext();

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const executeSearch = useCallback(
        async (rawQuery: string, offset = 0) => {
            const trimmed = rawQuery.trim();
            if (!trimmed) {
                searchIdRef.current += 1;
                if (isMountedRef.current) {
                    setResults([]);
                    setHasSearched(false);
                    setHasMore(false);
                    setLoading(false);
                    setLoadingMore(false);
                }
                return;
            }

            const requestId = offset === 0 ? ++searchIdRef.current : searchIdRef.current;
            if (isMountedRef.current) {
                if (offset === 0) {
                    setLoading(true);
                } else {
                    setLoadingMore(true);
                }
            }

            try {
                const page = await search(trimmed, translation, SEARCH_PAGE_SIZE, offset);
                // Discard stale responses from superseded queries.
                if (!isMountedRef.current || requestId !== searchIdRef.current) {
                    return;
                }
                setResults((prev) => (offset === 0 ? page : [...prev, ...page]));
                setHasSearched(true);
                setHasMore(page.length === SEARCH_PAGE_SIZE);
            } finally {
                if (isMountedRef.current && requestId === searchIdRef.current) {
                    setLoading(false);
                    setLoadingMore(false);
                }
            }
        },
        [translation]
    );

    // Debounce live typing without blocking the UI thread.
    useEffect(() => {
        const trimmed = query.trim();
        if (!trimmed) {
            searchIdRef.current += 1;
            setResults([]);
            setHasSearched(false);
            setHasMore(false);
            setLoading(false);
            return;
        }

        const timer = setTimeout(() => {
            void executeSearch(trimmed, 0);
        }, SEARCH_DEBOUNCE_MS);

        return () => clearTimeout(timer);
    }, [query, translation, executeSearch]);

    const handleSubmit = useCallback(() => {
        void executeSearch(query, 0);
    }, [executeSearch, query]);

    const handleClear = useCallback(() => {
        searchIdRef.current += 1;
        setQuery('');
        setResults([]);
        setHasSearched(false);
        setHasMore(false);
        setLoading(false);
        setLoadingMore(false);
    }, []);

    const handleLoadMore = useCallback(() => {
        if (loading || loadingMore || !hasMore || !query.trim()) {
            return;
        }
        void executeSearch(query, results.length);
    }, [executeSearch, hasMore, loading, loadingMore, query, results.length]);

    const navigateToVerse = useCallback(
        (item: SearchResult) => {
            router.navigate({
                pathname: '/(tabs)/bible/verses',
                params: {
                    bookId: item.book_id,
                    chapter: item.chapter,
                    bookName: item.book_name,
                    highlightedVerse: item.verse,
                    scrollRequestId: String(Date.now()),
                },
            });
        },
        [router]
    );

    const renderItem = useCallback(
        ({ item }: { item: SearchResult }) => (
            <SearchResultRow
                item={item}
                textColor={colors.TEXT}
                primaryColor={colors.PRIMARY}
                dividerColor={colors.DIVIDER}
                fontFamily={resolvedFontFamily}
                onPress={navigateToVerse}
            />
        ),
        [colors.DIVIDER, colors.PRIMARY, colors.TEXT, navigateToVerse, resolvedFontFamily]
    );

    const keyExtractor = useCallback(
        (item: SearchResult, index: number) =>
            `${item.book_id}-${item.chapter}-${item.verse}-${index}`,
        []
    );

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
                    onSubmitEditing={handleSubmit}
                    returnKeyType="search"
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={handleClear} accessibilityLabel="Limpar busca">
                        <XCircle size={22} color={colors.DANGER} style={{ marginRight: 4 }} />
                    </TouchableOpacity>
                )}
                <TouchableOpacity
                    style={[styles.searchButton, { backgroundColor: colors.PRIMARY }]}
                    onPress={handleSubmit}
                    accessibilityLabel="Buscar"
                >
                    <Search size={22} color="#FFFFFF" />
                </TouchableOpacity>
            </View>

            {loading && results.length === 0 ? (
                <ActivityIndicator size="small" color={colors.PRIMARY} style={styles.loader} />
            ) : hasSearched && results.length === 0 && query.trim() !== '' ? (
                <Text style={[styles.noResultsText, { color: colors.TEXT_MUTED }]}>
                    Nenhum resultado encontrado.
                </Text>
            ) : null}

            <FlatList
                data={results}
                keyExtractor={keyExtractor}
                renderItem={renderItem}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.4}
                initialNumToRender={15}
                maxToRenderPerBatch={15}
                windowSize={7}
                removeClippedSubviews
                ListFooterComponent={
                    loadingMore ? (
                        <ActivityIndicator
                            size="small"
                            color={colors.PRIMARY}
                            style={styles.footerLoader}
                        />
                    ) : null
                }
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
    loader: {
        marginTop: 24,
    },
    footerLoader: {
        paddingVertical: 16,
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
