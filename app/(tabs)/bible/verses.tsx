/* eslint-disable eqeqeq */

import DialogSaveFavorites from '@/components/dialog_save_favorites';
import { useAppContext } from '@/contexts/app.context';
import { getChapterCount, getVerses, prefetchChapter } from '@/services/db';
import { Verse } from '@/types/types';
import { saveLastReadedVerse } from '@/utils/local_storage';
import { useRoute } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { CircleArrowLeft, CircleArrowRight } from 'lucide-react-native';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

interface VersesContentProps {
    verses: Verse[];
    highlightedVerse?: number;
    hasBreakLine: '0' | '1';
    fontSize: number;
    lineHeight: number;
    fontFamily: string | undefined;
    textColor: string;
    primaryColor: string;
    highlightBg: string;
    highlightText: string;
    onPressVerse: (verse: Verse) => void;
}

const VersesContent = memo(function VersesContent({
    verses,
    highlightedVerse,
    hasBreakLine,
    fontSize,
    lineHeight,
    fontFamily,
    textColor,
    primaryColor,
    highlightBg,
    highlightText,
    onPressVerse,
}: VersesContentProps) {
    const verseNumberSize = Math.max(10, Math.round(fontSize * 0.68));

    return (
        <Text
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
                const isHighlighted = highlightedVerse == v.verse;
                return (
                    <Text
                        key={v.id}
                        style={{
                            backgroundColor: isHighlighted ? highlightBg : 'transparent',
                            color: isHighlighted ? highlightText : textColor,
                        }}
                        onPress={() => onPressVerse(v)}
                    >
                        {hasBreakLine === '1' && '\t\t\t\t'}
                        <Text
                            style={[
                                styles.verseNumber,
                                {
                                    color: isHighlighted ? highlightText : primaryColor,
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

    const { fontSize, resolvedFontFamily, hasBreakLine, colors, translation } = useAppContext();

    const [verses, setVerses] = useState<Verse[]>([]);
    const [numberOfChapters, setNumberOfChapters] = useState<number>(0);
    const [selectedVerse, setSelectedVerse] = useState<Verse | null>(null);

    const route = useRoute();
    const router = useRouter();
    const { bookId, chapter, highlightedVerse, bookName } = route.params as {
        bookId: number;
        chapter: number;
        highlightedVerse?: number;
        bookName: string;
    };

    const currentChapter = Number(chapter);
    const dynamicLineHeight = useMemo(() => Math.round(fontSize * 1.55), [fontSize]);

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
                    bookId,
                    chapter: newChapter,
                    bookName,
                },
            });
        },
        [blink, bookId, bookName, currentChapter, numberOfChapters, router]
    );

    useEffect(() => {
        let isMounted = true;
        (async () => {
            const [fetchedVerses, chapterCount] = await Promise.all([
                getVerses(bookId, currentChapter, translation),
                getChapterCount(bookId, translation),
            ]);
            if (!isMounted) {
                return;
            }
            setVerses(fetchedVerses);
            setNumberOfChapters(chapterCount);

            // Warm adjacent chapters quietly for instant previous/next chapter turns.
            if (currentChapter > 1) {
                prefetchChapter(bookId, currentChapter - 1, translation);
            }
            if (chapterCount > 0 && currentChapter < chapterCount) {
                prefetchChapter(bookId, currentChapter + 1, translation);
            }
        })();
        return () => {
            isMounted = false;
        };
    }, [bookId, currentChapter, translation]);

    useEffect(() => {
        if (!highlightedVerse || verses.length === 0) {
            return;
        }
        const timer = setTimeout(() => {
            const charInEachLine = Dimensions.get('window').width / (fontSize * 0.52);
            const charsBeforeTheVerse = verses
                .slice(0, Math.max(0, Number(highlightedVerse) - 1))
                .reduce((acc, v) => acc + v.text.length + v.verse.toString().length + 1, 0);
            const posY = (charsBeforeTheVerse / charInEachLine) * dynamicLineHeight + 1;
            scrollRef.current?.scrollTo({ y: posY, animated: true });
        }, 50);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bookId, currentChapter, highlightedVerse, verses.length]);

    useEffect(() => {
        void saveLastReadedVerse(bookId, currentChapter, bookName);
    }, [bookId, currentChapter, bookName]);

    return (
        <Animated.View style={[{ flex: 1, backgroundColor: colors.BACKGROUND }, animatedStyle]}>
            <ScrollView
                ref={scrollRef}
                style={[styles.container, { backgroundColor: colors.BACKGROUND }]}
                contentContainerStyle={styles.contentContainer}
            >
                <VersesContent
                    verses={verses}
                    highlightedVerse={highlightedVerse}
                    hasBreakLine={hasBreakLine}
                    fontSize={fontSize}
                    lineHeight={dynamicLineHeight}
                    fontFamily={resolvedFontFamily}
                    textColor={colors.TEXT}
                    primaryColor={colors.PRIMARY}
                    highlightBg={colors.HIGHLIGHT_BG}
                    highlightText={colors.HIGHLIGHT_TEXT}
                    onPressVerse={handleClickVerse}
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
        padding: 16,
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
