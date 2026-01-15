import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useToast } from './Toast';

const UpgradeScreen = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const { showSuccess } = useToast();

  const handleUpgrade = async (plan: string) => {
    setLoading(true);
    // محاكاة عملية الدفع (استبدل هذا برمز الدفع الحقيقي)
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
    showSuccess(`تم تفعيل الباقة ${plan} بنجاح`, 'تمت الترقية!');
    navigation.goBack();
  };

  const handleContactSupport = () => {
    Linking.openURL('mailto:support@example.com?subject=استفسار عن الترقية');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={28} color="#FFC554" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ترقية إلى Pro</Text>
      </View>

      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>الوصول غير المحدود</Text>
        <Text style={styles.heroSubtitle}>افتح جميع الميزات المتقدمة</Text>
      </View>

      {/* Plans */}
      <View style={styles.plansContainer}>
        {/* Monthly Plan */}
        <View style={[styles.planCard, styles.popularPlan]}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>الباقة الشهرية</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>الأكثر شهرة</Text>
            </View>
          </View>

          <Text style={styles.planPrice}>9.99$ <Text style={styles.perMonth}>/شهر</Text></Text>

          <View style={styles.features}>
            <View style={styles.featureItem}>
              <FontAwesome name="check-circle" size={18} color="#4CAF50" />
              <Text style={styles.featureText}>اشتراكات غير محدودة</Text>
            </View>
            <View style={styles.featureItem}>
              <FontAwesome name="check-circle" size={18} color="#4CAF50" />
              <Text style={styles.featureText}>إشعارات قبل التجديد</Text>
            </View>
            <View style={styles.featureItem}>
              <FontAwesome name="check-circle" size={18} color="#4CAF50" />
              <Text style={styles.featureText}>دعم فني مميز</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.upgradeButton}
            onPress={() => handleUpgrade('الشهرية')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000031" />
            ) : (
              <Text style={styles.upgradeButtonText}>اشترك الآن</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Yearly Plan */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>الباقة السنوية</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>وفر 20%</Text>
            </View>
          </View>

          <Text style={styles.planPrice}>99.99$ <Text style={styles.perMonth}>/سنة</Text></Text>

          <View style={styles.features}>
            <View style={styles.featureItem}>
              <FontAwesome name="check-circle" size={18} color="#4CAF50" />
              <Text style={styles.featureText}>كل ميزات الباقة الشهرية</Text>
            </View>
            <View style={styles.featureItem}>
              <FontAwesome name="check-circle" size={18} color="#4CAF50" />
              <Text style={styles.featureText}>وفر أكثر مع الاشتراك السنوي</Text>
            </View>
            <View style={styles.featureItem}>
              <FontAwesome name="check-circle" size={18} color="#4CAF50" />
              <Text style={styles.featureText}>تجديد تلقائي</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.upgradeButton}
            onPress={() => handleUpgrade('السنوية')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#000031" />
            ) : (
              <Text style={styles.upgradeButtonText}>اشترك الآن</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity onPress={handleContactSupport}>
          <Text style={styles.contactLink}>بحاجة إلى مساعدة؟ تواصل مع الدعم</Text>
        </TouchableOpacity>
        <Text style={styles.footerText}>الدفع الآمن عبر بوابة الدفع الإلكتروني</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#000031',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#000031',
  },
  backButton: {
    marginRight: 20,
  },
  headerTitle: {
    fontFamily: 'Tajawal-Bold',
    fontSize: 28,
    color: '#FFC554',
    textAlign: 'center',
    flex: 1,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  proIcon: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  heroTitle: {
    fontFamily: 'Tajawal-Bold',
    fontSize: 32,
    color: '#FFC554',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontFamily: 'Tajawal',
    fontSize: 18,
    color: '#EE7F63',
  },
  plansContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  planCard: {
    backgroundColor: '#1A1A4A',
    borderRadius: 15,
    padding: 25,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#2D2D6D',
  },
  popularPlan: {
    borderColor: '#FFC554',
    borderWidth: 2,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  planName: {
    fontFamily: 'Tajawal-Bold',
    fontSize: 22,
    color: '#FFC554',
  },
  badge: {
    backgroundColor: '#EE7F63',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    fontFamily: 'Tajawal',
    fontSize: 14,
    color: '#FFF',
  },
  planPrice: {
    fontFamily: 'Tajawal-Bold',
    fontSize: 32,
    color: '#FFF',
    marginBottom: 20,
  },
  perMonth: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#AAA',
  },
  features: {
    marginBottom: 25,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#EEE',
    marginRight: 10,
  },
  upgradeButton: {
    backgroundColor: '#FFC554',
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  upgradeButtonText: {
    fontFamily: 'Tajawal-Bold',
    fontSize: 18,
    color: '#000031',
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingHorizontal: 20,
  },
  contactLink: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#EE7F63',
    textDecorationLine: 'underline',
    marginBottom: 20,
  },
  footerText: {
    fontFamily: 'Tajawal',
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});

export default UpgradeScreen;