import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import uuid from 'react-native-uuid';
import { Alert } from 'react-native';
import { t } from '../i18n/i18n';

export interface Subscription {
    id: string;
    name: string;
    price: number;
    currency: string;
    plan: string;
    startDate: string;
}

interface SubscriptionsContextType {
    subscriptions: Subscription[];
    addSubscription: (subscription: Omit<Subscription, 'id'>) => Promise<void>;
    removeSubscription: (id: string) => Promise<void>;
    updateSubscription: (id: string, updates: Partial<Subscription>) => Promise<void>;
    clearAllSubscriptions: () => Promise<void>;
    loading: boolean;
}

const SubscriptionsContext = createContext<SubscriptionsContextType | undefined>(undefined);

import { useAuth } from '../Context/AuthContext';

export const SubscriptionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const getStorageKey = () => {
        if (!user) return null;
        return `@subscriptions_data_${user.uid}`;
    };

    useEffect(() => {
        if (user) {
            loadSubscriptions();
        } else {
            setSubscriptions([]);
            setLoading(false);
        }
    }, [user]);

    const loadSubscriptions = async () => {
        setLoading(true);
        const key = getStorageKey();
        console.log('📦 Loading subscriptions for user:', user?.uid, 'Key:', key);

        if (!key) {
            setLoading(false);
            return;
        }

        try {
            // Load user-specific subscriptions only
            const stored = await AsyncStorage.getItem(key);

            console.log('📦 Stored data:', stored ? 'Found' : 'Empty');
            if (stored) {
                const parsed = JSON.parse(stored);
                console.log('📦 Loaded subscriptions count:', parsed.length);
                setSubscriptions(parsed);
            } else {
                // New user starts with empty subscriptions
                setSubscriptions([]);
            }
        } catch (error) {
            console.error('Failed to load subscriptions:', error);
            Alert.alert(t('common.error'), t('subscription.loadError') || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const saveToStorage = async (newSubscriptions: Subscription[]) => {
        const key = getStorageKey();
        if (!key) return;

        try {
            await AsyncStorage.setItem(key, JSON.stringify(newSubscriptions));
        } catch (error) {
            console.error('Failed to save subscriptions:', error);
            Alert.alert(t('common.error'), t('subscription.saveError') || 'Failed to save data');
        }
    };

    const addSubscription = async (subscription: Omit<Subscription, 'id'>) => {
        try {
            const newSubscription: Subscription = {
                ...subscription,
                id: uuid.v4() as string,
            };
            const updatedSubscriptions = [...subscriptions, newSubscription];
            setSubscriptions(updatedSubscriptions);
            await saveToStorage(updatedSubscriptions);
        } catch (error) {
            console.error('Error adding subscription:', error);
            throw error;
        }
    };

    const removeSubscription = async (id: string) => {
        try {
            const updatedSubscriptions = subscriptions.filter(sub => sub.id !== id);
            setSubscriptions(updatedSubscriptions);
            await saveToStorage(updatedSubscriptions);
        } catch (error) {
            console.error('Error removing subscription:', error);
            throw error;
        }
    };

    const updateSubscription = async (id: string, updates: Partial<Subscription>) => {
        try {
            const updatedSubscriptions = subscriptions.map(sub =>
                sub.id === id ? { ...sub, ...updates } : sub
            );
            setSubscriptions(updatedSubscriptions);
            await saveToStorage(updatedSubscriptions);
        } catch (error) {
            console.error('Error updating subscription:', error);
            throw error;
        }
    };

    const clearAllSubscriptions = async () => {
        try {
            setSubscriptions([]);
            await saveToStorage([]);
            console.log('📦 All subscriptions cleared for user:', user?.uid);
        } catch (error) {
            console.error('Error clearing subscriptions:', error);
            throw error;
        }
    };

    return (
        <SubscriptionsContext.Provider
            value={{
                subscriptions,
                addSubscription,
                removeSubscription,
                updateSubscription,
                clearAllSubscriptions,
                loading,
            }}
        >
            {children}
        </SubscriptionsContext.Provider>
    );
};

export const useSubscriptionsContext = () => {
    const context = useContext(SubscriptionsContext);
    if (!context) {
        throw new Error('useSubscriptionsContext must be used within a SubscriptionsProvider');
    }
    return context;
};
