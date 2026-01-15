import FontAwesome from "@expo/vector-icons/FontAwesome";
import Ionicons from "@expo/vector-icons/Ionicons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import LottieView from "lottie-react-native";
import React, { useEffect } from "react";
import {
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
  Calculator: undefined;
};

type DetailsScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  "HomeScreen"
>;

type Props = {
  navigation: DetailsScreenNavigationProp;
};

SplashScreen.preventAutoHideAsync();

export default function HomeScreen({ navigation }: Props) {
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

  return (
    <View style={styles.container}>
      <Image source={require("../assets/Logo.png")} style={styles.Logo} />
      <Text style={styles.TitleText}>{t('welcome.title')}</Text>
      <Text style={styles.Text}>{t('welcome.subtitle')}</Text>
      <Pressable
        onPress={() => navigation.navigate("Add_Subscription")}
        style={styles.Button1}
      >
        <Text style={styles.ButtonsText}>{t('home.addNew')}</Text>
        <Ionicons
          style={styles.ButtonIcons}
          name="ticket"
          size={24}
          color="black"
        />
      </Pressable>
      <Pressable
        onPress={() => navigation.navigate("Subscription_list")}
        style={styles.Button2}
      >
        <Text style={styles.ButtonsText}>{t('home.subscriptions')}</Text>
        <FontAwesome
          style={styles.ButtonIcons}
          name="calendar-o"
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
    top: -30,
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
    top: 75,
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
    top: 35,
    fontSize: 20,
    fontFamily: "Tajawal",
    lineHeight: 40,
    left: 12,
  },
  Button1: {
    backgroundColor: "#FFC554",
    borderBottomLeftRadius: 50,
    borderTopLeftRadius: 50,
    height: 70,
    width: 200,
    position: "absolute",
    right: 0,
    top: 400,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
  },
  Button2: {
    backgroundColor: "#EE7F63",
    borderBottomLeftRadius: 50,
    borderTopLeftRadius: 50,
    height: 70,
    width: 200,
    position: "absolute",
    right: 0,
    top: 490,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 15,
  },
  animation: {
    width: Dimensions.get("window").width * 0.8,
    height: Dimensions.get("window").width * 0.8,
    top: 200,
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
