import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Image,
  Modal,
  FlatList,
  TextInput,
  ActivityIndicator,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Feather } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { t } from "../i18n/i18n";
import { convert } from "../util/currency";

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

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, "HomeScreen">;
};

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

// Quick access currencies for bottom row
const QUICK_CURRENCIES = ["SAR", "USD", "EUR", "GBP"];

const BUTTONS = [
  ["C", "CE", "⌫", "÷"],
  ["7", "8", "9", "×"],
  ["4", "5", "6", "−"],
  ["1", "2", "3", "+"],
  ["+/-", "0", ".", "="],
];

type Currency = {
  code: string;
  name: string;
  country: string;
};

function getFlagEmoji(countryCode: string): string {
  return countryCode
    .toUpperCase()
    .replace(/./g, (char) =>
      String.fromCodePoint(127397 + char.charCodeAt(0))
    );
}

export default function Calculator({ navigation }: Props) {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");
  const [fromCurrency, setFromCurrency] = useState<Currency>(CURRENCIES[0]); // SAR
  const [toCurrency, setToCurrency] = useState<Currency>(CURRENCIES[1]); // USD
  const [convertedValue, setConvertedValue] = useState<string>("0.00");
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isConverting, setIsConverting] = useState(false);

  // Convert result when expression or currencies change (real-time)
  useEffect(() => {
    const convertCurrency = async () => {
      // Try to evaluate the current expression
      let numResult = 0;
      if (expr) {
        try {
          numResult = evaluateExpression(expr);
          if (isNaN(numResult) || !isFinite(numResult)) {
            numResult = 0;
          }
        } catch {
          // Expression not complete yet, try to parse as just a number
          const parsed = parseFloat(expr);
          if (!isNaN(parsed)) {
            numResult = parsed;
          }
        }
      }

      // Update result display in real-time
      if (numResult !== 0) {
        setResult(formatNumber(numResult));
      } else if (!expr) {
        setResult("0");
      }

      // Convert currency
      if (numResult === 0) {
        setConvertedValue("0.00");
        return;
      }

      setIsConverting(true);
      try {
        const converted = await convert(numResult, fromCurrency.code, [toCurrency.code]);
        if (converted[toCurrency.code]) {
          setConvertedValue(converted[toCurrency.code].toFixed(2));
        }
      } catch (error) {
        setConvertedValue("--");
      } finally {
        setIsConverting(false);
      }
    };

    // Instant conversion - no delay
    convertCurrency();
  }, [expr, fromCurrency, toCurrency]);

  const handlePress = (key: string) => {
    if (key === "C" || key === "CE") {
      setExpr("");
      setResult("0");
      return;
    }
    if (key === "⌫") {
      setExpr(expr.slice(0, -1));
      return;
    }
    if (key === "=") {
      // Still allow = to finalize, but conversion already happens live
      evaluateExpr();
      return;
    }

    const map: Record<string, string> = {
      "÷": "/",
      "×": "*",
      "−": "-",
      "+": "+",
      "+/-": "-",
    };

    setExpr(expr + (map[key] || key));
  };

  const handleQuickCurrency = (code: string) => {
    const currency = CURRENCIES.find(c => c.code === code);
    if (currency) {
      setToCurrency(currency);
    }
  };

  const evaluateExpr = () => {
    if (!expr) return;
    try {
      const val = evaluateExpression(expr);
      setResult(formatNumber(val));
    } catch {
      setResult(t("common.error"));
    }
  };

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const filteredCurrencies = CURRENCIES.filter(
    (c) =>
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const CurrencyPickerModal = ({
    visible,
    onClose,
    onSelect,
    selectedCode,
  }: {
    visible: boolean;
    onClose: () => void;
    onSelect: (currency: Currency) => void;
    selectedCode: string;
  }) => (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{t("currency.select") || "Select Currency"}</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={24} color="#FFC554" />
            </Pressable>
          </View>
          <TextInput
            style={styles.searchInput}
            placeholder={t("currency.search") || "Search currency..."}
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <FlatList
            data={filteredCurrencies}
            keyExtractor={(item) => item.code}
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.currencyRow,
                  item.code === selectedCode && styles.currencyRowActive,
                ]}
                onPress={() => {
                  onSelect(item);
                  onClose();
                  setSearchQuery("");
                }}
              >
                <Image
                  source={{ uri: `https://flagcdn.com/w40/${item.country}.png` }}
                  style={styles.flag}
                />
                <View style={styles.currencyInfo}>
                  <Text style={styles.currencyCode}>{item.code}</Text>
                  <Text style={styles.currencyName}>({item.name})</Text>
                </View>
              </Pressable>
            )}
          />
        </View>
      </View>
    </Modal>
  );

  const Btn = ({ label }: { label: string }) => (
    <Pressable
      onPress={() => handlePress(label)}
      style={({ pressed }) => [
        styles.btn,
        label === "=" && styles.equalsBtn,
        pressed && styles.pressed,
      ]}
    >
      {label === "⌫" ? (
        <Ionicons name="backspace-outline" size={24} color="#FFC554" />
      ) : (
        <Text
          style={[
            styles.btnText,
            (label === "÷" || label === "×" || label === "−" || label === "+") &&
            styles.operatorText,
            label === "=" && styles.equalsBtnText,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={28} color="#FFC554" />
      </Pressable>

      {/* Display Section */}
      <View style={styles.displaySection}>
        <Text style={styles.result}>{result}</Text>
        <View style={styles.convertedSection}>
          {isConverting ? (
            <ActivityIndicator size="small" color="#FFC554" />
          ) : (
            <>
              <Text style={styles.convertedValue}>{convertedValue}</Text>
              <Text style={styles.convertedLabel}>
                {`${fromCurrency.code} to ${toCurrency.code}: ${convertedValue}`}
              </Text>
            </>
          )}
        </View>
      </View>

      {/* Currency Selector Section */}
      <View style={styles.currencySection}>
        <Pressable
          style={styles.currencySelector}
          onPress={() => setShowFromPicker(true)}
        >
          <Image
            source={{ uri: `https://flagcdn.com/w40/${fromCurrency.country}.png` }}
            style={styles.selectorFlag}
          />
          <Text style={styles.selectorText}>
            {`${fromCurrency.code} (${fromCurrency.name})`}
          </Text>
          <Ionicons name="chevron-forward" size={20} color="#888" />
        </Pressable>

        <Pressable style={styles.swapBtn} onPress={swapCurrencies}>
          <Text style={styles.swapText}>Swap</Text>
        </Pressable>

        <Pressable
          style={styles.currencySelector}
          onPress={() => setShowToPicker(true)}
        >
          <Image
            source={{ uri: `https://flagcdn.com/w40/${toCurrency.country}.png` }}
            style={styles.selectorFlag}
          />
          <Text style={styles.selectorText}>
            {`${toCurrency.code} (${toCurrency.name})`}
          </Text>
          <View style={styles.selectorRight}>
            <Feather name="repeat" size={18} color="#888" />
            <Ionicons name="chevron-forward" size={20} color="#888" />
          </View>
        </Pressable>
      </View>

      {/* Calculator Buttons */}
      <View style={styles.grid}>
        {BUTTONS.map((row, i) => (
          <View key={i} style={styles.row}>
            {row.map((label) => (
              <Btn key={label} label={label} />
            ))}
          </View>
        ))}
        {/* Quick Currency Row */}
        <View style={styles.row}>
          {QUICK_CURRENCIES.map((code) => (
            <Pressable
              key={code}
              onPress={() => handleQuickCurrency(code)}
              style={({ pressed }) => [
                styles.btn,
                toCurrency.code === code && styles.activeCurrencyBtn,
                pressed && styles.pressed,
              ]}
            >
              <Text
                style={[
                  styles.btnText,
                  toCurrency.code === code && styles.activeCurrencyText,
                ]}
              >
                {code}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Currency Picker Modals */}
      <CurrencyPickerModal
        visible={showFromPicker}
        onClose={() => setShowFromPicker(false)}
        onSelect={setFromCurrency}
        selectedCode={fromCurrency.code}
      />
      <CurrencyPickerModal
        visible={showToPicker}
        onClose={() => setShowToPicker(false)}
        onSelect={setToCurrency}
        selectedCode={toCurrency.code}
      />
    </View>
  );
}

function formatNumber(n: number): string {
  if (isNaN(n) || !isFinite(n)) return "Error";
  const s = n.toString();
  return s.length > 12 ? n.toExponential(6) : s;
}

function evaluateExpression(expr: string): number {
  let js = expr;
  js = js
    .replace(/\^/g, "**")
    .replace(/([0-9.]+)%/g, "($1/100)")
    .replace(/\s+/g, "");
  return Function(`return ${js}`)();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0A0A2E",
    paddingTop: 40,
  },
  backBtn: {
    position: "absolute",
    top: 50,
    left: 16,
    zIndex: 10,
    padding: 8,
  },
  displaySection: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: "flex-end",
  },
  expr: {
    fontSize: 36,
    color: "#FFC554",
    fontWeight: "300",
    letterSpacing: 2,
  },
  result: {
    fontSize: 56,
    color: "#FFC554",
    fontWeight: "bold",
    marginTop: 4,
  },
  convertedSection: {
    alignItems: "flex-end",
    marginTop: 4,
  },
  convertedValue: {
    fontSize: 22,
    color: "#FFC554",
    opacity: 0.8,
  },
  convertedLabel: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  currencySection: {
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  currencySelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#12123E",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#2A2A5A",
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 2,
  },
  selectorFlag: {
    width: 28,
    height: 20,
    marginRight: 12,
    borderRadius: 2,
  },
  selectorText: {
    flex: 1,
    fontSize: 16,
    color: "#fff",
  },
  selectorRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  swapBtn: {
    alignSelf: "center",
    backgroundColor: "#1E1E4A",
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 12,
    marginVertical: 2,
  },
  swapText: {
    color: "#888",
    fontSize: 12,
  },
  grid: {
    flex: 1,
    paddingHorizontal: 6,
    paddingBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 2,
  },
  btn: {
    flex: 1,
    aspectRatio: 1.3,
    margin: 3,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#12123E",
    borderWidth: 1,
    borderColor: "#2A2A5A",
  },
  equalsBtn: {
    backgroundColor: "#FFC554",
  },
  equalsBtnText: {
    color: "#12123E",
    fontSize: 24,
    fontWeight: "bold",
  },
  activeCurrencyBtn: {
    backgroundColor: "#2A2A5A",
    borderColor: "#FFC554",
  },
  btnText: {
    fontSize: 20,
    color: "#FFC554",
    fontWeight: "500",
  },
  operatorText: {
    color: "#FFC554",
    fontSize: 22,
  },
  activeCurrencyText: {
    color: "#FFC554",
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#0A0A2E",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 16,
    paddingHorizontal: 16,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFC554",
  },
  searchInput: {
    backgroundColor: "#12123E",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: "#fff",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#2A2A5A",
  },
  currencyRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#1E1E4A",
  },
  currencyRowActive: {
    backgroundColor: "#1E1E4A",
  },
  flag: {
    width: 32,
    height: 22,
    marginRight: 12,
    borderRadius: 2,
  },
  currencyInfo: {
    flexDirection: "row",
    flex: 1,
    alignItems: "center",
  },
  currencyCode: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FFC554",
    marginRight: 8,
  },
  currencyName: {
    fontSize: 14,
    color: "#888",
  },
});
