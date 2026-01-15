import FontAwesome from "@expo/vector-icons/FontAwesome";
import Ionicons from "@expo/vector-icons/Ionicons";
import LottieView from "lottie-react-native";
import React from "react";
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { t } from "../i18n/i18n";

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
  "Welcome"
>;
type Props = {
  navigation: DetailsScreenNavigationProp;
};

export default function Welcome({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Image source={require("../assets/Logo.png")} style={styles.Logo} />
      <Text style={styles.TitleText}>{t('welcome.title')}</Text>
      <Text style={styles.Text}>{t('welcome.subtitle')}</Text>
      <Pressable
        onPress={() => navigation.navigate("Register")}
        style={styles.Button1}
      >
        <Text style={styles.ButtonsText}>{t('auth.register')}</Text>
        <Ionicons
          style={styles.ButtonIcons}
          name="person-add-sharp"
          size={24}
          color="black"
        />
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate("Login")}
        style={styles.Button2}
      >
        <Text style={styles.ButtonsText}>{t('auth.login')}</Text>
        <Ionicons
          style={styles.ButtonIcons}
          name="lock-closed"
          size={24}
          color="black"
        />
      </Pressable>
      <LottieView
        source={require("../assets/Animations/file.json")}
        autoPlay={true}
        loop={true}
        style={styles.animation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000031",
    justifyContent: "center",
    alignItems: "center",
  },
  Logo: {
    width: 400,
    height: 400,
    resizeMode: "contain",
    top: 10,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    left: 25,
    right: 0,
    bottom: 0,
  },
  TitleText: {
    padding: 5,
    margin: 15,
    justifyContent: "center",
    alignItems: "center",
    color: "#DFD9C9",
    textAlign: "center",
    top: 102,
    fontSize: 30,
    fontFamily: "Tajawal",
    lineHeight: 40,
    left: 12,
  },
  Text: {
    padding: 5,
    margin: 15,
    justifyContent: "center",
    alignItems: "center",
    color: "#DFD9C9",
    textAlign: "center",
    top: 70,
    fontSize: 20,
    fontFamily: "Tajawal",
    lineHeight: 40,
    left: 12,
  },
  Button1: {
    backgroundColor: "#FFC554",
    borderRadius: 50,
    height: 70,
    width: 200,
    position: "absolute",
    right: 90,
    top: 440,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
  },
  Button2: {
    backgroundColor: "#EE7F63",
    borderRadius: 50,
    height: 70,
    width: 200,
    position: "absolute",
    right: 90,
    top: 530,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
  },
  animation: {
    width: Dimensions.get("window").width * 0.8,
    height: Dimensions.get("window").width * 0.8,
    top: 210,
  },
  ButtonsText: {
    color: "#000",
    fontSize: 20,
    fontFamily: "Tajawal",
    marginLeft: 10,
  },
  ButtonIcons: {
    marginRight: 1,
  },
});
