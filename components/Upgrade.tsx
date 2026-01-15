import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import LottieView from 'lottie-react-native';
import { useUserPlan } from '../hooks/useUserPlan';
import { useNavigation } from '@react-navigation/native';
import { useToast } from './Toast';

const PLANS = [
  {
    id: 'monthly',
    title: 'الباقة الشهرية',
    price: '٩٫٩٩$',
    period: 'شهر',
    features: [
      'اشتراكات غير محدودة',
      'إشعارات قبل التجديد',
      'دعم فني مميز',
      'إمكانية الإلغاء في أي وقت'
    ]
  },
  {
    id: 'yearly',
    title: 'الباقة السنوية',
    price: '٩٩٫٩٩$',
    period: 'سنة',
    discount: 'وفر 20%',
    features: [
      'كل ميزات الباقة الشهرية',
      'وفر أكثر مع الاشتراك السنوي',
      'تجديد تلقائي'
    ]
  }
];

export default function UpgradeScreen() {
  const navigation = useNavigation();
  const { upgradeToPro, userPlan, loading } = useUserPlan();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const { showSuccess, showError } = useToast();

  const handleUpgrade = async (planType: 'monthly' | 'yearly') => {
    if (!userPlan) return;

    setUpgrading(true);
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1500));

      await upgradeToPro();

      navigation.goBack();
      showSuccess('تم تحديث حسابك إلى الباقة المدفوعة بنجاح!', 'تمت الترقية');
    } catch (error) {
      showError('فشلت عملية الترقية. يرجى المحاولة لاحقاً.', 'خطأ');
      console.error('Upgrade error:', error);
    } finally {
      setUpgrading(false);
    }
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:yazanasser2013@gmail.com?subject=استفسار عن الترقية');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#000031" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <MaterialIcons name="arrow-back" size={24} color="#FFC554" />
      </Pressable>

      <Text style={styles.title}>ترقية إلى الباقة المدفوعة</Text>
      <Text style={styles.subtitle}>اختر الباقة المناسبة لك</Text>

      {PLANS.map((plan) => (
        <Pressable
          key={plan.id}
          style={[
            styles.planCard,
            selectedPlan === plan.id && styles.selectedPlanCard
          ]}
          onPress={() => setSelectedPlan(plan.id)}
          disabled={upgrading}
        >
          <View style={styles.planHeader}>
            <Text style={styles.planTitle}>{plan.title}</Text>
            {plan.discount && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{plan.discount}</Text>
              </View>
            )}
          </View>

          <Text style={styles.planPrice}>{plan.price}</Text>
          <Text style={styles.planPeriod}>/ {plan.period}</Text>

          <View style={styles.featuresContainer}>
            {plan.features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          <Pressable
            style={[
              styles.upgradeButton,
              (selectedPlan !== plan.id || upgrading) && styles.disabledButton
            ]}
            onPress={() => handleUpgrade(plan.id as 'monthly' | 'yearly')}
            disabled={selectedPlan !== plan.id || upgrading}
          >
            {upgrading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.upgradeButtonText}>ترقية الآن</Text>
            )}
          </Pressable>
        </Pressable>
      ))}

      <Pressable
        style={styles.supportLink}
        onPress={handleContactSupport}
      >
        <Text style={styles.supportText}>بحاجة إلى مساعدة؟ تواصل مع الدعم</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#000031',
    padding: 20,
    paddingTop: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000031',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
    padding: 8,
  },
  title: {
    color: '#FFC554',
    fontFamily: 'Tajawal-Bold',
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: '#EEE',
    fontFamily: 'Tajawal-Regular',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  planCard: {
    backgroundColor: '#1A237E',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedPlanCard: {
    borderColor: '#FFC554',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planTitle: {
    color: '#FFC554',
    fontFamily: 'Tajawal-Bold',
    fontSize: 20,
  },
  discountBadge: {
    backgroundColor: '#4CAF50',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  discountText: {
    color: '#FFF',
    fontFamily: 'Tajawal-Medium',
    fontSize: 12,
  },
  planPrice: {
    color: '#FFF',
    fontFamily: 'Tajawal-Bold',
    fontSize: 32,
    textAlign: 'center',
  },
  planPeriod: {
    color: '#AAA',
    fontFamily: 'Tajawal-Regular',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  featuresContainer: {
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    color: '#EEE',
    fontFamily: 'Tajawal-Regular',
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  upgradeButton: {
    backgroundColor: '#FFC554',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  upgradeButtonText: {
    color: '#000',
    fontFamily: 'Tajawal-Bold',
    fontSize: 16,
  },
  supportLink: {
    marginTop: 12,
    padding: 12,
    alignItems: 'center',
  },
  supportText: {
    color: '#AAA',
    fontFamily: 'Tajawal-Regular',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});