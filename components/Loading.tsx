import { StyleSheet, View, Dimensions } from "react-native";
import React, { useEffect } from "react";
import LottieView from "lottie-react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useIsFocused } from "@react-navigation/native";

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

export default function Loading({ navigation }: Props) {
  const isFocused = useIsFocused();

  useEffect(() => {
    // Wait for navigation to be ready and component to be focused
    if (!isFocused) return;

    const timer = setTimeout(() => {
      try {
        navigation.navigate("Welcome");
      } catch (error) {
        console.error("Navigation error:", error);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isFocused, navigation]);

  return (
    <View style={styles.container}>
      <LottieView
        source={require("../assets/Animations/Load.json")}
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
  animation: {
    width: Dimensions.get("window").width * 0.8,
    height: Dimensions.get("window").width * 0.8,
  },
});