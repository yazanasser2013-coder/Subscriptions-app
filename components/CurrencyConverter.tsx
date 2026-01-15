import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Pressable,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import CurrencyPicker from "../components/CurrencyPicker";
import { convert } from "../util/currency";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { getMultiFactorResolver } from "firebase/auth";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { ScrollView } from "react-native";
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

type DetailsScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "HomeScreen"
>;
type Props = {
  navigation: DetailsScreenNavigationProp;
};

const TARGETS = [
  "SAR",
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "CNY",
  "AED",
  "QAR",
  "KWD",
  "OMR",
  "BHD",
  "INR",
  "TRY",
  "CAD",
  "AUD",
  "CHF",
];
export default function CurrencyConverter({ navigation }: Props) {
  const [loaded, error] = useFonts({
    Tajawal: require("../assets/Fonts/Tajawal-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }
  const [base, setBase] = useState({
    code: "SAR",
    flag: "🇸🇦",
    name: "Saudi Riyal",
    country: "Saudi Arabia",
  });
  const [amount, setAmount] = useState("1");
  interface Rate {
    code: string;
    value: number;
  }

  const [rates, setRates] = useState<Rate[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const num = parseFloat(amount) || 0;
    if (!num) return;

    convert(
      num,
      base.code,
      TARGETS.filter((c) => c !== base.code)
    ).then((data) => {
      setRates((prev) =>
        prev
          ? prev.map((item) =>
            item.code === base.code
              ? { ...item, value: num }
              : { ...item, value: +data[item.code]?.toFixed(2) || 0 }
          )
          : null
      );
    });
  }, [amount, base]);
  useEffect(() => {
    const num = parseFloat(amount) || 0;
    if (!num) return setRates(null);

    (async () => {
      setLoading(true);
      try {
        const data = await convert(
          num,
          base.code,
          TARGETS.filter((c) => c !== base.code)
        );
        setRates(
          Object.entries(data).map(([code, value]) => ({ code, value }))
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [amount, base]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <Pressable
          style={styles.homeBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFC554" />
        </Pressable>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('currency.title')}</Text>
        </View>
        <CurrencyPicker
          value={base}
          onSelect={setBase}
          navigation={navigation}
        />
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={amount}
          onChangeText={(v) => setAmount(v.replace(/[^0-9.]/g, ""))}
          placeholder={t('currency.amount')}
          placeholderTextColor="#888"
        />
        {loading && <ActivityIndicator style={{ marginTop: 12 }} />}
        {rates && (
          <FlatList
            data={rates}
            keyExtractor={(item) => item.code}
            numColumns={3}
            extraData={rates}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.cardCode}>{item.code}</Text>
                <Text style={styles.cardValue}>{item.value}</Text>
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFC554",
    justifyContent: "center",
    alignItems: "center",
  },
  homeBtn: {
    position: "absolute",
    top: 48,
    left: 35,
    zIndex: 10000000,
  },
  header: {
    backgroundColor: "#000031",
    top: -1,
    width: 411.5,
    height: 200,
    borderBottomLeftRadius: 45,
    borderBottomRightRadius: 45,
    justifyContent: "flex-end",
    paddingBottom: 24,
    paddingHorizontal: 24,
    zIndex: 100,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 16,
    paddingVertical: Platform.OS === "ios" ? 14 : 15,
    paddingHorizontal: 64,
    fontSize: 18,
    backgroundColor: "#000031",
    textAlign: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 20,
    top: 8,
    color: "#FFCF71",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: "#ccc",
  },
  code: {
    fontSize: 18,
    fontWeight: "600",
  },
  value: {
    fontSize: 18,
    color: "#0a84ff",
  },
  headerTitle: {
    fontFamily: "Tajawal",
    fontSize: 32,
    color: "#FFC554",
    textAlign: "center",
    top: -12,
  },
  card: {
    width: "32%",
    backgroundColor: "#000031",
    borderRadius: 16,
    paddingVertical: 6,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 4,
    margin: 2,
  },
  cardCode: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFC554",
  },
  cardValue: {
    fontSize: 16,
    marginTop: 6,
    color: "#FFE3AC",
  },
});
