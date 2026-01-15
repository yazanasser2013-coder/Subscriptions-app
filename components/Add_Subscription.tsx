import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import Feather from "@expo/vector-icons/Feather";
import { useSubscriptionsContext } from "../hooks/useSubscriptions";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { format } from "date-fns";
import { useToast } from "./Toast";
import { t } from "../i18n/i18n";

SplashScreen.preventAutoHideAsync();

type RootStackParamList = {
  Welcome: undefined;
  HomeScreen: undefined;
  Loading: undefined;
  Add_Subscription: undefined;
  Login: undefined;
  Register: undefined;
  Subscription_list: undefined;
  CurrencyPicker: undefined;
  CurrencyConverter: undefined;
};

type NavProp = NativeStackNavigationProp<
  RootStackParamList,
  "Add_Subscription"
>;

const PLAN_OPTIONS = [
  { label: t('subscription.monthly'), value: 'monthly' },
  { label: t('subscription.yearly'), value: 'yearly' },
];

const CURRENCY_OPTIONS = [
  { label: 'SAR - Saudi Riyal', value: 'SAR' },
  { label: 'USD - US Dollar', value: 'USD' },
  { label: 'EUR - Euro', value: 'EUR' },
  { label: 'GBP - British Pound', value: 'GBP' },
  { label: 'JPY - Japanese Yen', value: 'JPY' },
  { label: 'CNY - Chinese Yuan', value: 'CNY' },
  { label: 'AED - UAE Dirham', value: 'AED' },
  { label: 'QAR - Qatari Riyal', value: 'QAR' },
  { label: 'KWD - Kuwaiti Dinar', value: 'KWD' },
  { label: 'OMR - Omani Rial', value: 'OMR' },
  { label: 'BHD - Bahraini Dinar', value: 'BHD' },
  { label: 'INR - Indian Rupee', value: 'INR' },
  { label: 'TRY - Turkish Lira', value: 'TRY' },
  { label: 'CAD - Canadian Dollar', value: 'CAD' },
  { label: 'AUD - Australian Dollar', value: 'AUD' },
  { label: 'CHF - Swiss Franc', value: 'CHF' },
];

export default function Add_Subscription({
  navigation,
}: {
  navigation: NavProp;
}) {
  const [loaded, error] = useFonts({
    Tajawal: require("../assets/Fonts/Tajawal-Regular.ttf"),
  });

  const { addSubscription } = useSubscriptionsContext();
  const { showSuccess, showError, showWarning } = useToast();

  const [form, setForm] = useState({
    name: "",
    price: "",
    currency: "SAR",
    plan: "monthly",
    startDate: "",
  });

  const [isDatePickerVisible, setDatePickerVisible] = useState(false);

  if (!loaded && !error) return null;

  const onChange = (k: keyof typeof form, v: string) =>
    setForm({ ...form, [k]: v });

  const submit = async () => {
    if (!form.name || !form.price || !form.startDate) {
      showWarning(t('subscription.fillAllFields'), t('common.warning'));
      return;
    }

    try {
      await addSubscription({ ...form, price: Number(form.price) });
      showSuccess(t('subscription.addSuccess'), t('common.success'));
      navigation.navigate("Subscription_list");
      setForm({
        name: "",
        price: "",
        currency: "SAR",
        plan: "monthly",
        startDate: "",
      });
    } catch (error) {
      console.error('Submit error:', error);
      showError(t('subscription.addError'), t('common.error'));
    }
  };

  const handleConfirmDate = (event: any, date?: Date) => {
    if (date) {
      const formatted = format(date, "yyyy-MM-dd");
      onChange("startDate", formatted);
    }
    setDatePickerVisible(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ---------- HEADER ---------- */}
        <View style={styles.header}>
          <Pressable
            style={styles.homeBtn}
            onPress={() => navigation.goBack()}
          >
            <Feather name="home" size={24} color="#FFC554" />
          </Pressable>
          <Text style={styles.headerTitle}>{t('subscription.addTitle')}</Text>
        </View>

        {/* ---------- FORM ---------- */}
        <View style={styles.formContainer}>
          <Label>{t('subscription.name')}</Label>
          <Input
            value={form.name}
            placeholder={t('subscription.namePlaceholder')}
            onChangeText={(v: string) => onChange("name", v)}
          />
          <Label>{t('subscription.plan')}</Label>
          <PickerBox
            selectedValue={form.plan}
            onValueChange={(v) => onChange("plan", v as string)}
            items={PLAN_OPTIONS}
          />

          <Label>{t('subscription.endDate')}</Label>
          <TouchableOpacity
            style={styles.input}
            onPress={() => setDatePickerVisible(true)}
          >
            <Text
              style={[styles.inputText, !form.startDate && { color: "#fff" }]}
            >
              {form.startDate || "YYYY-MM-DD"}
            </Text>
          </TouchableOpacity>

          {isDatePickerVisible && (
            <DateTimePicker
              value={form.startDate ? new Date(form.startDate) : new Date()}
              mode="date"
              display="spinner" // Scrollable wheels on both iOS & Android
              onChange={handleConfirmDate}
              locale="ar-SA"
            />
          )}

          <Label>{t('subscription.price')}</Label>
          <View style={styles.priceRow}>
            <TextInput
              style={styles.priceInput}
              keyboardType="numeric"
              value={form.price}
              placeholder={t('subscription.pricePlaceholder')}
              placeholderTextColor="#ddd"
              onChangeText={(v: string) => onChange("price", v)}
            />
            <View style={styles.currencyPickerSmall}>
              <Picker
                selectedValue={form.currency}
                onValueChange={(v) => onChange("currency", v as string)}
                style={styles.currencyPickerStyle}
                dropdownIconColor="#fff"
              >
                {CURRENCY_OPTIONS.map((item) => (
                  <Picker.Item
                    key={item.value}
                    label={item.value}
                    value={item.value}
                    color="#000"
                  />
                ))}
              </Picker>
            </View>
          </View>
          <Pressable style={styles.btn} onPress={submit}>
            <Text style={styles.btnText}>{t('subscription.addButton')}</Text>
            <Feather
              name="save"
              size={20}
              color="#FFC554"
              style={{ marginLeft: 0, left: 20 }}
            />
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.label}>{children}</Text>
);

