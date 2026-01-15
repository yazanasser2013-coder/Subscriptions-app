import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    TouchableOpacity,
    Dimensions
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
    id: string;
    message: string;
    title?: string;
    type: ToastType;
}

interface ToastContextType {
    showToast: (message: string, type?: ToastType, title?: string) => void;
    showSuccess: (message: string, title?: string) => void;
    showError: (message: string, title?: string) => void;
    showWarning: (message: string, title?: string) => void;
    showInfo: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextType>({
    showToast: () => { },
    showSuccess: () => { },
    showError: () => { },
    showWarning: () => { },
    showInfo: () => { },
});

const TOAST_DURATION = 3000;

const getToastColor = (type: ToastType) => {
    switch (type) {
        case 'success':
            return { bg: '#4CAF50', icon: '✓' };
        case 'error':
            return { bg: '#F44336', icon: '✕' };
        case 'warning':
            return { bg: '#FF9800', icon: '⚠' };
        case 'info':
            return { bg: '#2196F3', icon: 'ℹ' };
        default:
            return { bg: '#333', icon: '' };
    }
};

const ToastComponent = ({ toast, onHide }: { toast: Toast; onHide: () => void }) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const translateY = useRef(new Animated.Value(-100)).current;
    const { bg, icon } = getToastColor(toast.type);

    React.useEffect(() => {
        // Animate in
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(translateY, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();

        // Auto hide
        const timer = setTimeout(() => {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(translateY, {
                    toValue: -100,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start(() => onHide());
        }, TOAST_DURATION);

        return () => clearTimeout(timer);
    }, []);

    return (
        <Animated.View
            style={[
                styles.toast,
                { backgroundColor: bg, opacity: fadeAnim, transform: [{ translateY }] },
            ]}
        >
            <TouchableOpacity onPress={onHide} style={styles.toastContent}>
                <Text style={styles.toastIcon}>{icon}</Text>
                <View style={styles.toastTextContainer}>
                    {toast.title && <Text style={styles.toastTitle}>{toast.title}</Text>}
                    <Text style={styles.toastMessage}>{toast.message}</Text>
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const showToast = useCallback((message: string, type: ToastType = 'info', title?: string) => {
        const id = Date.now().toString();
        setToasts((prev) => [...prev, { id, message, type, title }]);
    }, []);

    const showSuccess = useCallback((message: string, title?: string) => {
        showToast(message, 'success', title);
    }, [showToast]);

    const showError = useCallback((message: string, title?: string) => {
        showToast(message, 'error', title);
    }, [showToast]);

    const showWarning = useCallback((message: string, title?: string) => {
        showToast(message, 'warning', title);
    }, [showToast]);

    const showInfo = useCallback((message: string, title?: string) => {
        showToast(message, 'info', title);
    }, [showToast]);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ showToast, showSuccess, showError, showWarning, showInfo }}>
            {children}
            <View style={styles.toastContainer} pointerEvents="box-none">
                {toasts.map((toast) => (
                    <ToastComponent
                        key={toast.id}
                        toast={toast}
                        onHide={() => removeToast(toast.id)}
                    />
                ))}
            </View>
        </ToastContext.Provider>
    );
};

export const useToast = () => useContext(ToastContext);

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
    toastContainer: {
        position: 'absolute',
        top: 60,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 9999,
        elevation: 9999,
    },
    toast: {
        width: width - 40,
        borderRadius: 12,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    toastContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    toastIcon: {
        fontSize: 20,
        color: '#fff',
        marginRight: 12,
        fontWeight: 'bold',
    },
    toastTextContainer: {
        flex: 1,
    },
    toastTitle: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 2,
        fontFamily: 'Tajawal',
        textAlign: 'right',
    },
    toastMessage: {
        color: '#fff',
        fontSize: 14,
        fontFamily: 'Tajawal',
        textAlign: 'right',
    },
});
