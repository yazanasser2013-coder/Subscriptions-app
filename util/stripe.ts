import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Keys provided by the user
// WARNING: Putting Secret Key in client code is insecure for production.
// This is for testing/demonstration purposes as requested.
export const STRIPE_PUBLISHABLE_KEY = 'pk_test_51RrPgB2UGZ8gFbFydxXy4nij4k8Bwamv9499FkyQK53VPDici3kpoFq1ZWsudu7wI2l4QA0iGzSIU0ipx7cygsDP00wViKnSz9';
export const STRIPE_SECRET_KEY = 'sk_test_51RrPgB2UGZ8gFbFyxSVVWjssXBIryDDKtovuIS3FvfRb6fqB9Ah0qgHsBxsBq6Nrh2W3tqrOKjWOKwOR48aviJHv00GnUbv2xZ';

/**
 * Creates a PaymentIntent directly via Stripe API
 * @param amount Amount in smallest currency unit (e.g., cents). 300 cents = $3.00
 * @param currency Currency code (e.g., 'usd')
 */
export const fetchPaymentIntent = async (amount: number, currency = 'usd') => {
    try {
        const response = await fetch('https://api.stripe.com/v1/payment_intents', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
                amount: amount.toString(),
                currency: currency,
                payment_method_types: 'card',
            }).toString(),
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Stripe API Error:', data);
            Alert.alert('Payment Error', data.error?.message || 'Something went wrong');
            return null;
        }

        return data.client_secret;
    } catch (error) {
        console.error('Fetch Error:', error);
        Alert.alert('Connection Error', 'Could not connect to payment server');
        return null;
    }
};

/**
 * Get user-specific Pro status storage key
 */
const getProStatusKey = (userId: string) => `@pro_status_${userId}`;

/**
 * Check if user has Pro status (payment completed)
 * @param userId The user's unique ID
 */
export const checkProStatus = async (userId: string): Promise<boolean> => {
    if (!userId) return false;
    try {
        const key = getProStatusKey(userId);
        const payment = await AsyncStorage.getItem(key);
        if (payment) {
            const data = JSON.parse(payment);
            return data.completed === true;
        }
        return false;
    } catch {
        return false;
    }
};

/**
 * Mark user as Pro (after successful payment)
 * @param userId The user's unique ID
 */
export const markAsPro = async (userId: string): Promise<void> => {
    if (!userId) return;
    const key = getProStatusKey(userId);
    await AsyncStorage.setItem(key, JSON.stringify({
        completed: true,
        date: new Date().toISOString(),
    }));
};

/**
 * Reset Pro status (for testing)
 * @param userId The user's unique ID
 */
export const resetProStatus = async (userId: string): Promise<void> => {
    if (!userId) return;
    const key = getProStatusKey(userId);
    await AsyncStorage.removeItem(key);
};
