import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import React, { Component, ErrorInfo, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { enableScreens } from "react-native-screens";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import Add_Subscription from "./components/Add_Subscription";
import Calculator from "./components/Calculator";
import CurrencyConverter from "./components/CurrencyConverter";
import CurrencyPicker from "./components/CurrencyPicker";
import HomeScreen from "./components/HomeScreen";
import Loading from "./components/Loading";
import Login from "./components/Login";
import Register from "./components/Register";
import Subscription_list from "./components/Subscription_list";
import Subscription_Details from "./components/Subscription_Details";
import Welcome from "./components/Welcome";
import { SubscriptionsProvider } from "./hooks/useSubscriptions";
import SubscriptionSystem from "./components/SubscriptionSystem";
import { AuthProvider } from "./Context/AuthContext";
import { ToastProvider } from "./components/Toast";
import { StripeProvider } from "@stripe/stripe-react-native";
import { STRIPE_PUBLISHABLE_KEY } from "./util/stripe";

SplashScreen.preventAutoHideAsync();

class ErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <React.Fragment>
          <Text>Something went wrong.</Text>
        </React.Fragment>
      );
    }
    return this.props.children;
  }
}

enableScreens();

type RootStackParamList = {
  Loading: undefined;
  Welcome: undefined;
  HomeScreen: undefined;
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
  Calculator: undefined;
  SubscriptionSystem: undefined;
  CurrencyConverter: undefined;
  CurrencyPicker: { value?: string; onSelect?: (value: string) => void };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [loaded, error] = useFonts({
    Tajawal: require("./assets/Fonts/Tajawal-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  useEffect(() => {
    const setChannel = async () => {
      // Notifications setup
    };
    setChannel();
  }, []);

  if (!loaded && !error) {
    return null;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000031' }}>
      <ErrorBoundary>
        <ToastProvider>
          <AuthProvider>
            <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
              <SubscriptionsProvider>
                <NavigationContainer
                  theme={{
                    dark: true,
                    colors: {
                      primary: '#F4C66D',
                      background: '#000031',
                      card: '#000031',
                      text: '#FFFFFF',
                      border: '#000031',
                      notification: '#F4C66D',
                    },
                    fonts: {
                      regular: { fontFamily: 'System', fontWeight: '400' },
                      medium: { fontFamily: 'System', fontWeight: '500' },
                      bold: { fontFamily: 'System', fontWeight: '700' },
                      heavy: { fontFamily: 'System', fontWeight: '800' },
                    },
                  }}
                >
                  <StatusBar hidden={true} />
                  <Stack.Navigator
                    screenOptions={{
                      headerShown: false,
                      animation: "slide_from_right",
                      gestureEnabled: true,
                      gestureDirection: "horizontal",
                      contentStyle: { backgroundColor: "#000031" },
                    }}
                    initialRouteName="Loading"
                  >
                    <Stack.Screen name="Loading" component={Loading} />
                    <Stack.Screen name="Welcome" component={Welcome} />
                    <Stack.Screen name="HomeScreen" component={HomeScreen} />
                    <Stack.Screen name="Add_Subscription" component={Add_Subscription} />
                    <Stack.Screen name="Login" component={Login} />
                    <Stack.Screen name="Register" component={Register} />
                    <Stack.Screen name="Subscription_list" component={Subscription_list} />
                    <Stack.Screen name="Subscription_Details" component={Subscription_Details} />
                    <Stack.Screen name="Calculator" component={Calculator} />
                    <Stack.Screen name="SubscriptionSystem" component={SubscriptionSystem} />
                    <Stack.Screen name="CurrencyConverter" component={CurrencyConverter} />
                    <Stack.Screen
                      name="CurrencyPicker"
                      children={(props: any) => (
                        <CurrencyPicker
                          {...props}
                          value={props.route.params?.value}
                          onSelect={props.route.params?.onSelect || (() => { })}
                        />
                      )}
                    />
                  </Stack.Navigator>
                </NavigationContainer>
              </SubscriptionsProvider>
            </StripeProvider>
          </AuthProvider>
        </ToastProvider>
      </ErrorBoundary>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
