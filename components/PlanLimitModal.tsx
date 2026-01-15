import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Dimensions,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { t } from '../i18n/i18n';

interface PlanLimitModalProps {
  visible: boolean;
  onClose: () => void;
  onUpgrade: () => Promise<void>;
  currentSubscriptions: number;
  maxSubscriptions: number;
}

export default function PlanLimitModal({
  visible,
  onClose,
  onUpgrade,
  currentSubscriptions,
  maxSubscriptions,
}: PlanLimitModalProps) {
  const [upgrading, setUpgrading] = useState(false);
  const [error, setError] = useState('');

  const handleUpgrade = async () => {
    setUpgrading(true);
    setError('');

    try {
      // Open Stripe Payment Link
      const stripePaymentLink = 'https://buy.stripe.com/test_eVqaEQ8JpaWd4WB0eD3sI00';
      const canOpen = await Linking.canOpenURL(stripePaymentLink);

      if (canOpen) {
        await Linking.openURL(stripePaymentLink);
      } else {
        setError(t('planLimit.upgradeError') || 'Cannot open payment link');
        setUpgrading(false);
        return;
      }

      // Ask for payment confirmation after a short delay
      setTimeout(() => {
        Alert.alert(
          t('planLimit.verifyPaymentTitle') || 'Payment Verification',
          t('planLimit.verifyPaymentMessage') || 'Did you complete the payment?',
          [
            {
              text: t('common.no') || 'No',
              onPress: () => {
                setUpgrading(false);
              },
              style: 'cancel'
            },
            {
              text: t('common.yes') || 'Yes',
              onPress: async () => {
                try {
                  await onUpgrade();
                  onClose();
                  Alert.alert(t('common.success') || 'Success', 'Payment confirmed! You are now a Pro member.');
                } catch (err) {
                  setError(t('planLimit.upgradeError') || 'Upgrade failed. Please try again.');
                  console.error('Upgrade error:', err);
                } finally {
                  setUpgrading(false);
                }
              }
            }
          ]
        );
      }, 1000);
    } catch (err) {
      setError(t('planLimit.upgradeError') || 'An error occurred.');
      console.error('Upgrade error:', err);
      setUpgrading(false);
    }
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@example.com?subject=Pro Plan Upgrade Help');
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Pressable
            style={styles.closeBtn}
            onPress={onClose}
            disabled={upgrading}
          >
            <MaterialIcons name="close" size={24} color="#666" />
          </Pressable>

          {/* Crown Icon */}
          <View style={styles.iconContainer}>
            <MaterialIcons name="workspace-premium" size={60} color="#FFD700" />
          </View>

          <Text style={styles.title}>{t('planLimit.title') || 'Free Limit Reached!'}</Text>

          <Text style={styles.description}>
            {t('planLimit.description', { count: maxSubscriptions }) ||
              `You've used all ${maxSubscriptions} free subscriptions.\nUpgrade to Pro for unlimited access!`}
          </Text>

          {/* Price Badge */}
          <View style={styles.priceBadge}>
            <Text style={styles.priceLabel}>{t('planLimit.oneTimePayment') || 'One-time payment'}</Text>
            <Text style={styles.priceAmount}>$3</Text>
            <Text style={styles.priceSubtext}>{t('planLimit.lifetime') || 'Lifetime access'}</Text>
          </View>

          <View style={styles.features}>
            <View style={styles.feature}>
              <MaterialIcons name="all-inclusive" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>{t('planLimit.unlimitedSubs') || 'Unlimited subscriptions'}</Text>
            </View>
            <View style={styles.feature}>
              <MaterialIcons name="block" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>{t('planLimit.noAds') || 'No ADS'}</Text>
            </View>
          </View>
        </View>

        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : null}

        <Pressable
          style={[styles.upgradeBtn, upgrading && styles.disabledBtn]}
          onPress={handleUpgrade}
          disabled={upgrading}
        >
          {upgrading ? (
            <ActivityIndicator color="#000" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <MaterialIcons name="payment" size={24} color="#000" />
              <Text style={styles.upgradeBtnText}>
                {t('planLimit.payNow') || 'Pay $3'}
              </Text>
            </View>
          )}
        </Pressable>

        <Pressable
          style={styles.laterBtn}
          onPress={onClose}
          disabled={upgrading}
        >
          <Text style={styles.laterBtnText}>{t('planLimit.maybeLater') || 'Maybe Later'}</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#000031',
    borderRadius: 24,
    padding: 24,
    width: width - 40,
    maxWidth: 400,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 197, 84, 0.3)',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 4,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'Tajawal',
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFC554',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  priceBadge: {
    backgroundColor: 'rgba(255, 197, 84, 0.15)',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#FFC554',
  },
  priceLabel: {
    fontFamily: 'Tajawal',
    fontSize: 12,
    color: '#999',
    textTransform: 'uppercase',
  },
  priceAmount: {
    fontFamily: 'Tajawal',
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFC554',
  },
  priceSubtext: {
    fontFamily: 'Tajawal',
    fontSize: 14,
    color: '#4CAF50',
  },
  features: {
    width: '100%',
    marginBottom: 24,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  featureText: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 12,
  },
  upgradeBtn: {
    backgroundColor: '#FFC554',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 30,
    marginBottom: 12,
    width: '100%',
    gap: 8,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  upgradeBtnText: {
    fontFamily: 'Tajawal',
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  laterBtn: {
    paddingVertical: 12,
  },
  laterBtnText: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#888',
  },
  errorText: {
    fontFamily: 'Tajawal',
    fontSize: 14,
    color: '#F44336',
    textAlign: 'center',
    marginBottom: 16,
  },
});