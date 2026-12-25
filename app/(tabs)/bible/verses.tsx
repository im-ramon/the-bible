/* eslint-disable eqeqeq */

import DialogSaveFavorites from '@/components/dialog_save_favorites';
import { useAppContext } from '@/contexts/app.context';
import { getChapterCount, getVerses, prefetchChapter } from '@/services/db';
import { Verse } from '@/types/types';
import { saveLastReadedVerse } from '@/utils/local_storage';
import {
    buildVerseRanges,
    computeCenteredScrollOffset,
    findVerseMetricsInLines,
    hexToRgba,
    LayoutLine,
} from '@/utils/verseScroll';
import { useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { CircleArrowLeft, CircleArrowRight } from 'lucide-react-native';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    NativeScrollEvent,
    NativeSyntheticEvent,
    ScrollView,
    StyleSheet,
    Text,
    TextLayoutEventData,
    TouchableOpacity,
    View,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const CONTENT_PADDING_TOP = 16;
const HIGHLIGHT_HOLD_MS = 2000;
const HIGHLIGHT_FADE_MS = 900;

interface VersesContentProps {
    verses: Verse[];
    activeHighlightVerse: number | null;
    highlightAlpha: number;
    hasBreakLine: '0' | '1';
    fontSize: number;
    lineHeight: number;
    fontFamily: string | undefined;
    textColor: string;
    primaryColor: string;
    highlightBg: string;
    highlightText: string;
    onPressVerse: (verse: Verse) => void;
    onTextLayout: (event: NativeSyntheticEvent<TextLayoutEventData>) => void;
}

const VersesContent = memo(function VersesContent({
    verses,
    activeHighlightVerse,
    highlightAlpha,
    hasBreakLine,
    fontSize,
    lineHeight,
    fontFamily,
    textColor,
    primaryColor,
    highlightBg,
    highlightText,
    onPressVerse,
    onTextLayout,
}: VersesContentProps) {
    const verseNumberSize = Math.max(10, Math.round(fontSize * 0.68));
    const activeBgColor =
        activeHighlightVerse !== null && highlightAlpha > 0
            ? hexToRgba(highlightBg, highlightAlpha)
            : 'transparent';

    return (
        <Text
            onTextLayout={onTextLayout}
            style={[
                styles.verseText,
                {
                    color: textColor,
                    fontSize,
                    lineHeight,
                    fontFamily,
                },
            ]}
        >
            {verses.map((v) => {
                const isHighlighted =
                    activeHighlightVerse !== null &&
                    highlightAlpha > 0 &&
                    activeHighlightVerse == v.verse;
                return (
                    <Text
                        key={v.id}
                        style={{
                            backgroundColor: isHighlighted ? activeBgColor : 'transparent',
                            color: isHighlighted && highlightAlpha > 0.35 ? highlightText : textColor,
                        }}
                        onPress={() => onPressVerse(v)}
                    >
                        {hasBreakLine === '1' && '\t\t\t\t'}
                        <Text
                            style={[
                                styles.verseNumber,
                                {
                                    color:
                                        isHighlighted && highlightAlpha > 0.35
                                            ? highlightText
                                            : primaryColor,
                                    fontSize: verseNumberSize,
                                    fontFamily,
                                },
                            ]}
                        >
                            {v.verse}
                            <Text style={{ color: 'transparent' }}>-</Text>
                        </Text>
                        {v.text}{' '}
                        {hasBreakLine === '1' && '\n'}
                    </Text>
                );
            })}
        </Text>
    );
});

export default function VersesScreen() {
    const scrollRef = useRef<ScrollView>(null);
    const viewportHeightRef = useRef(0);
    const contentHeightRef = useRef(0);
    const currentScrollYRef = useRef(0);
    const latestLinesRef = useRef<{ chapterKey: string; layoutKey: string; lines: LayoutLine[] } | null>(null);
    const lastScrolledRequestRef = useRef<string | null>(null);
    const fadeRafRef = useRef<number | null>(null);
    const loadRequestIdRef = useRef(0);

    const { fontSize, resolvedFontFamily, hasBreakLine, colors, translation } = useAppContext();

    const [versesState, setVersesState] = useState<{ chapterKey: string; items: Verse[] }>({
        chapterKey: '',
        items: [],
    });
    const [numberOfChapters, setNumberOfChapters] = useState<number>(0);
    const [selectedVerse, setSelectedVerse] = useState<Verse | null>(null);
    const [activeHighlightVerse, setActiveHighlightVerse] = useState<number | null>(null);
    const [highlightAlpha, setHighlightAlpha] = useState<number>(0);

    const route = useRoute();
    const router = useRouter();
    const { bookId, chapter, highlightedVerse, bookName, scrollRequestId } = route.params as {
        bookId: number;
        chapter: number;
        highlightedVerse?: number;
        bookName: string;
        scrollRequestId?: string;
    };

    const currentBookId = Number(bookId);
    const currentChapter = Number(chapter);
    const targetVerseNumber =
        highlightedVerse !== undefined && highlightedVerse !== null && Number(highlightedVerse) > 0
            ? Number(highlightedVerse)
            : null;
    const chapterKey = `${translation}:${currentBookId}:${currentChapter}`;
    const layoutKey = `${chapterKey}:${fontSize}:${resolvedFontFamily ?? 'default'}:${hasBreakLine}`;
    const scrollTargetKey =
        targetVerseNumber !== null
            ? `${chapterKey}:${targetVerseNumber}:${scrollRequestId ?? 'initial'}`
            : null;

    const verses = useMemo(
        () => (versesState.chapterKey === chapterKey ? versesState.items : []),
        [chapterKey, versesState.chapterKey, versesState.items]
    );
    const dynamicLineHeight = useMemo(() => Math.round(fontSize * 1.55), [fontSize]);
    const verseRanges = useMemo(
        () => buildVerseRanges(verses, hasBreakLine),
        [verses, hasBreakLine]
    );

    const stopHighlightAnimation = useCallback(() => {
        if (fadeRafRef.current !== null) {
            cancelAnimationFrame(fadeRafRef.current);
            fadeRafRef.current = null;
        }
    }, []);

    const triggerTemporaryHighlight = useCallback(
        (verseNumber: number) => {
            stopHighlightAnimation();
            setActiveHighlightVerse(verseNumber);
            setHighlightAlpha(1);

            const startTime = Date.now();
            const step = () => {
                const elapsed = Date.now() - startTime;
                if (elapsed < HIGHLIGHT_HOLD_MS) {
                    fadeRafRef.current = requestAnimationFrame(step);
                    return;
                }
                const fadeProgress = Math.min(1, (elapsed - HIGHLIGHT_HOLD_MS) / HIGHLIGHT_FADE_MS);
                const nextAlpha = 1 - fadeProgress;
                if (fadeProgress >= 1) {
                    setHighlightAlpha(0);
                    setActiveHighlightVerse(null);
                    fadeRafRef.current = null;
                    return;
                }
                setHighlightAlpha(nextAlpha);
                fadeRafRef.current = requestAnimationFrame(step);
            };

            fadeRafRef.current = requestAnimationFrame(step);
        },
        [stopHighlightAnimation]
    );

    const scrollToTargetVerseIfReady = useCallback(
        (lines: LayoutLine[], linesChapterKey: string, linesLayoutKey: string) => {
            if (
                !scrollTargetKey ||
                targetVerseNumber === null ||
                lastScrolledRequestRef.current === scrollTargetKey ||
                linesChapterKey !== chapterKey ||
                linesLayoutKey !== layoutKey ||
                versesState.chapterKey !== chapterKey ||
                versesState.items.length === 0
            ) {
                return;
            }

            const range = verseRanges.get(targetVerseNumber);
            if (!range) {
                return;
            }

            const metrics = findVerseMetricsInLines(lines, range);
            if (!metrics) {
                return;
            }

            lastScrolledRequestRef.current = scrollTargetKey;
            const offset = computeCenteredScrollOffset({
                verseY: metrics.y,
                verseHeight: metrics.height,
                viewportHeight: viewportHeightRef.current,
                contentHeight: contentHeightRef.current,
                currentScrollY: currentScrollYRef.current,
                topPadding: CONTENT_PADDING_TOP,
            });

            if (offset !== null) {
                scrollRef.current?.scrollTo({ y: offset, animated: true });
            }

            triggerTemporaryHighlight(targetVerseNumber);
        },
        [
            chapterKey,
            layoutKey,
            scrollTargetKey,
            targetVerseNumber,
            triggerTemporaryHighlight,
            verseRanges,
            versesState.chapterKey,
            versesState.items.length,
        ]
    );

    const handleTextLayout = useCallback(
        (event: NativeSyntheticEvent<TextLayoutEventData>) => {
            if (versesState.chapterKey !== chapterKey || versesState.items.length === 0) {
                return;
            }
            const lines = event.nativeEvent.lines;
            latestLinesRef.current = { chapterKey, layoutKey, lines };
            scrollToTargetVerseIfReady(lines, chapterKey, layoutKey);
        },
        [chapterKey, layoutKey, scrollToTargetVerseIfReady, versesState.chapterKey, versesState.items.length]
    );

    // If the user selects a verse in the ALREADY-loaded chapter/layout, scroll right away
    // using the exact measured lines without waiting for another layout event.
    useEffect(() => {
        const cached = latestLinesRef.current;
        if (!cached) {
            return;
        }
        scrollToTargetVerseIfReady(cached.lines, cached.chapterKey, cached.layoutKey);
    }, [scrollToTargetVerseIfReady]);

    // Clean up animation frame on unmount.
    useEffect(() => {
        return () => {
            stopHighlightAnimation();
        };
    }, [stopHighlightAnimation]);

    // Clear stale highlight when switching chapters without a target verse.
    useEffect(() => {
        if (targetVerseNumber === null) {
            stopHighlightAnimation();
            setActiveHighlightVerse(null);
            setHighlightAlpha(0);
        }
    }, [chapterKey, stopHighlightAnimation, targetVerseNumber]);

    const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
        currentScrollYRef.current = event.nativeEvent.contentOffset.y;
    }, []);

    const handleClickVerse = useCallback((verse: Verse) => {
        setSelectedVerse(verse);
    }, []);

    const handleHideDialog = useCallback(() => {
        setSelectedVerse(null);
    }, []);

    const opacity = useSharedValue(1);
    const animatedStyle = useAnimatedStyle(() => {
        return {
            opacity: opacity.value,
        };
    });
    const blink = useCallback(() => {
        opacity.value = withTiming(0, { duration: 250 }, () => {
            opacity.value = withTiming(1, { duration: 250 });
        });
    }, [opacity]);

    const navigateBetweenChapters = useCallback(
        (action: 'previous' | 'next') => {
            const newChapter = action === 'next' ? currentChapter + 1 : currentChapter - 1;
            if (newChapter < 1 || (numberOfChapters > 0 && newChapter > numberOfChapters)) return;

            blink();
            router.navigate({
                pathname: '/(tabs)/bible/verses',
                params: {
                    bookId: currentBookId,
                    chapter: newChapter,
                    bookName,
                },
            });
        },
        [blink, bookName, currentBookId, currentChapter, numberOfChapters, router]
    );

    useEffect(() => {
        const requestId = ++loadRequestIdRef.current;
        let isMounted = true;

        (async () => {
            const [fetchedVerses, chapterCount] = await Promise.all([
                getVerses(currentBookId, currentChapter, translation),
                getChapterCount(currentBookId, translation),
            ]);
            if (!isMounted || requestId !== loadRequestIdRef.current) {
                return;
            }
            setVersesState({ chapterKey, items: fetchedVerses });
            setNumberOfChapters(chapterCount);

            if (currentChapter > 1) {
                prefetchChapter(currentBookId, currentChapter - 1, translation);
            }
            if (chapterCount > 0 && currentChapter < chapterCount) {
                prefetchChapter(currentBookId, currentChapter + 1, translation);
            }
        })();

        return () => {
            isMounted = false;
        };
    }, [chapterKey, currentBookId, currentChapter, translation]);

    useEffect(() => {
        void saveLastReadedVerse(currentBookId, currentChapter, bookName);
    }, [currentBookId, currentChapter, bookName]);

    return (
        <Animated.View style={[{ flex: 1, backgroundColor: colors.BACKGROUND }, animatedStyle]}>
            <ScrollView
                ref={scrollRef}
                style={[styles.container, { backgroundColor: colors.BACKGROUND }]}
                contentContainerStyle={styles.contentContainer}
                scrollEventThrottle={16}
                onScroll={handleScroll}
                onLayout={(event) => {
                    viewportHeightRef.current = event.nativeEvent.layout.height;
                }}
                onContentSizeChange={(_, height) => {
                    contentHeightRef.current = height;
                }}
            >
                <VersesContent
                    verses={verses}
                    activeHighlightVerse={activeHighlightVerse}
                    highlightAlpha={highlightAlpha}
                    hasBreakLine={hasBreakLine}
                    fontSize={fontSize}
                    lineHeight={dynamicLineHeight}
                    fontFamily={resolvedFontFamily}
                    textColor={colors.TEXT}
                    primaryColor={colors.PRIMARY}
                    highlightBg={colors.HIGHLIGHT_BG}
                    highlightText={colors.HIGHLIGHT_TEXT}
                    onPressVerse={handleClickVerse}
                    onTextLayout={handleTextLayout}
                />
            </ScrollView>

            {/* Botões flutuantes para navegação de capítulos */}
            <View style={styles.fabContainer} pointerEvents="box-none">
                <TouchableOpacity
                    style={[
                        styles.fab,
                        {
                            backgroundColor: colors.PRIMARY,
                            left: 24,
                            right: undefined,
                            display: currentChapter <= 1 ? 'none' : 'flex',
                        },
                    ]}
                    onPress={() => navigateBetweenChapters('previous')}
                    disabled={currentChapter <= 1}
                    accessibilityLabel="Capítulo anterior"
                >
                    <CircleArrowLeft size={20} color="#FFFFFF" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.fab,
                        {
                            backgroundColor: colors.PRIMARY,
                            right: 24,
                            left: undefined,
                            display:
                                numberOfChapters > 0 && currentChapter >= numberOfChapters
                                    ? 'none'
                                    : 'flex',
                        },
                    ]}
                    onPress={() => navigateBetweenChapters('next')}
                    accessibilityLabel="Próximo capítulo"
                >
                    <CircleArrowRight size={20} color="#FFFFFF" />
                </TouchableOpacity>
            </View>

            <DialogSaveFavorites
                visible={!!selectedVerse}
                hideDialog={handleHideDialog}
                verse={selectedVerse}
                bookName={bookName}
            />
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: CONTENT_PADDING_TOP,
        paddingBottom: 110,
    },
    verseText: {
        fontSize: 18,
        lineHeight: 28,
        textAlign: 'justify',
    },
    verseNumber: {
        fontWeight: 'bold',
        fontSize: 12,
    },
    fabContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 60,
        flexDirection: 'row',
        justifyContent: 'space-between',
        pointerEvents: 'box-none',
    },
    fab: {
        alignItems: 'center',
        borderRadius: 32,
        elevation: 6,
        height: 40,
        justifyContent: 'center',
        position: 'absolute',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        width: 40,
    },
});