const Input = (props: any) => (
  <TextInput placeholderTextColor="#ddd" style={styles.input} {...props} />
);

interface PickerBoxProps {
  selectedValue: string;
  onValueChange: (value: string | number) => void;
  items: { label: string; value: string }[];
}

const PickerBox = ({ selectedValue, onValueChange, items }: PickerBoxProps) => (
  <View style={styles.pickerWrapper}>
    <Picker
      selectedValue={selectedValue}
      onValueChange={onValueChange}
      style={styles.picker}
      dropdownIconColor="#fff"
    >
      {items.map((item) => (
        <Picker.Item
          key={item.value}
          label={item.label}
          value={item.value}
          color="#000"
        />
      ))}
    </Picker>
  </View>
);

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    backgroundColor: "#f4c76ddc",
  },
  /* ----- HEADER ----- */
  header: {
    backgroundColor: "#000031",
    height: 210,
    borderBottomLeftRadius: 45,
    borderBottomRightRadius: 45,
    justifyContent: "flex-end",
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  homeBtn: {
    position: "absolute",
    top: 48,
    left: 35,
  },
  headerTitle: {
    fontFamily: "Tajawal",
    fontSize: 32,
    color: "#FFC554",
    textAlign: "center",
    top: -20,
  },
  /* ----- FORM ----- */
  formContainer: {
    paddingHorizontal: 20,
    paddingTop: 70,
    top: -60
  },
  label: {
    fontFamily: "Tajawal",
    color: "#C55328",
    marginTop: 12,
    marginBottom: 6,
    fontSize: 20,
  },
  input: {
    backgroundColor: "#AA6C52",
    borderRadius: 22,
    paddingHorizontal: 38,
    paddingVertical: 20,
    fontFamily: "Tajawal",
    fontSize: 16,
    color: "#fff",
  },
  inputText: {
    fontFamily: "Tajawal",
    fontSize: 16,
    color: "#fff",
  },
  pickerWrapper: {
    backgroundColor: "#C55328",
    borderRadius: 22,
    paddingHorizontal: 10,
    justifyContent: "center",
    height: 60,
    overflow: "hidden",
  },
  picker: {
    height: 60,
    width: "100%",
    color: "#fff",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  priceInput: {
    flex: 1,
    backgroundColor: "#AA6C52",
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingVertical: 20,
    fontFamily: "Tajawal",
    fontSize: 16,
    color: "#fff",
  },
  currencyPickerSmall: {
    backgroundColor: "#C55328",
    borderRadius: 22,
    justifyContent: "center",
    overflow: "hidden",
    width: 100,
    height: 60,
  },
  currencyPickerStyle: {
    height: 60,
    width: 100,
    color: "#fff",
  },
  btn: {
    marginTop: 30,
    backgroundColor: "#000031",
    paddingVertical: 24,
    borderRadius: 22,
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  btnText: {
    fontFamily: "Tajawal",
    fontSize: 28,
    color: "#FFC554",
  },
});
