import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    Pressable,
    Dimensions,
} from 'react-native';

interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmStyle?: 'destructive' | 'default';
}

export default function ConfirmModal({
    visible,
    title,
    message,
    confirmText = 'نعم',
    cancelText = 'لا',
    onConfirm,
    onCancel,
    confirmStyle = 'default',
}: ConfirmModalProps) {
    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <View style={styles.buttonRow}>
                        <Pressable
                            style={[styles.button, styles.cancelButton]}
                            onPress={onCancel}
                        >
                            <Text style={styles.cancelText}>{cancelText}</Text>
                        </Pressable>

                        <Pressable
                            style={[
                                styles.button,
                                confirmStyle === 'destructive'
                                    ? styles.destructiveButton
                                    : styles.confirmButton
                            ]}
                            onPress={onConfirm}
                        >
                            <Text style={styles.confirmText}>{confirmText}</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 49, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        width: width - 60,
        backgroundColor: '#1A1A4A',
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: '#FFC554',
        shadowColor: '#FFC554',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 10,
    },
    title: {
        fontFamily: 'Tajawal',
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFC554',
        textAlign: 'center',
        marginBottom: 12,
    },
    message: {
        fontFamily: 'Tajawal',
        fontSize: 16,
        color: '#EEE',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 24,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
    },
    button: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#2D2D6D',
        borderWidth: 1,
        borderColor: '#444',
    },
    confirmButton: {
        backgroundColor: '#FFC554',
    },
    destructiveButton: {
        backgroundColor: '#FF4D4D',
    },
    cancelText: {
        fontFamily: 'Tajawal',
        fontSize: 16,
        color: '#EEE',
        fontWeight: '600',
    },
    confirmText: {
        fontFamily: 'Tajawal',
        fontSize: 16,
        color: '#000031',
        fontWeight: 'bold',
    },
});
