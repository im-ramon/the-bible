import { useAppContext } from '@/contexts/app.context';
import { Verse } from '@/types/types';
import { saveFavoriteVerse } from '@/utils/local_storage';
import * as React from 'react';
import { Modal, Share, StyleSheet, TouchableWithoutFeedback, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import Toast from 'react-native-toast-message';

interface DialogSaveFavoritesProps {
    visible: boolean;
    hideDialog: () => void;
    verse: Verse | null;
    bookName?: string;
}

export default function DialogSaveFavorites({ visible, verse, bookName, hideDialog }: DialogSaveFavoritesProps) {
    const { colors, resolvedFontFamily } = useAppContext();

    const handleShare = () => {
        if (verse && bookName) {
            Share.share({
                message: `${bookName} ${verse.chapter}:${verse.verse}\n${verse.text}`,
            });
        }
    };

    const handleSave = async () => {
        if (verse) {
            await saveFavoriteVerse(verse, bookName);
            hideDialog();
            Toast.show({
                type: 'success',
                text1: 'Versículo salvo nos favoritos!',
                text2: 'Você pode acessá-lo a qualquer momento na aba "Favoritos".',
            });
        }
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={hideDialog}
        >
            <TouchableWithoutFeedback onPress={hideDialog}>
                <View style={[styles.overlay, { backgroundColor: colors.OVERLAY }]}>
                    {verse && (
                        <TouchableWithoutFeedback>
                            <View
                                style={[
                                    styles.modalContainer,
                                    {
                                        backgroundColor: colors.SURFACE,
                                        borderColor: colors.BORDER,
                                    },
                                ]}
                            >
                                <Text style={[styles.title, { color: colors.TEXT }]}>
                                    {bookName} {verse.chapter}:{verse.verse}
                                </Text>
                                <Text
                                    style={[
                                        styles.verseText,
                                        {
                                            color: colors.TEXT_SECONDARY,
                                            fontFamily: resolvedFontFamily,
                                        },
                                    ]}
                                >
                                    {verse.text}
                                </Text>
                                <View style={styles.shareRow}>
                                    <Button
                                        mode="text"
                                        icon="share-variant"
                                        onPress={handleShare}
                                        style={styles.shareButton}
                                        labelStyle={[styles.shareButtonText, { color: colors.PRIMARY }]}
                                    >
                                        Compartilhar
                                    </Button>
                                </View>
                                <View style={styles.actions}>
                                    <Button
                                        mode="outlined"
                                        onPress={hideDialog}
                                        textColor={colors.TEXT}
                                        style={[styles.actionButton, { borderColor: colors.BORDER }]}
                                    >
                                        Voltar
                                    </Button>
                                    <Button
                                        mode="contained"
                                        icon="bookmark"
                                        onPress={handleSave}
                                        style={[styles.actionButton, { backgroundColor: colors.SUCCESS }]}
                                        labelStyle={styles.saveButtonText}
                                    >
                                        Salvar
                                    </Button>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    )}
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        borderRadius: 12,
        borderWidth: 0.8,
        padding: 24,
        width: '85%',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    title: {
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 8,
    },
    verseText: {
        marginBottom: 8,
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    shareRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 8,
    },
    actionButton: {
        flex: 1,
        marginHorizontal: 5,
        borderRadius: 6,
    },
    shareButton: {
        backgroundColor: 'transparent',
        elevation: 0,
        marginTop: 16,
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    shareButtonText: {
        fontWeight: 'bold',
    },
});
