import { Linking, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// PayPal.me link - Replace with your actual PayPal.me username
const PAYPAL_ME_USERNAME = '';
const PAYMENT_AMOUNT = 3;
const PAYMENT_CURRENCY = 'USD';

// Storage key for tracking payment
const PAYMENT_KEY = '@pro_payment_completed';

/**
 * Opens PayPal.me link for $3 payment
 * After user pays, they need to confirm payment in the app
 */
export const openPayPalPayment = async (): Promise<void> => {
  const paypalUrl = `https://paypal.me/${PAYPAL_ME_USERNAME}/${PAYMENT_AMOUNT}${PAYMENT_CURRENCY}`;
  
  const canOpen = await Linking.canOpenURL(paypalUrl);
  if (canOpen) {
    await Linking.openURL(paypalUrl);
  } else {
    // Fallback to browser
    await Linking.openURL(paypalUrl);
  }
};

/**
 * Mark the payment as completed locally
 * In a production app, you'd verify this with your backend
 */
export const markPaymentComplete = async (): Promise<void> => {
  await AsyncStorage.setItem(PAYMENT_KEY, JSON.stringify({
    completed: true,
    date: new Date().toISOString(),
    amount: PAYMENT_AMOUNT,
  }));
};

/**
 * Check if payment has been completed
 */
export const checkPaymentStatus = async (): Promise<boolean> => {
  try {
    const payment = await AsyncStorage.getItem(PAYMENT_KEY);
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
 * Reset payment status (for testing purposes)
 */
export const resetPaymentStatus = async (): Promise<void> => {
  await AsyncStorage.removeItem(PAYMENT_KEY);
};

/**
 * Show payment confirmation dialog
 * Returns true if user confirms they completed payment
 */
export const showPaymentConfirmation = (): Promise<boolean> => {
  return new Promise((resolve) => {
    Alert.alert(
      'Confirm Payment',
      'Did you complete the $3 PayPal payment?',
      [
        {
          text: 'No, not yet',
          style: 'cancel',
          onPress: () => resolve(false),
        },
        {
          text: 'Yes, I paid!',
          onPress: () => resolve(true),
        },
      ],
      { cancelable: false }
    );
  });
};
