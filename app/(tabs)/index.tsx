import { daylyVerse, queryVerse } from '@/assets/db/daylyVerse';
import { useAppContext } from '@/contexts/app.context';
import { getVerseText } from '@/services/db';
import { THEME } from '@/styles/styles';
import { getLastReadedVerse } from '@/utils/local_storage';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Book, Bookmark, BookMarked, ChevronRight, Clock10, Search } from 'lucide-react-native';
import moment from 'moment';
import { useCallback, useEffect, useState } from 'react';
import { Image, ImageBackground, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from 'react-native-paper';
import backgroundImage from '../../assets/images/bg-paper.jpg';
import bookmark from '../../assets/images/bookmark.png';

export default function Index() {
    const router = useRouter();
    const { colors, translation, translationInfo, resolvedFontFamily } = useAppContext();

    const [selectedDailyVerse] = useState(
        () => daylyVerse[Math.floor(Math.random() * daylyVerse.length)]
    );
    const [dailyVerseText, setDailyVerseText] = useState<string>('');
    const [lastReaded, setLastReaded] = useState<null | {
        bookName: string;
        bookId: number;
        chapter: number;
        dateTime: string;
    }>(null);

    useEffect(() => {
        let isMounted = true;
        (async () => {
            try {
                const dbText = await getVerseText(
                    selectedDailyVerse.bookId,
                    selectedDailyVerse.chapter,
                    selectedDailyVerse.verse,
                    translation
                );
                if (isMounted) {
                    setDailyVerseText(
                        dbText ??
                            queryVerse(
                                selectedDailyVerse.book,
                                selectedDailyVerse.chapter,
                                selectedDailyVerse.verse
                            )
                    );
                }
            } catch {
                if (isMounted) {
                    setDailyVerseText(
                        queryVerse(
                            selectedDailyVerse.book,
                            selectedDailyVerse.chapter,
                            selectedDailyVerse.verse
                        )
                    );
                }
            }
        })();
        return () => {
            isMounted = false;
        };
    }, [selectedDailyVerse, translation]);

    useFocusEffect(
        useCallback(() => {
            let isActive = true;
            const fetchLastReaded = async () => {
                const data = await getLastReadedVerse();
                if (isActive) {
                    if (data) {
                        setLastReaded({
                            bookName: data.bookName,
                            bookId: Number(data.bookId),
                            chapter: Number(data.chapter),
                            dateTime: data.dateTime,
                        });
                    } else {
                        setLastReaded(null);
                    }
                }
            };
            fetchLastReaded();
            return () => {
                isActive = false;
            };
        }, [])
    );

    return (
        <ImageBackground source={backgroundImage} style={styles.image}>
            <View style={[styles.container, { backgroundColor: colors.HOME_OVERLAY }]}>
                <View style={styles.header}>
                    <Text style={[styles.headerH1, { color: colors.TEXT }]}>Bíblia Sagrada</Text>
                    <Text style={{ color: colors.TEXT_SECONDARY }}>
                        Versão {translationInfo.shortName} - {translationInfo.name}
                    </Text>
                </View>

                <TouchableOpacity
                    style={[
                        styles.search,
                        {
                            backgroundColor: colors.SURFACE,
                            borderColor: colors.BORDER,
                        },
                    ]}
                    onPress={() => {
                        router.push({
                            pathname: '/(tabs)/explore',
                            params: { title: 'Buscar na Bíblia' },
                        });
                    }}
                >
                    <Search size={22} color={colors.TEXT_MUTED} />
                    <Text style={{ fontSize: 12, color: colors.TEXT_MUTED }}>
                        Pesquise por passagens, livros ou palavras chaves
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.daylyVerse}
                    onPress={() => {
                        router.navigate({
                            pathname: '/(tabs)/bible/verses',
                            params: {
                                bookId: selectedDailyVerse.bookId,
                                chapter: selectedDailyVerse.chapter,
                                bookName: selectedDailyVerse.book,
                                highlightedVerse: selectedDailyVerse.verse,
                                scrollRequestId: String(Date.now()),
                            },
                        });
                    }}
                    activeOpacity={0.95}
                >
                    <LinearGradient
                        start={{ x: 0, y: 0.75 }}
                        end={{ x: 1, y: 0.25 }}
                        colors={['#5073a2', '#263d5c']}
                        style={styles.daylyVerseBackground}
                    />
                    <View style={styles.bookmarkWrapper}>
                        <Image source={bookmark} style={styles.bookmarkImage} />
                    </View>
                    <View style={styles.daylyVerseHeader}>
                        <Bookmark color="white" size={12} />
                        <Text style={styles.daylyVerseHeaderText}>
                            {selectedDailyVerse.book} {selectedDailyVerse.chapter}:
                            {selectedDailyVerse.verse}
                        </Text>
                    </View>
                    <Text
                        style={[
                            styles.daylyVerseText,
                            { fontFamily: resolvedFontFamily },
                        ]}
                    >
                        “{dailyVerseText}”
                    </Text>
                </TouchableOpacity>

                <View style={{ width: '100%', marginTop: 12 }}>
                    <View style={styles.menuItemTitleArea}>
                        <Clock10 color={colors.TEXT} size={16} />
                        <Text style={[styles.menuItemTitle, { color: colors.TEXT }]}>
                            Continuar lendo
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.menuItem,
                            {
                                backgroundColor: colors.SURFACE,
                                borderColor: colors.BORDER,
                            },
                        ]}
                        disabled={!lastReaded}
                        onPress={() => {
                            if (lastReaded) {
                                router.navigate({
                                    pathname: '/(tabs)/bible/verses',
                                    params: {
                                        bookId: lastReaded.bookId,
                                        chapter: lastReaded.chapter,
                                        bookName: lastReaded.bookName,
                                    },
                                });
                            }
                        }}
                    >
                        <BookMarked color={colors.PRIMARY} size={32} />
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.firstMenuItemText, { color: colors.PRIMARY }]}>
                                {lastReaded
                                    ? `${lastReaded.bookName}: ${lastReaded.chapter}`
                                    : 'Nenhum marcador'}
                            </Text>
                            <Text style={[styles.firstMenuItemSubText, { color: colors.TEXT_SECONDARY }]}>
                                {lastReaded
                                    ? `Última leitura em: ${moment(lastReaded.dateTime).format('DD/MM/YYYY [às] HH:mm')}`
                                    : 'Abra um capítulo para continuar'}
                            </Text>
                        </View>
                        <ChevronRight size={28} color={colors.TEXT_MUTED} />
                    </TouchableOpacity>
                </View>

                <View style={{ marginTop: 16, width: '100%' }}>
                    <View style={styles.menuItemTitleArea}>
                        <Book color={colors.TEXT} size={16} />
                        <Text style={[styles.menuItemTitle, { color: colors.TEXT }]}>
                            Explorar a Bíblia
                        </Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 12 }}>
                        <TouchableOpacity
                            style={[
                                styles.menu2Item,
                                {
                                    backgroundColor: colors.SURFACE,
                                    borderColor: colors.BORDER,
                                },
                            ]}
                            onPress={() => {
                                router.push({
                                    pathname: '/(tabs)/bible/books',
                                    params: { title: 'Antigo Testamento' },
                                });
                            }}
                        >
                            <Text style={[styles.firstMenuItemText, { color: colors.PRIMARY }]}>
                                Antigo testamento
                            </Text>
                            <Text style={[styles.firstMenuItemSubText, { color: colors.TEXT_SECONDARY }]}>
                                39 livros
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.menu2Item,
                                {
                                    backgroundColor: colors.SURFACE,
                                    borderColor: colors.BORDER,
                                },
                            ]}
                            onPress={() => {
                                router.push({
                                    pathname: '/(tabs)/bible/books',
                                    params: { title: 'Novo Testamento' },
                                });
                            }}
                        >
                            <Text style={[styles.firstMenuItemText, { color: colors.PRIMARY }]}>
                                Novo testamento
                            </Text>
                            <Text style={[styles.firstMenuItemSubText, { color: colors.TEXT_SECONDARY }]}>
                                27 livros
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 50,
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingHorizontal: 28,
    },
    image: {
        flex: 1,
        justifyContent: 'center',
    },
    header: {
        width: '100%',
        alignItems: 'center',
        gap: 4,
    },
    headerH1: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    search: {
        width: '100%',
        marginTop: 40,
        padding: 12,
        borderRadius: 8,
        borderStyle: 'solid',
        borderWidth: THEME.SIZE.BORDER_WIDTH,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    daylyVerse: {
        width: '100%',
        marginTop: 18,
        padding: 20,
    },
    daylyVerseBackground: {
        borderRadius: 16,
        elevation: 16,
        height: '100%',
        left: 0,
        position: 'absolute',
        right: 0,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.45,
        shadowRadius: 14,
        top: 0,
    },
    bookmarkWrapper: {
        position: 'absolute',
        width: 36,
        height: 36,
        top: -4,
        left: 32,
    },
    bookmarkImage: {
        height: '100%',
        resizeMode: 'contain',
        width: '100%',
    },
    daylyVerseHeader: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 4,
        justifyContent: 'flex-end',
    },
    daylyVerseHeaderText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 12,
        textAlign: 'right',
    },
    daylyVerseText: {
        color: 'white',
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 42,
        marginTop: 22,
        textAlign: 'left',
    },
    menuItem: {
        alignItems: 'center',
        borderWidth: THEME.SIZE.BORDER_WIDTH,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        gap: 12,
        marginBottom: 8,
        paddingHorizontal: 18,
        paddingVertical: 16,
        width: '100%',
        flexDirection: 'row',
    },
    menu2Item: {
        alignItems: 'flex-start',
        borderWidth: THEME.SIZE.BORDER_WIDTH,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        gap: 4,
        marginBottom: 8,
        paddingHorizontal: 16,
        paddingVertical: 16,
        flex: 1,
    },
    firstMenuItemText: {
        fontSize: 14,
        fontWeight: '700',
    },
    firstMenuItemSubText: {
        fontSize: 12,
        fontWeight: '500',
    },
    menuItemTitleArea: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 6,
        marginBottom: 8,
        width: '100%',
        paddingLeft: 4,
    },
    menuItemTitle: {
        fontSize: 14,
        fontWeight: '600',
    },
});
