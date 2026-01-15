import { createContext, useContext, useState, useEffect } from "react";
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
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createUser } from "../util/auth";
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

export default function RegisterScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const authCtx = useContext(AuthContext);
  const { showError, showWarning } = useToast();

  const [credentialsInvalid, setCredentialsInvalid] = useState({
    email: false,
    password: false,
    confirmEmail: false,
    confirmPassword: false,
  });

  const [enteredEmail, setEnteredEmail] = useState("");
  const [enteredConfirmEmail, setEnteredConfirmEmail] = useState("");
  const [enteredPassword, setEnteredPassword] = useState("");
  const [enteredConfirmPassword, setEnteredConfirmPassword] = useState("");

  const {
    email: emailIsInvalid,
    confirmEmail: emailsDontMatch,
    password: passwordIsInvalid,
    confirmPassword: passwordsDontMatch,
  } = credentialsInvalid;

  function updateInputValueHandler(inputType: string, enteredValue: string) {
    switch (inputType) {
      case "email":
        setEnteredEmail(enteredValue);
        break;
      case "confirmEmail":
        setEnteredConfirmEmail(enteredValue);
        break;
      case "password":
        setEnteredPassword(enteredValue);
        break;
      case "confirmPassword":
        setEnteredConfirmPassword(enteredValue);
        break;
    }
  }

  async function submitHandler() {
    const credentials = {
      email: enteredEmail.trim(),
      confirmEmail: enteredConfirmEmail.trim(),
      password: enteredPassword.trim(),
      confirmPassword: enteredConfirmPassword.trim(),
    };

    const emailIsValid = credentials.email.includes("@");
    const passwordIsValid = credentials.password.length > 6;
    const emailsAreEqual = credentials.email === credentials.confirmEmail;
    const passwordsAreEqual =
      credentials.password === credentials.confirmPassword;

    if (
      !emailIsValid ||
      !passwordIsValid ||
      !emailsAreEqual ||
      !passwordsAreEqual
    ) {
      showWarning(t('auth.checkData'), t('common.error'));
      setCredentialsInvalid({
        email: !emailIsValid,
        confirmEmail: !emailIsValid || !emailsAreEqual,
        password: !passwordIsValid,
        confirmPassword: !passwordIsValid || !passwordsAreEqual,
      });
      return;
    }

    setIsAuthenticating(true);
    try {
      const token = await createUser(credentials.email, credentials.password);
      authCtx.authenticate(token);
      navigation.navigate("HomeScreen");
    } catch (error) {
      showError(t('auth.registerErrorMessage'), t('auth.registerError'));
      setIsAuthenticating(false);
    }
  }

  function switchAuthModeHandler() {
    navigation.replace("Login");
  }

  if (isAuthenticating) {
    return (
      <View style={styles.rootContainer}>
        <Text style={styles.message}>{t('auth.registerLoading')}</Text>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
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
            label={t('auth.confirmEmail')}
            onUpdateValue={(value) =>
              updateInputValueHandler("confirmEmail", value)
            }
            value={enteredConfirmEmail}
            keyboardType="email-address"
            isInvalid={emailsDontMatch}
          />
          <Input
            label={t('auth.password')}
            onUpdateValue={(value) => updateInputValueHandler("password", value)}
            secure={true}
            value={enteredPassword}
            isInvalid={passwordIsInvalid}
          />
          <Input
            label={t('auth.confirmPassword')}
            onUpdateValue={(value) =>
              updateInputValueHandler("confirmPassword", value)
            }
            secure={true}
            value={enteredConfirmPassword}
            isInvalid={passwordsDontMatch}
          />
          <Pressable onPress={submitHandler}>
            <Text style={styles.button}>{t('auth.register')}</Text>
          </Pressable>
        </View>
        <Pressable onPress={switchAuthModeHandler}>
          <Text style={styles.button2}>{t('auth.hasAccount')}</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000031",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  form: {
    flex: 1,
    width: "90%",
    justifyContent: "center",
    gap: 16,
    marginTop: 140,
    alignSelf: "center",
    textAlign: "center",
    top: -50,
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
    top: -25,
  },
  button: {
    textAlign: "center",
    fontFamily: "Tajawal",
    marginTop: 30,
    fontSize: 20,
    backgroundColor: "#EE7F63",
    borderRadius: 20,
    padding: 10,
    color: "#fff",
    top: -15,
  },
  button2: {
    textAlign: "center",
    fontFamily: "Tajawal",
    marginTop: 20,
    fontSize: 16,
    color: "#ccc",
    top: -55,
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
  animation: {
    width: Dimensions.get("window").width * 0.6,
    height: Dimensions.get("window").width * 0.6,
    top: 80,
    alignSelf: "center",
  },
  back: {
    position: "absolute",
    top: 50,
    left: 30,
    zIndex: 100,
  },
});

export { AuthContext, AuthContextProvider };