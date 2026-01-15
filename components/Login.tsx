import { createContext, useContext, useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { login } from "../util/auth";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import LottieView from "lottie-react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { loginWithGoogle } from "../util/auth";
import { useToast } from "./Toast";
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
  "HomeScreen"
>;

type Props = {
  navigation: DetailsScreenNavigationProp;
};

const AuthContext = createContext({
  token: "",
  isAuthenticated: false,
  authenticate: (token: string) => { },
  logout: () => { },
});

function AuthContextProvider({ children }: { children: React.ReactNode }) {
  const [loaded, error] = useFonts({
    Tajawal: require("../assets/Fonts/Tajawal-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) return null;

  const [authToken, setAuthToken] = useState<string | null>(null);

  function authenticate(token: string) {
    setAuthToken(token);
    AsyncStorage.setItem("token", token);
  }

  function logout() {
    setAuthToken(null);
    AsyncStorage.removeItem("token");
  }

  const value = {
    token: authToken ?? "",
    isAuthenticated: !!authToken,
    authenticate,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function Input({
  label,
  keyboardType,
  secure,
  onUpdateValue,
  value,
  isInvalid,
}: {
  label: string;
  keyboardType?: any;
  secure?: boolean;
  onUpdateValue: (text: string) => void;
  value: string;
  isInvalid: boolean;
}) {
  return (
    <View style={styles.inputContainer}>
      <Text style={[styles.label, isInvalid && styles.labelInvalid]}>
        {label}
      </Text>
      <TextInput
        style={[styles.input, isInvalid && styles.inputInvalid]}
        keyboardType={keyboardType}
        secureTextEntry={secure}
        onChangeText={onUpdateValue}
        value={value}
        textAlign="center"
      />
    </View>
  );
}

export default function LoginScreen({ navigation }: Props) {
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const authCtx = useContext(AuthContext);
  const { showError, showWarning } = useToast();

  const [credentialsInvalid, setCredentialsInvalid] = useState({
    email: false,
    password: false,
  });

  const [enteredEmail, setEnteredEmail] = useState("");
  const [enteredPassword, setEnteredPassword] = useState("");

  const { email: emailIsInvalid, password: passwordIsInvalid } =
    credentialsInvalid;

  function updateInputValueHandler(inputType: string, enteredValue: string) {
    if (inputType === "email") setEnteredEmail(enteredValue);
    else if (inputType === "password") setEnteredPassword(enteredValue);
  }

  async function submitHandler() {
    const credentials = {
      email: enteredEmail.trim(),
      password: enteredPassword.trim(),
    };

    const emailIsValid = credentials.email.includes("@");
    const passwordIsValid = credentials.password.length > 6;

    if (!emailIsValid || !passwordIsValid) {
      showWarning(t('auth.inputErrorMessage'), t('auth.inputError'));
      setCredentialsInvalid({
        email: !emailIsValid,
        password: !passwordIsValid,
      });
      return;
    }

    setIsAuthenticating(true);
    try {
      const token = await login(credentials.email, credentials.password);
      authCtx.authenticate(token);
      navigation.navigate("HomeScreen");
    } catch (error) {
      showError(t('auth.loginErrorMessage'), t('auth.loginError'));
      setIsAuthenticating(false);
    }
  }

  function switchAuthModeHandler() {
    navigation.navigate("Register");
  }

  if (isAuthenticating) {
    return (
      <View style={styles.rootContainer}>
        <Text style={styles.message}>{t('auth.loginLoading')}</Text>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <MaterialIcons name="arrow-back" size={24} color="white" />
        </Pressable>

        <LottieView
          source={require("../assets/Animations/Lock.json")}
          autoPlay={true}
          loop={true}
          style={styles.animation}
        />

        <View style={styles.form}>
          <Input
            label={t('auth.email')}
            onUpdateValue={(value) => updateInputValueHandler("email", value)}
            value={enteredEmail}
            keyboardType="email-address"
            isInvalid={emailIsInvalid}
          />
          <Input
            label={t('auth.password')}
            onUpdateValue={(value) =>
              updateInputValueHandler("password", value)
            }
            secure={true}
            value={enteredPassword}
            isInvalid={passwordIsInvalid}
          />

          <Pressable onPress={submitHandler}>
            <Text style={styles.buttons}>{t('auth.login')}</Text>
          </Pressable>

          <Pressable onPress={switchAuthModeHandler}>
            <Text style={styles.button2}>{t('auth.noAccount')}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000031",
  },
  scroll: {
    alignItems: "center",
    justifyContent: "center",
    flexGrow: 1,
    paddingVertical: 30,
  },
  form: {
    width: "90%",
    justifyContent: "center",
    gap: 16,
    flex: 1,
  },
  inputContainer: {
    height: 70,
    justifyContent: "center",
  },
  input: {
    backgroundColor: "#F4C66D",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  label: {
    color: "#EE7F63",
    marginBottom: 6,
    fontFamily: "Tajawal",
  },
  labelInvalid: {
    color: "#f37c13",
  },
  inputInvalid: {
    backgroundColor: "#f9c0aa",
  },
  buttons: {
    textAlign: "center",
    fontFamily: "Tajawal",
    marginTop: 30,
    fontSize: 20,
    backgroundColor: "#EE7F63",
    borderRadius: 20,
    padding: 10,
    color: "#fff",
  },
  button2: {
    textAlign: "center",
    fontFamily: "Tajawal",
    marginTop: 20,
    fontSize: 16,
    color: "#ccc",
  },
  rootContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  message: {
    fontSize: 16,
    marginBottom: 12,
    color: "#fff",
  },
  back: {
    position: "absolute",
    top: 50,
    left: 30,
    zIndex: 100,
  },
  animation: {
    width: Dimensions.get("window").width * 0.6,
    height: Dimensions.get("window").width * 0.6,
    top: 100,
  },
});
