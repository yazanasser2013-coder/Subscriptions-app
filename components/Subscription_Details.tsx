import React, { useEffect, useState } from "react";
import {
    Pressable,
    StyleSheet,
    Text,
    View,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    ImageBackground
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp } from "@react-navigation/native";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { t } from "../i18n/i18n";
import { useSubscriptionsContext } from "../hooks/useSubscriptions";
import { useToast } from "./Toast";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import { BlurView } from "expo-blur";

SplashScreen.preventAutoHideAsync();

const CURRENCY_OPTIONS = [
    { label: 'SAR', value: 'SAR' },
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' },
    { label: 'GBP', value: 'GBP' },
    { label: 'JPY', value: 'JPY' },
    { label: 'CNY', value: 'CNY' },
    { label: 'AED', value: 'AED' },
    { label: 'QAR', value: 'QAR' },
    { label: 'KWD', value: 'KWD' },
    { label: 'OMR', value: 'OMR' },
    { label: 'BHD', value: 'BHD' },
    { label: 'INR', value: 'INR' },
    { label: 'TRY', value: 'TRY' },
    { label: 'CAD', value: 'CAD' },
    { label: 'AUD', value: 'AUD' },
    { label: 'CHF', value: 'CHF' },
];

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
    "Subscription_Details"
>;

type RoutePropType = RouteProp<RootStackParamList, "Subscription_Details">;

interface Props {
    navigation: NavProp;
    route: RoutePropType;
}

// Currency symbol mapping
const getCurrencySymbol = (code: string): string => {
    const symbols: Record<string, string> = {
        'SAR': '﷼',
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'JPY': '¥',
        'CNY': '¥',
        'AED': 'د.إ',
        'QAR': '﷼',
        'KWD': 'د.ك',
        'OMR': '﷼',
        'BHD': '.د.ب',
        'INR': '₹',
        'TRY': '₺',
        'CAD': '$',
        'AUD': '$',
        'CHF': 'CHF',
    };
    return symbols[code] || code;
};

