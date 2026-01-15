import React, { useState } from "react";
import {
  View,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  Image,
  Platform,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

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
// Removed unused Props type
const CURRENCIES = [
  { code: "SAR", name: "Saudi Riyal", country: "sa" },
  { code: "USD", name: "US Dollar", country: "us" },
  { code: "EUR", name: "Euro", country: "eu" },
  { code: "GBP", name: "British Pound", country: "gb" },
  { code: "JPY", name: "Japanese Yen", country: "jp" },
  { code: "CNY", name: "Chinese Yuan", country: "cn" },
  { code: "AED", name: "Emirati Dirham", country: "ae" },
  { code: "QAR", name: "Qatari Riyal", country: "qa" },
  { code: "KWD", name: "Kuwaiti Dinar", country: "kw" },
  { code: "OMR", name: "Omani Rial", country: "om" },
  { code: "BHD", name: "Bahraini Dinar", country: "bh" },
  { code: "INR", name: "Indian Rupee", country: "in" },
  { code: "TRY", name: "Turkish Lira", country: "tr" },
  { code: "CAD", name: "Canadian Dollar", country: "ca" },
  { code: "AUD", name: "Australian Dollar", country: "au" },
  { code: "CHF", name: "Swiss Franc", country: "ch" },
];

type Currency = {
  code: string;
  flag: string;
  name: string;
  country: string;
};

type CurrencyPickerProps = {
  value: Currency;
  onSelect: (currency: Currency) => void;
};

interface CurrencyPickerComponentProps extends CurrencyPickerProps {
  navigation: DetailsScreenNavigationProp;
}

export default function CurrencyPicker({
  value,
  onSelect,
  navigation,
}: CurrencyPickerComponentProps) {
  const [q, setQ] = useState<string>("");

  // Helper function to get flag emoji from country code
  function getFlagEmoji(countryCode: string): string {
    return countryCode
      .toUpperCase()
      .replace(/./g, (char) =>
        String.fromCodePoint(127397 + char.charCodeAt(0))
      );
  }

  const data: Currency[] = CURRENCIES.filter(
    (c) =>
      c.code.toLowerCase().includes(q.toLowerCase()) ||
      c.name.toLowerCase().includes(q.toLowerCase())
  ).map((c) => ({
    code: c.code,
    name: c.name,
    flag: getFlagEmoji(c.country),
    country: c.country,
  }));

  function setQuery(text: string): void {
    setQ(text);
  }

  // Move styles declaration above the return statement
  const styles = StyleSheet.create({
    card: {
      borderWidth: 1,
      borderRadius: 10,
      marginBottom: 16,
      maxHeight: 250,
      backgroundColor: "#000031",
      padding: 8,
      width: 370,
      top: 13,
    },
    search: {
      padding: 10,
      borderBottomWidth: 0.5,
      color: "#FFE3AC",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      padding: 12,
    },
    active: {
      backgroundColor: "#000031",
    },
    flag: {
      width: 28,
      height: 20,
      marginRight: 8,
    },
    labelBox: {
      flexDirection: "column",
      justifyContent: "center",
      backgroundColor: "#000031",
      flex: 1,
    },
    code: {
      fontWeight: "700",
      width: 370,
      color: "#FFCF71",
    },
    name: {
      flex: 1,
      color: "#FFE3AC",
      width: 330,
    },
  });

  return (
    <View style={styles.card}>
      <TextInput
        style={styles.search}
        placeholder="ابحث عن العملة…"
        placeholderTextColor="#888"
        value={q}
        onChangeText={setQuery}
        clearButtonMode="while-editing"
      />
      <FlatList
        data={data}
        keyExtractor={(item) => item.code}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable
            android_ripple={{ color: "#eaeaea" }}
            style={({ pressed }) => [
              styles.row,
              item.code === value.code && styles.active,
              pressed && Platform.OS === "ios" && { opacity: 0.7 },
            ]}
            onPress={() => onSelect(item)}
          >
            <Image
              source={{ uri: `https://flagcdn.com/w40/${item.country}.png` }}
              style={styles.flag}
            />
            <View style={styles.labelBox}>
              <Text style={styles.code}>{item.code}</Text>
              <Text style={styles.name}>{item.name}</Text>
            </View>
          </Pressable>
        )}
        style={{ marginTop: 12 }}
      />
    </View>
  );
}
