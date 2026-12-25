import {
    FONT_FAMILY_OPTIONS,
    FONT_SIZE_MAX,
    FONT_SIZE_MIN,
} from '@/constants/preferences';
import { useAppContext } from '@/contexts/app.context';
import { THEME } from '@/styles/styles';
import { BottomTabHeaderProps } from '@react-navigation/bottom-tabs';
import {
    ALargeSmall,
    BetweenHorizontalEnd,
    Bookmark,
    BookMarked,
    FileType,
    Home,
    Minus,
    Plus,
    Search,
    Settings,
    Type,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import Animated, { FadeInRight, FadeOutRight } from 'react-native-reanimated';

interface TabHeaderProps {
    props: BottomTabHeaderProps;
    pageIcons?: { [key: string]: React.ReactNode };
}

export default function TabHeader({ props }: TabHeaderProps) {
    const {
        fontSize,
        setFontSize,
        fontFamily,
        setFontFamily,
        resolvedFontFamily,
        hasBreakLine,
        toggleHasBreakLine,
        colors,
    } = useAppContext();

    const [showMenu, setShowMenu] = useState(false);

    const pageIcons = {
        configuration: <Settings color={colors.TEXT} />,
        bible: <BookMarked color={colors.TEXT} />,
        index: <Home color={colors.TEXT} />,
        explore: <Search color={colors.TEXT} />,
        bookmarks: <Bookmark color={colors.TEXT} />,
    };

    function handleChangeFontSize(value: number) {
        const next = fontSize + value;
        if (next >= FONT_SIZE_MIN && next <= FONT_SIZE_MAX) {
            setFontSize(next);
        }
    }

    const canDecrease = fontSize > FONT_SIZE_MIN;
    const canIncrease = fontSize < FONT_SIZE_MAX;

    return (
        <View
            style={[
                styles.headerContainer,
                {
                    backgroundColor: colors.SURFACE,
                    borderBottomColor: colors.DIVIDER,
                },
            ]}
        >
            {props.route.name in pageIcons ? pageIcons[props.route.name as keyof typeof pageIcons] : null}
            <Text style={[styles.headerTitle, { color: colors.TEXT }]}>
                {props.options.title}
            </Text>
            <View style={{ ...styles.floatButtonArea, display: props.options.title === 'Bíblia' ? 'flex' : 'none' }}>
                <TouchableOpacity
                    style={[styles.floatButton, { backgroundColor: colors.SURFACE_MUTED, borderColor: colors.BORDER }]}
                    onPress={() => setShowMenu((prev) => !prev)}
                    accessibilityLabel="Configurações rápidas de texto"
                >
                    <ALargeSmall color={colors.TEXT} size={20} />
                </TouchableOpacity>
                {showMenu && (
                    <Animated.View
                        entering={FadeInRight}
                        exiting={FadeOutRight}
                        style={[
                            styles.menuArea,
                            {
                                backgroundColor: colors.SURFACE,
                                borderColor: colors.BORDER,
                            },
                        ]}
                    >
                        <View style={styles.configurationArea}>
                            <Text style={[styles.menuHeading, { color: colors.TEXT }]}>
                                Configurações do texto
                            </Text>
                            <ConfigurationItem
                                icon={<FileType size={16} color={colors.TEXT_SECONDARY} />}
                                title="Tamanho da fonte"
                                titleColor={colors.TEXT}
                            >
                                <View style={styles.fontSizeControl}>
                                    <TouchableOpacity
                                        disabled={!canDecrease}
                                        onPress={() => handleChangeFontSize(-1)}
                                        style={[
                                            styles.fontSizeControlButtonLeft,
                                            {
                                                backgroundColor: colors.SURFACE_MUTED,
                                                borderColor: colors.BORDER,
                                                opacity: canDecrease ? 1 : 0.4,
                                            },
                                        ]}
                                        accessibilityLabel="Diminuir fonte"
                                    >
                                        <Minus size={18} color={colors.TEXT} />
                                    </TouchableOpacity>
                                    <View
                                        style={[
                                            styles.fontSizeControlText,
                                            {
                                                borderColor: colors.BORDER,
                                                backgroundColor: colors.BACKGROUND,
                                            },
                                        ]}
                                    >
                                        <Text style={{ color: colors.TEXT, fontWeight: '600' }}>
                                            {fontSize}
                                        </Text>
                                    </View>
                                    <TouchableOpacity
                                        disabled={!canIncrease}
                                        onPress={() => handleChangeFontSize(1)}
                                        style={[
                                            styles.fontSizeControlButtonRight,
                                            {
                                                backgroundColor: colors.SURFACE_MUTED,
                                                borderColor: colors.BORDER,
                                                opacity: canIncrease ? 1 : 0.4,
                                            },
                                        ]}
                                        accessibilityLabel="Aumentar fonte"
                                    >
                                        <Plus size={18} color={colors.TEXT} />
                                    </TouchableOpacity>
                                </View>
                            </ConfigurationItem>

                            <ConfigurationItem
                                icon={<Type size={16} color={colors.TEXT_SECONDARY} />}
                                title="Tipo de fonte"
                                titleColor={colors.TEXT}
                            >
                                <View style={styles.fontFamilyRow}>
                                    {FONT_FAMILY_OPTIONS.map((option) => {
                                        const selected = fontFamily === option.id;
                                        return (
                                            <TouchableOpacity
                                                key={option.id}
                                                onPress={() => setFontFamily(option.id)}
                                                style={[
                                                    styles.fontFamilyChip,
                                                    {
                                                        backgroundColor: selected
                                                            ? colors.PRIMARY_SOFT
                                                            : colors.SURFACE_MUTED,
                                                        borderColor: selected
                                                            ? colors.PRIMARY
                                                            : colors.BORDER,
                                                    },
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.fontFamilyChipText,
                                                        {
                                                            color: selected
                                                                ? colors.PRIMARY
                                                                : colors.TEXT_SECONDARY,
                                                            fontWeight: selected ? '700' : '500',
                                                            fontFamily: selected
                                                                ? resolvedFontFamily
                                                                : undefined,
                                                        },
                                                    ]}
                                                >
                                                    {option.label}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </ConfigurationItem>

                            <ConfigurationItem
                                icon={<BetweenHorizontalEnd size={16} color={colors.TEXT_SECONDARY} />}
                                title="Quebra de linha"
                                titleColor={colors.TEXT}
                            >
                                <Button
                                    buttonColor={hasBreakLine === '1' ? colors.DANGER : colors.SUCCESS}
                                    onPress={toggleHasBreakLine}
                                >
                                    <Text style={{ color: '#fff', fontWeight: '600' }}>
                                        {hasBreakLine === '1'
                                            ? 'Desativar quebra de linha'
                                            : 'Ativar quebra de linha'}
                                    </Text>
                                </Button>
                            </ConfigurationItem>
                        </View>
                    </Animated.View>
                )}
            </View>
        </View>
    );
}

function ConfigurationItem({
    icon,
    title,
    titleColor,
    children,
}: {
    icon?: React.ReactNode;
    title: string;
    titleColor: string;
    children?: React.ReactNode;
}) {
    return (
        <View style={styles.configurationItem}>
            <View style={styles.configurationItemHeader}>
                {icon}
                <Text style={[styles.itemTitle, { color: titleColor }]}>{title}</Text>
            </View>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        height: 60,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        borderBottomWidth: THEME.SIZE.BORDER_WIDTH,
        paddingLeft: 24,
        gap: 8,
        zIndex: 20,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    floatButtonArea: {
        position: 'absolute',
        top: 0,
        right: 0,
        height: '100%',
        justifyContent: 'center',
        marginRight: 24,
        zIndex: 30,
    },
    floatButton: {
        padding: 6,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        borderWidth: THEME.SIZE.BORDER_WIDTH,
    },
    menuArea: {
        position: 'absolute',
        top: 52,
        right: 0,
        padding: 14,
        width: 280,
        borderRadius: THEME.SIZE.BORDER_RADIUS + 2,
        borderWidth: THEME.SIZE.BORDER_WIDTH,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 6,
    },
    menuHeading: {
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 4,
        textAlign: 'center',
    },
    configurationArea: {
        gap: 14,
    },
    configurationItem: {
        gap: 8,
    },
    configurationItemHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 2,
    },
    itemTitle: {
        fontSize: 13,
        fontWeight: '600',
    },
    fontSizeControl: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    fontSizeControlText: {
        borderTopWidth: 1,
        borderBottomWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
        height: 40,
    },
    fontSizeControlButtonLeft: {
        height: 40,
        width: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderTopLeftRadius: THEME.SIZE.BORDER_RADIUS,
        borderBottomLeftRadius: THEME.SIZE.BORDER_RADIUS,
    },
    fontSizeControlButtonRight: {
        height: 40,
        width: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderTopRightRadius: THEME.SIZE.BORDER_RADIUS,
        borderBottomRightRadius: THEME.SIZE.BORDER_RADIUS,
    },
    fontFamilyRow: {
        flexDirection: 'row',
        gap: 6,
    },
    fontFamilyChip: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 6,
        borderRadius: THEME.SIZE.BORDER_RADIUS,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fontFamilyChipText: {
        fontSize: 12,
    },
});