export default function Subscription_Details({ navigation, route }: Props) {
    const [loaded, error] = useFonts({
        Tajawal: require("../assets/Fonts/Tajawal-Regular.ttf"),
    });

    const { subscription } = route.params;
    const { updateSubscription } = useSubscriptionsContext();
    const { showSuccess, showError } = useToast();

    // Editable state
    const [name, setName] = useState(subscription.name);
    const [price, setPrice] = useState(subscription.price.toString());
    const [plan, setPlan] = useState(subscription.plan);
    const [currency, setCurrency] = useState(subscription.currency);
    const [startDate, setStartDate] = useState(subscription.startDate);
    const [isEditing, setIsEditing] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);

    useEffect(() => {
        if (loaded || error) SplashScreen.hideAsync();
    }, [loaded, error]);

    if (!loaded && !error) return null;

    const handleSave = async () => {
        try {
            await updateSubscription(subscription.id, {
                name,
                price: Number(price),
                plan,
                currency,
                startDate,
            });
            showSuccess(t('common.success'), 'Subscription updated!');
            setIsEditing(false);
        } catch (err) {
            showError(t('common.error'), 'Failed to update subscription');
        }
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(false);
        if (selectedDate) {
            const formatted = format(selectedDate, "yyyy-MM-dd");
            setStartDate(formatted);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        setName(subscription.name);
        setPrice(subscription.price.toString());
        setPlan(subscription.plan);
        setCurrency(subscription.currency);
        setStartDate(subscription.startDate);
    };

    return (
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView style={styles.container} contentContainerStyle={{ flexGrow: 1 }}>
                    {/* Header - Outside blur box */}
                    <View style={styles.header}>
                        <Pressable
                            style={styles.backBtn}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="arrow-back" size={24} color="white" />
                        </Pressable>
                        <Text style={styles.headerText}>Subscription Details</Text>
                    </View>

                    {/* Content wrapper to center blur box */}
                    <View style={styles.contentWrapper}>
                        {/* Blur Box Container */}
                        <View style={styles.blurContainer}>
                            <BlurView intensity={60} tint="dark" style={styles.blurBox}>
                                <View style={styles.content}>
                                    {/* Amount Card - Inner frosted box */}
                                    <View style={styles.amountCard}>
                                        <View style={styles.amountContent}>
                                            <View>
                                                {isEditing ? (
                                                    <View style={styles.amountEditRow}>
                                                        <TextInput
                                                            style={styles.amountInput}
                                                            value={price}
                                                            onChangeText={setPrice}
                                                            keyboardType="numeric"
                                                            placeholderTextColor="#999"
                                                        />
                                                        <View style={styles.currencyPickerSmall}>
                                                            <Picker
                                                                selectedValue={currency}
                                                                onValueChange={(value) => setCurrency(value)}
                                                                style={styles.pickerSmall}
                                                                dropdownIconColor="#fff"
                                                            >
                                                                {CURRENCY_OPTIONS.map((opt) => (
                                                                    <Picker.Item key={opt.value} label={opt.value} value={opt.value} color="#000" />
                                                                ))}
                                                            </Picker>
                                                        </View>
                                                    </View>
                                                ) : (
                                                    <View style={styles.amountTextContainer}><Text style={styles.amountText}>{price}</Text><Text style={styles.currencyText}>{currency}</Text></View>
                                                )}
                                                <Text style={styles.amountLabel}>Total Amount</Text>
                                            </View>
                                            <View style={styles.currencyIcon}>
                                                <Text style={styles.currencySymbol}>{getCurrencySymbol(currency)}</Text>
                                            </View>
                                        </View>
                                    </View>

                                    {/* Info Rows */}
                                    <View style={styles.infoSection}>
                                        {/* Start Date Row */}
                                        <View style={styles.infoRow}>
                                            <View style={styles.infoIcon}>
                                                <Feather name="calendar" size={22} color="#FFFFFF" />
                                            </View>
                                            {isEditing ? (
                                                <TouchableOpacity
                                                    style={styles.infoEditRow}
                                                    onPress={() => setShowDatePicker(true)}
                                                >
                                                    <Text style={styles.infoLabel}>Start Date: </Text>
                                                    <Text style={styles.infoValueEdit}>
                                                        {new Date(startDate).toLocaleDateString()}
                                                    </Text>
                                                </TouchableOpacity>
                                            ) : (
                                                <Text style={styles.infoText}>
                                                    {`Start Date: ${new Date(startDate).toLocaleDateString()}`}
                                                </Text>
                                            )}
                                        </View>

                                        {/* DatePicker Modal */}
                                        {showDatePicker && (
                                            <DateTimePicker
                                                value={startDate ? new Date(startDate) : new Date()}
                                                mode="date"
                                                display="spinner"
                                                onChange={handleDateChange}
                                            />
                                        )}

                                        {/* Frequency Row */}
                                        <View style={styles.infoRow}>
                                            <View style={styles.infoIcon}>
                                                <Feather name="clock" size={22} color="#FFFFFF" />
                                            </View>
                                            {isEditing ? (
                                                <View style={styles.infoEditRow}>
                                                    <Text style={styles.infoLabel}>Frequency: </Text>
                                                    <View style={styles.planPickerContainer}>
                                                        <Picker
                                                            selectedValue={plan}
                                                            onValueChange={(value) => setPlan(value)}
                                                            style={styles.planPicker}
                                                            dropdownIconColor="#fff"
                                                        >
                                                            <Picker.Item label="Monthly" value="monthly" color="#000" />
                                                            <Picker.Item label="Yearly" value="yearly" color="#000" />
                                                        </Picker>
                                                    </View>
                                                </View>
                                            ) : (
                                                <Text style={styles.infoText}>{`Frequency: ${plan}`}</Text>
                                            )}
                                        </View>

                                        {/* Platform Row */}
                                        <View style={styles.infoRow}>
                                            <View style={styles.infoIcon}>
                                                <MaterialIcons name="subscriptions" size={22} color="#FFFFFF" />
                                            </View>
                                            {isEditing ? (
                                                <View style={styles.infoEditRow}>
                                                    <Text style={styles.infoLabel}>Platform: </Text>
                                                    <TextInput
                                                        style={styles.nameInput}
                                                        value={name}
                                                        onChangeText={setName}
                                                        placeholderTextColor="#999"
                                                    />
                                                </View>
                                            ) : (
                                                <Text style={styles.infoText}>{`Platform: ${name}`}</Text>
                                            )}
                                        </View>
                                    </View>

                                    {/* Edit/Save Button */}
                                    <View style={styles.buttonContainer}>
                                        {isEditing ? (
                                            <View style={styles.editButtons}>
                                                <Pressable
                                                    style={[styles.actionBtn, styles.cancelBtn]}
                                                    onPress={handleCancel}
                                                >
                                                    <Text style={styles.btnText}>{t('common.cancel')}</Text>
                                                </Pressable>
                                                <Pressable
                                                    style={[styles.actionBtn, styles.saveBtn]}
                                                    onPress={handleSave}
                                                >
                                                    <Feather name="check" size={20} color="#fff" />
                                                    <Text style={styles.btnText}>{t('common.save')}</Text>
                                                </Pressable>
                                            </View>
                                        ) : (
                                            <Pressable
                                                style={[styles.actionBtn, styles.editBtnStyle]}
                                                onPress={() => setIsEditing(true)}
                                            >
                                                <Feather name="edit-2" size={20} color="#fff" />
                                                <Text style={styles.btnText}>Edit Subscription</Text>
                                            </Pressable>
                                        )}
                                    </View>
                                </View>
                            </BlurView>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
    },
    headerText: {
        fontFamily: "Tajawal",
        fontSize: 22,
        color: "#FFFFFF",
        flex: 1,
        textAlign: "center",
        marginRight: 24,
    },
    backBtn: {
        padding: 8,
    },
    blurContainer: {
        marginHorizontal: 16,
        alignSelf: 'center',
        width: '92%',
    },
    contentWrapper: {
        flex: 1,
        justifyContent: 'flex-start',
        paddingTop: 20,
    },
    blurBox: {
        borderRadius: 28,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.2)",
    },
    content: {
        padding: 20,
    },
    // Amount Card - Inner frosted box
    amountCard: {
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 16,
        padding: 20,
        marginBottom: 30,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.15)",
    },
    amountContent: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    amountTextContainer: {
        flexDirection: "row",
        alignItems: "flex-end",
    },
    amountText: {
        fontFamily: "Tajawal",
        fontSize: 38,
        fontWeight: "bold",
        color: "#FFFFFF",
    },
    currencyText: {
        fontFamily: "Tajawal",
        fontSize: 28,
        fontWeight: "bold",
        color: "#FFFFFF",
        left: 7,
        top: -2,
    },
    amountLabel: {
        fontFamily: "Tajawal",
        fontSize: 16,
        color: "rgba(255, 255, 255, 0.7)",
        marginTop: 4,
    },
    amountEditRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    amountInput: {
        fontFamily: "Tajawal",
        fontSize: 28,
        fontWeight: "bold",
        color: "#FFFFFF",
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 8,
        minWidth: 100,
        borderWidth: 1,
        borderColor: "#EE7F63",
    },
    currencyPickerSmall: {
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 12,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#EE7F63",
        height: 56,
        justifyContent: "center",
    },
    pickerSmall: {
        height: 56,
        width: 100,
        color: "#FFFFFF",
    },
    currencyIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: "rgba(255, 255, 255, 0.15)",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.3)",
    },
    currencySymbol: {
        fontSize: 20,
        color: "#FFFFFF",
        fontWeight: "bold",
    },
    // Info Section
    infoSection: {
        gap: 20,
        marginBottom: 30,
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
    },
    infoIcon: {
        width: 44,
        height: 44,
        borderRadius: 10,
        backgroundColor: "rgba(255, 255, 255, 0.08)",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.15)",
    },
    infoText: {
        fontFamily: "Tajawal",
        fontSize: 17,
        color: "#FFFFFF",
        flex: 1,
    },
    infoEditRow: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    infoLabel: {
        fontFamily: "Tajawal",
        fontSize: 17,
        color: "#FFFFFF",
    },
    infoValueEdit: {
        fontFamily: "Tajawal",
        fontSize: 17,
        color: "#EE7F63",
        textDecorationLine: "underline",
    },
    nameInput: {
        fontFamily: "Tajawal",
        fontSize: 17,
        color: "#FFFFFF",
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 6,
        flex: 1,
        borderWidth: 1,
        borderColor: "#EE7F63",
    },
    planPickerContainer: {
        backgroundColor: "rgba(255, 255, 255, 0.1)",
        borderRadius: 8,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#EE7F63",
        height: 40,
        justifyContent: "center",
    },
    planPicker: {
        height: 70,
        width: 130,
        color: "#FFFFFF",
    },
    // Button Styles
    buttonContainer: {
        alignItems: "center",
        marginTop: 10,
    },
    editButtons: {
        flexDirection: "row",
        gap: 15,
    },
    actionBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 16,
        paddingHorizontal: 36,
        borderRadius: 30,
        gap: 10,
    },
    editBtnStyle: {
        backgroundColor: "#EE7F63",
        minWidth: 250,
        shadowColor: "#EE7F63",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.5,
        shadowRadius: 15,
        elevation: 10,
    },
    saveBtn: {
        backgroundColor: "#4CAF50",
    },
    cancelBtn: {
        backgroundColor: "rgba(255, 255, 255, 0.2)",
    },
    btnText: {
        fontFamily: "Tajawal",
        fontSize: 17,
        color: "#FFFFFF",
        fontWeight: "600",
    },
});
