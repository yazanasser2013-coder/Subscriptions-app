import { useState, useEffect, useContext } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { AuthContext } from '../components/Register';

export type UserPlan = 'free' | 'pro';

interface UserPlanData {
  plan: UserPlan;
  subscriptionsCount: number;
  upgradeDate?: string;
}

const FREE_PLAN_LIMIT = 2; // Free plan allows 2 subscriptions max

export function useUserPlan() {
  const [userPlan, setUserPlan] = useState<UserPlanData>({
    plan: 'free',
    subscriptionsCount: 0
  });
  const [loading, setLoading] = useState(true);
  const { token, isAuthenticated } = useContext(AuthContext);

  // جلب بيانات باقة المستخدم من Firestore
  const fetchUserPlan = async () => {
    if (!isAuthenticated || !token) return;

    try {
      const userDoc = doc(db, 'users', token);
      const docSnap = await getDoc(userDoc);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserPlan({
          plan: data.plan || 'free',
          subscriptionsCount: data.subscriptionsCount || 0,
          upgradeDate: data.upgradeDate
        });
      } else {
        // إنشاء مستند جديد للمستخدم
        await updateDoc(userDoc, {
          plan: 'free',
          subscriptionsCount: 0,
          createdAt: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Error fetching user plan:', error);
    } finally {
      setLoading(false);
    }
  };

  // تحديث عدد الاشتراكات
  const updateSubscriptionsCount = async (newCount: number) => {
    if (!isAuthenticated || !token) return;

    try {
      const userDoc = doc(db, 'users', token);
      await updateDoc(userDoc, {
        subscriptionsCount: newCount
      });

      setUserPlan(prev => ({
        ...prev,
        subscriptionsCount: newCount
      }));
    } catch (error) {
      console.error('Error updating subscriptions count:', error);
    }
  };

  // ترقية المستخدم للباقة Pro
  const upgradeToPro = async () => {
    if (!isAuthenticated || !token) return;

    try {
      const userDoc = doc(db, 'users', token);
      await updateDoc(userDoc, {
        plan: 'pro',
        upgradeDate: new Date().toISOString()
      });

      setUserPlan(prev => ({
        ...prev,
        plan: 'pro',
        upgradeDate: new Date().toISOString()
      }));
    } catch (error) {
      console.error('Error upgrading to pro:', error);
      throw error;
    }
  };

  // فحص ما إذا كان المستخدم يمكنه إضافة اشتراك جديد
  const canAddSubscription = () => {
    if (userPlan.plan === 'pro') return true;
    return userPlan.subscriptionsCount < FREE_PLAN_LIMIT;
  };

  // الحصول على عدد الاشتراكات المتبقية
  const getRemainingSubscriptions = () => {
    if (userPlan.plan === 'pro') return Infinity;
    return FREE_PLAN_LIMIT - userPlan.subscriptionsCount;
  };

  useEffect(() => {
    fetchUserPlan();
  }, [isAuthenticated, token]);

  return {
    userPlan,
    loading,
    canAddSubscription,
    getRemainingSubscriptions,
    updateSubscriptionsCount,
    upgradeToPro,
    FREE_PLAN_LIMIT
  };
}

// components/PlanLimitModal.tsx
import React from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
interface PlanLimitModalProps {
  visible: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export default function PlanLimitModal({
  visible,
  onClose,
  onUpgrade
}: PlanLimitModalProps) {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <MaterialIcons name="close" size={24} color="#666" />
          </Pressable>
          <Text style={styles.title}>وصلت للحد الأقصى!</Text>

          <Text style={styles.description}>
            لقد استخدمت جميع اشتراكاتك المجانية ({3} اشتراكات).
            {'\n'}
            ترقى للباقة Pro للحصول على اشتراكات لا محدودة!
          </Text>

          <View style={styles.features}>
            <View style={styles.feature}>
              <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>اشتراكات لا محدودة</Text>
            </View>
            <View style={styles.feature}>
              <MaterialIcons name="check-circle" size={20} color="#4CAF50" />
              <Text style={styles.featureText}>بلا إعلانات</Text>
            </View>
          </View>

          <Pressable style={styles.upgradeBtn} onPress={onUpgrade}>
            <MaterialIcons name="star" size={24} color="#fff" />
            <Text style={styles.upgradeBtnText}>ترقية للباقة Pro</Text>
          </Pressable>

          <Pressable style={styles.laterBtn} onPress={onClose}>
            <Text style={styles.laterBtnText}>ربما لاحقاً</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    margin: 20,
    alignItems: 'center',
    maxWidth: Dimensions.get('window').width - 40,
    width: '100%',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
  },
  title: {
    fontFamily: 'Tajawal',
    fontSize: 24,
    color: '#000031',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  features: {
    width: '100%',
    marginBottom: 24,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#333',
    marginLeft: 8,
  },
  upgradeBtn: {
    backgroundColor: '#FFD700',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 25,
    marginBottom: 12,
    width: '100%',
    justifyContent: 'center',
  },
  upgradeBtnText: {
    fontFamily: 'Tajawal',
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  laterBtn: {
    paddingVertical: 12,
  },
  laterBtnText: {
    fontFamily: 'Tajawal',
    fontSize: 16,
    color: '#999',
  },
});