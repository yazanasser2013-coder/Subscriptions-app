import React, { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useSubscriptionsContext } from "../hooks/useSubscriptions";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import ConfirmModal from "./ConfirmModal";
import { useToast } from "./Toast";
import { t } from "../i18n/i18n";
import PlanLimitModal from "./PlanLimitModal";
import { checkProStatus, markAsPro } from '../util/stripe';
import { useAuth } from '../Context/AuthContext';

// Free plan limit
const FREE_PLAN_LIMIT = 2;

SplashScreen.preventAutoHideAsync();

type RootStackParamList = {
  Welcome: undefined;
  HomeScreen: undefined;
  Loading: undefined;
  Add_Subscription: undefined;
  Login: undefined;
  Register: undefined;
  Subscription_list: undefined;
  Subscription_Details: {
    subscription: {
      id: string;
      name: string;
      price: number;
      currency: string;
      plan: string;
      startDate: string;
    };
  };
  CurrencyPicker: undefined;
  CurrencyConverter: undefined;
  Calculator: undefined;
};

type NavProp = NativeStackNavigationProp<
  RootStackParamList,
  "Subscription_list"
>;

export default function Subscription_list({
  navigation,
}: {
  navigation: NavProp;
}) {
  const [loaded, error] = useFonts({
    Tajawal: require("../assets/Fonts/Tajawal-Regular.ttf"),
  });
  const { subscriptions, removeSubscription } = useSubscriptionsContext();
  const { showSuccess, showError } = useToast();
  const { user } = useAuth();

  // Pro status from stripe.ts (user-specific)
  const [isPro, setIsPro] = useState(false);

  // State for delete confirmation modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // State for plan limit modal
  const [showLimitModal, setShowLimitModal] = useState(false);

  // Load Pro status on mount (user-specific)
  useEffect(() => {
    const loadProStatus = async () => {
      if (user?.uid) {
        const isProUser = await checkProStatus(user.uid);
        setIsPro(isProUser);
      }
    };
    loadProStatus();
  }, [user]);

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);
  if (!loaded && !error) return null;

  const confirmDelete = (id: string) => {
    setDeleteTargetId(id);
    setDeleteModalVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteTargetId) {
      await removeSubscription(deleteTargetId);
      showSuccess(t('subscription.deleteSuccess'), t('common.success'));
    }
    setDeleteModalVisible(false);
    setDeleteTargetId(null);
  };

  const handleCancelDelete = () => {
    setDeleteModalVisible(false);
    setDeleteTargetId(null);
  };

  // Check if user can add more subscriptions
  const canAddSubscription = () => {
    if (isPro) return true;
    return subscriptions.length < FREE_PLAN_LIMIT;
  };

  // Handle plus button click
  const handleAddPress = () => {
    if (canAddSubscription()) {
      navigation.navigate("Add_Subscription");
    } else {
      setShowLimitModal(true);
    }
  };

  // Handle Upgrade (called after Stripe payment in PlanLimitModal)
  const handleUpgrade = async () => {
    try {
      if (user?.uid) {
        await markAsPro(user.uid);
        setIsPro(true);
        setShowLimitModal(false);
        showSuccess(t('upgrade.upgradeSuccessMessage') || 'Welcome to Pro!', t('upgrade.upgradeSuccess') || 'Upgrade Complete');
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      showError(t('upgrade.upgradeError') || 'Upgrade failed', t('common.error'));
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        {/* Price Column */}
        <View style={styles.cardColumn}>
          <View>
            <FontAwesome6 name="dollar-sign" size={16} color="#EE7F63" />
          </View>
          <Text style={styles.cardLabel}>{t('subscription.price')}</Text>
          <View style={styles.valueContainerPrice}>
            <Text style={styles.cardValue}>{item.price}</Text>
            <Text style={styles.cardValueCurrency}>{item.currency}</Text>
          </View>
        </View>

        {/* Date Column */}
        <View style={styles.cardColumn}>
          <View>
            <Feather name="calendar" size={16} color="#EE7F63" />
          </View>
          <Text style={styles.cardLabel}>{t('subscription.startDate')}</Text>
          <View style={styles.valueContainerDate}>
            <Text style={styles.cardValueDate}>{new Date(item.startDate).toLocaleDateString()}</Text>
          </View>
        </View>

        {/* Plan Column */}
        <View style={styles.cardColumn}>
          <View>
            <Feather name="clock" size={16} color="#EE7F63" />
          </View>
          <Text style={styles.cardLabel}>{t('subscription.plan')}</Text>
          <View style={styles.valueContainerPlan}>
            <Text style={styles.cardValuePlan}>{item.plan}</Text>
          </View>
        </View>

        {/* Name Column */}
        <View style={styles.cardColumn}>
          <View style={styles.icon}>
            <MaterialIcons name="subscriptions" size={16} color="#EE7F63" />
          </View>
          <Text style={styles.cardLabelName}>{t('subscription.name')}</Text>
          <View style={styles.valueContainerName}>
            <Text style={styles.cardValueName}>{item.name}</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons Row */}
      <View style={styles.actionRow}>
        <Pressable
          style={styles.editBtn}
          onPress={() =>
            navigation.navigate("Subscription_Details", { subscription: item })
          }
        >
          <Feather name="edit-2" size={18} color="#FFF" />
          <Text style={styles.editBtnText}>{t('common.edit')}</Text>
        </Pressable>

        <Pressable
          style={styles.deleteBtnBottom}
          onPress={() => confirmDelete(item.id)}
        >
          <Feather name="trash-2" size={18} color="#FFF" />
          <Text style={styles.deleteBtnText}>{t('common.delete')}</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.homeBtn}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="home" size={26} color="#000031" />
        </Pressable>
        <Text style={styles.headerText}>{t('subscription.title')}</Text>
        <Pressable
          style={styles.addBtn}
          onPress={handleAddPress}
        >
          <AntDesign name="plus" size={26} color="#000031" />
        </Pressable>
      </View>
      <Pressable
        onPress={() => navigation.navigate("Calculator")}
        style={styles.Button4}
      >
        <FontAwesome6 name="calculator" size={24} color="#000031" style={styles.Button4Icon} />
        <Text style={styles.Button4Text}>/</Text>
        <FontAwesome5 style={styles.Button4Icon2} name="dollar-sign" size={24} color="#000031" />
      </Pressable>

      {subscriptions.length === 0 ? (
        <Text style={styles.empty}>{t('subscription.noSubscriptions')}</Text>
      ) : (
        <FlatList
          data={subscriptions}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 20, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        visible={deleteModalVisible}
        title={t('subscription.deleteTitle')}
        message={t('subscription.deleteMessage')}
        confirmText={t('subscription.deleteConfirm')}
        cancelText={t('subscription.deleteCancel')}
        confirmStyle="destructive"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />

      {/* Plan Limit Modal */}
      <PlanLimitModal
        visible={showLimitModal}
        onClose={() => setShowLimitModal(false)}
        onUpgrade={handleUpgrade}
        currentSubscriptions={subscriptions.length}
        maxSubscriptions={FREE_PLAN_LIMIT}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000031ff",
  },
  header: {
    backgroundColor: "#F4C66D",
    height: 210,
    borderBottomLeftRadius: 45,
    borderBottomRightRadius: 45,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 24,
  },
  headerText: {
    fontFamily: "Tajawal",
    fontSize: 32,
    color: "#000031",
  },
  homeBtn: {
    position: "absolute",
    top: 60,
    left: 25,
  },
  addBtn: {
    position: "absolute",
    top: 60,
    right: 25,
  },
  empty: {
    fontFamily: "Tajawal",
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    marginTop: 80,
  },
  card: {
    backgroundColor: "#262655",
    marginHorizontal: 16,
    marginBottom: 14,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 10,
    elevation: 4,
    height: 160,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardColumn: {
    alignItems: "center",
    flex: 1,
    paddingHorizontal: 2,
  },
  cardLabel: {
    fontFamily: "Tajawal",
    fontSize: 9,
    color: "#fdfdffff",
    marginTop: 5,
    textAlign: "center",
  },
  cardLabelName: {
    fontFamily: "Tajawal",
    fontSize: 10,
    color: "#fdfdffff",
    marginTop: 5,
    textAlign: "center",
    marginRight: 10
  },
  valueContainer: {
    backgroundColor: "#5C5A92",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 15,
    marginTop: 5,
    minWidth: 40,
  },
  valueContainerDate: {
    backgroundColor: "#5C5A92",
    borderRadius: 12,
    width: 80,
    paddingVertical: 17,
    marginTop: 5,
    minWidth: 40,
    marginLeft: 10,
  },
  valueContainerPlan: {
    backgroundColor: "#5C5A92",
    borderRadius: 12,
    width: 60,
    paddingVertical: 15,
    marginTop: 5,
    minWidth: 40,
    marginLeft: 0,
  },
  valueContainerPrice: {
    backgroundColor: "#EE7F63",
    borderRadius: 12,
    width: 80,
    paddingVertical: 15,
    marginTop: 5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  valueContainerName: {
    backgroundColor: "#5C5A92",
    borderRadius: 12,
    width: 80,
    paddingVertical: 15,
    marginTop: 5,
    marginRight: 5,
  },
  cardValue: {
    fontFamily: "Tajawal",
    fontSize: 14,
    color: "#ffffffff",
    textAlign: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  cardValueDate: {
    fontFamily: "Tajawal",
    fontSize: 11,
    color: "#ffffffff",
    textAlign: "center",
  },
  cardValueName: {
    fontFamily: "Tajawal",
    fontSize: 14,
    color: "#ffffffff",
    textAlign: "center",
    justifyContent: "center",
    alignItems: "center",
  },
  cardValuePlan: {
    fontFamily: "Tajawal",
    fontSize: 13,
    color: "#ffffffff",
    textAlign: "center",
  },
  cardValueCurrency: {
    fontFamily: "Tajawal",
    fontSize: 12,
    color: "#ffffffff",
    textAlign: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  icon: {
    marginRight: 10,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    gap: 16,
  },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#000031ff",
    paddingVertical: 8,
    paddingHorizontal: 80,
    borderRadius: 20,
    gap: 4,
  },
  editBtnText: {
    fontFamily: "Tajawal",
    fontSize: 14,
    color: "#FFF",
    fontWeight: "600",
  },
  deleteBtnBottom: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EE7F63",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    gap: 6,
  },
  deleteBtnText: {
    fontFamily: "Tajawal",
    fontSize: 14,
    color: "#FFF",
    fontWeight: "600",
  },
  deleteBtn: {
    justifyContent: "center",
    alignItems: "center",
    marginRight: 3,
    top: 17,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  name: {
    fontFamily: "Tajawal",
    fontSize: 20,
    color: "#010145",
  },
  price: {
    fontFamily: "Tajawal",
    fontSize: 15,
    color: "#474747",
    marginTop: 6,
  },
  date: {
    fontFamily: "Tajawal",
    fontSize: 13,
    color: "#3F3F3F",
    marginTop: 4,
  },
  toolBar: {
    height: 60,
    backgroundColor: "#F4C66D",
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  Button4Icon: {
    marginHorizontal: 9,
    right: 1,
    top: -7,
  },
  Button4Icon2: {
    right: 9,
    top: 7,
  },
  Button4Text: {
    fontFamily: "Tajawal",
    fontSize: 49,
    color: "#000031",
    right: 9,
  },
  Button4: {
    backgroundColor: "#FF6F4B",
    borderRadius: 35,
    height: 70,
    width: 70,
    position: "absolute",
    bottom: 30,
    right: 30,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 130,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    flexDirection: 'row',
  },
});
