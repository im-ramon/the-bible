import {
    FONT_FAMILY_OPTIONS,
    FONT_SIZE_MAX,
    FONT_SIZE_MIN,
    resolveFontFamily,
    TRANSLATIONS,
} from '@/constants/preferences';
import { useAppContext } from '@/contexts/app.context';
import { THEME } from '@/styles/styles';
import {
    BetweenHorizontalEnd,
    BookOpen,
    CheckCircle2,
    FileType,
    Minus,
    Moon,
    Plus,
    Sun,
    Type,
} from 'lucide-react-native';
import React from 'react';
import { Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

const PREVIEW_VERSES = [
    {
        verse: 16,
        text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.',
    },
    {
        verse: 17,
        text: 'Porque Deus enviou o seu Filho ao mundo não para que condenasse o mundo, mas para que o mundo fosse salvo por ele.',
    },
];

export default function ConfigurationScreen() {
    const {
        themeMode,
        isDark,
        colors,
        setThemeMode,
        fontFamily,
        resolvedFontFamily,
        setFontFamily,
        fontSize,
        setFontSize,
        hasBreakLine,
        toggleHasBreakLine,
        translation,
        setTranslation,
    } = useAppContext();

    const canDecrease = fontSize > FONT_SIZE_MIN;
    const canIncrease = fontSize < FONT_SIZE_MAX;

    function handleChangeFontSize(delta: number) {
        const next = fontSize + delta;
        if (next >= FONT_SIZE_MIN && next <= FONT_SIZE_MAX) {
            setFontSize(next);
        }
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.BACKGROUND }]}
            contentContainerStyle={styles.content}
        >
            {/* SEÇÃO: APARÊNCIA */}
            <Text style={[styles.sectionTitle, { color: colors.TEXT_MUTED }]}>APARÊNCIA</Text>
            <View
                style={[
                    styles.card,
                    {
                        backgroundColor: colors.SURFACE,
                        borderColor: colors.BORDER,
                    },
                ]}
            >
                {/* Tema */}
                <View style={styles.block}>
                    <View style={styles.rowHeader}>
                        {isDark ? (
                            <Moon size={18} color={colors.PRIMARY} />
                        ) : (
                            <Sun size={18} color={colors.PRIMARY} />
                        )}
                        <Text style={[styles.label, { color: colors.TEXT }]}>Tema do aplicativo</Text>
                    </View>
                    <View style={styles.segmentedRow}>
                        <TouchableOpacity
                            onPress={() => setThemeMode('light')}
                            style={[
                                styles.segmentedOption,
                                {
                                    backgroundColor:
                                        themeMode === 'light'
                                            ? colors.PRIMARY_SOFT
                                            : colors.SURFACE_MUTED,
                                    borderColor:
                                        themeMode === 'light' ? colors.PRIMARY : colors.BORDER,
                                },
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected: themeMode === 'light' }}
                        >
                            <Sun
                                size={18}
                                color={themeMode === 'light' ? colors.PRIMARY : colors.TEXT_SECONDARY}
                            />
                            <Text
                                style={[
                                    styles.segmentedText,
                                    {
                                        color:
                                            themeMode === 'light'
                                                ? colors.PRIMARY
                                                : colors.TEXT_SECONDARY,
                                        fontWeight: themeMode === 'light' ? '700' : '500',
                                    },
                                ]}
                            >
                                Claro
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setThemeMode('dark')}
                            style={[
                                styles.segmentedOption,
                                {
                                    backgroundColor:
                                        themeMode === 'dark'
                                            ? colors.PRIMARY_SOFT
                                            : colors.SURFACE_MUTED,
                                    borderColor:
                                        themeMode === 'dark' ? colors.PRIMARY : colors.BORDER,
                                },
                            ]}
                            accessibilityRole="button"
                            accessibilityState={{ selected: themeMode === 'dark' }}
                        >
                            <Moon
                                size={18}
                                color={themeMode === 'dark' ? colors.PRIMARY : colors.TEXT_SECONDARY}
                            />
                            <Text
                                style={[
                                    styles.segmentedText,
                                    {
                                        color:
                                            themeMode === 'dark'
                                                ? colors.PRIMARY
                                                : colors.TEXT_SECONDARY,
                                        fontWeight: themeMode === 'dark' ? '700' : '500',
                                    },
                                ]}
                            >
                                Escuro
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.DIVIDER }]} />

                {/* Tipo de fonte */}
                <View style={styles.block}>
                    <View style={styles.rowHeader}>
                        <Type size={18} color={colors.PRIMARY} />
                        <Text style={[styles.label, { color: colors.TEXT }]}>Tipo de fonte</Text>
                    </View>
                    <View style={styles.fontList}>
                        {FONT_FAMILY_OPTIONS.map((option) => {
                            const selected = fontFamily === option.id;
                            const optionFontFamily = resolveFontFamily(option.id, Platform.OS);
                            return (
                                <TouchableOpacity
                                    key={option.id}
                                    onPress={() => setFontFamily(option.id)}
                                    style={[
                                        styles.fontOption,
                                        {
                                            backgroundColor: selected
                                                ? colors.PRIMARY_SOFT
                                                : colors.SURFACE_MUTED,
                                            borderColor: selected ? colors.PRIMARY : colors.BORDER,
                                        },
                                    ]}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected }}
                                >
                                    <View style={styles.fontOptionInfo}>
                                        <Text
                                            style={[
                                                styles.fontOptionTitle,
                                                {
                                                    color: selected ? colors.PRIMARY : colors.TEXT,
                                                    fontFamily: optionFontFamily,
                                                },
                                            ]}
                                        >
                                            {option.label}
                                        </Text>
                                        <Text
                                            style={[
                                                styles.fontOptionDesc,
                                                { color: colors.TEXT_MUTED },
                                            ]}
                                        >
                                            {option.description}
                                        </Text>
                                    </View>
                                    {selected && <CheckCircle2 size={20} color={colors.PRIMARY} />}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.DIVIDER }]} />

                {/* Tamanho da fonte */}
                <View style={styles.block}>
                    <View style={styles.rowHeader}>
                        <FileType size={18} color={colors.PRIMARY} />
                        <Text style={[styles.label, { color: colors.TEXT }]}>Tamanho da fonte</Text>
                        <Text style={[styles.valueBadge, { color: colors.PRIMARY }]}>
                            {fontSize} px
                        </Text>
                    </View>
                    <View style={styles.fontSizeControl}>
                        <TouchableOpacity
                            disabled={!canDecrease}
                            onPress={() => handleChangeFontSize(-1)}
                            style={[
                                styles.fontSizeBtnLeft,
                                {
                                    backgroundColor: colors.SURFACE_MUTED,
                                    borderColor: colors.BORDER,
                                    opacity: canDecrease ? 1 : 0.4,
                                },
                            ]}
                            accessibilityLabel="Diminuir tamanho da fonte"
                        >
                            <Minus size={20} color={colors.TEXT} />
                        </TouchableOpacity>
                        <View
                            style={[
                                styles.fontSizeDisplay,
                                {
                                    backgroundColor: colors.BACKGROUND,
                                    borderColor: colors.BORDER,
                                },
                            ]}
                        >
                            <Text style={[styles.fontSizeValue, { color: colors.TEXT }]}>
                                {fontSize}
                            </Text>
                            <Text style={[styles.fontSizeHint, { color: colors.TEXT_MUTED }]}>
                                ({FONT_SIZE_MIN}–{FONT_SIZE_MAX})
                            </Text>
                        </View>
                        <TouchableOpacity
                            disabled={!canIncrease}
                            onPress={() => handleChangeFontSize(1)}
                            style={[
                                styles.fontSizeBtnRight,
                                {
                                    backgroundColor: colors.SURFACE_MUTED,
                                    borderColor: colors.BORDER,
                                    opacity: canIncrease ? 1 : 0.4,
                                },
                            ]}
                            accessibilityLabel="Aumentar tamanho da fonte"
                        >
                            <Plus size={20} color={colors.TEXT} />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.DIVIDER }]} />

                {/* Prévia dinâmica */}
                <View style={styles.block}>
                    <Text style={[styles.previewTitle, { color: colors.TEXT_MUTED }]}>
                        PRÉVIA DA LEITURA (João 3:16–17)
                    </Text>
                    <View
                        style={[
                            styles.previewBox,
                            {
                                backgroundColor: colors.BACKGROUND,
                                borderColor: colors.BORDER,
                            },
                        ]}
                    >
                        <Text
                            style={{
                                color: colors.TEXT,
                                fontSize,
                                lineHeight: Math.round(fontSize * 1.55),
                                fontFamily: resolvedFontFamily,
                                textAlign: 'justify',
                            }}
                        >
                            {PREVIEW_VERSES.map((v) => (
                                <Text key={v.verse}>
                                    {hasBreakLine === '1' && '\t\t'}
                                    <Text
                                        style={{
                                            fontWeight: 'bold',
                                            color: colors.PRIMARY,
                                            fontSize: Math.max(10, Math.round(fontSize * 0.68)),
                                            fontFamily: resolvedFontFamily,
                                        }}
                                    >
                                        {v.verse}{' '}
                                    </Text>
                                    {v.text}{' '}
                                    {hasBreakLine === '1' && '\n'}
                                </Text>
                            ))}
                        </Text>
                    </View>
                </View>
            </View>

            {/* SEÇÃO: LEITURA BÍBLICA */}
            <Text style={[styles.sectionTitle, { color: colors.TEXT_MUTED }]}>LEITURA BÍBLICA</Text>
            <View
                style={[
                    styles.card,
                    {
                        backgroundColor: colors.SURFACE,
                        borderColor: colors.BORDER,
                    },
                ]}
            >
                {/* Quebra de linha */}
                <View style={styles.switchRow}>
                    <View style={styles.switchInfo}>
                        <View style={styles.rowHeader}>
                            <BetweenHorizontalEnd size={18} color={colors.PRIMARY} />
                            <Text style={[styles.label, { color: colors.TEXT }]}>Quebra de linha</Text>
                        </View>
                        <Text style={[styles.description, { color: colors.TEXT_MUTED }]}>
                            {hasBreakLine === '1'
                                ? 'Ativada: cada versículo começa em uma nova linha.'
                                : 'Desativada: versículos exibidos em texto contínuo.'}
                        </Text>
                    </View>
                    <Switch
                        value={hasBreakLine === '1'}
                        onValueChange={toggleHasBreakLine}
                        trackColor={{ false: colors.GRAY, true: colors.PRIMARY + '88' }}
                        thumbColor={hasBreakLine === '1' ? colors.PRIMARY : colors.SURFACE_MUTED}
                    />
                </View>

                <View style={[styles.divider, { backgroundColor: colors.DIVIDER }]} />

                {/* Tradução bíblica */}
                <View style={styles.block}>
                    <View style={styles.rowHeader}>
                        <BookOpen size={18} color={colors.PRIMARY} />
                        <Text style={[styles.label, { color: colors.TEXT }]}>Tradução bíblica</Text>
                    </View>
                    <Text style={[styles.description, { color: colors.TEXT_MUTED }]}>
                        Ao trocar a tradução, o livro, capítulo e versículo atuais são preservados.
                    </Text>
                    <View style={styles.translationList}>
                        {TRANSLATIONS.map((item) => {
                            const selected = translation === item.id;
                            return (
                                <TouchableOpacity
                                    key={item.id}
                                    onPress={() => setTranslation(item.id)}
                                    style={[
                                        styles.translationItem,
                                        {
                                            backgroundColor: selected
                                                ? colors.PRIMARY_SOFT
                                                : colors.SURFACE_MUTED,
                                            borderColor: selected ? colors.PRIMARY : colors.BORDER,
                                        },
                                    ]}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected }}
                                >
                                    <View style={styles.translationBadge}>
                                        <Text
                                            style={[
                                                styles.translationShortName,
                                                { color: selected ? colors.PRIMARY : colors.TEXT },
                                            ]}
                                        >
                                            {item.shortName}
                                        </Text>
                                    </View>
                                    <View style={styles.translationInfo}>
                                        <Text
                                            style={[
                                                styles.translationName,
                                                { color: selected ? colors.PRIMARY : colors.TEXT },
                                            ]}
                                        >
                                            {item.name}
                                        </Text>
                                        <Text
                                            style={[
                                                styles.translationDesc,
                                                { color: colors.TEXT_MUTED },
                                            ]}
                                        >
                                            {item.description}
                                        </Text>
                                    </View>
                                    {selected && <CheckCircle2 size={22} color={colors.PRIMARY} />}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 16,
        paddingBottom: 36,
        gap: 10,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 0.8,
        marginTop: 8,
        marginLeft: 4,
    },
    card: {
        borderRadius: THEME.SIZE.BORDER_RADIUS + 4,
        borderWidth: THEME.SIZE.BORDER_WIDTH,
        padding: 16,
        gap: 16,
    },
    block: {
        gap: 10,
    },
    rowHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
    },
    valueBadge: {
        fontSize: 14,
        fontWeight: '700',
    },
    description: {
        fontSize: 13,
        lineHeight: 18,
    },
    divider: {
        height: 1,
        width: '100%',
    },
    segmentedRow: {
        flexDirection: 'row',
        gap: 10,
    },
    segmentedOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        borderWidth: 1,
    },
    segmentedText: {
        fontSize: 15,
    },
    fontList: {
        gap: 8,
    },
    fontOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        borderWidth: 1,
    },
    fontOptionInfo: {
        flex: 1,
        gap: 2,
    },
    fontOptionTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    fontOptionDesc: {
        fontSize: 12,
    },
    fontSizeControl: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fontSizeBtnLeft: {
        height: 44,
        width: 56,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderTopLeftRadius: THEME.SIZE.BORDER_RADIUS,
        borderBottomLeftRadius: THEME.SIZE.BORDER_RADIUS,
    },
    fontSizeBtnRight: {
        height: 44,
        width: 56,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderTopRightRadius: THEME.SIZE.BORDER_RADIUS,
        borderBottomRightRadius: THEME.SIZE.BORDER_RADIUS,
    },
    fontSizeDisplay: {
        flex: 1,
        height: 44,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    fontSizeValue: {
        fontSize: 17,
        fontWeight: '700',
    },
    fontSizeHint: {
        fontSize: 12,
    },
    previewTitle: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.6,
    },
    previewBox: {
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        borderWidth: 1,
        padding: 14,
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    switchInfo: {
        flex: 1,
        gap: 4,
    },
    translationList: {
        gap: 8,
        marginTop: 2,
    },
    translationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        borderWidth: 1,
    },
    translationBadge: {
        minWidth: 48,
        alignItems: 'center',
        justifyContent: 'center',
    },
    translationShortName: {
        fontSize: 15,
        fontWeight: '800',
    },
    translationInfo: {
        flex: 1,
        gap: 2,
    },
    translationName: {
        fontSize: 14,
        fontWeight: '700',
    },
    translationDesc: {
        fontSize: 12,
        lineHeight: 16,
    },
});
