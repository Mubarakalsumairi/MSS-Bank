import { useTheme } from "@/context/ThemeContext";
import { Theme } from "@/data/styling/colors";
import { Ionicons } from "@expo/vector-icons";
//import { HeaderShownContext } from "@react-navigation/elements";
import { Stack, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function WelcomeScreen() {
  const { theme, isDarkMode } = useTheme();
  const styles = createStyles(theme, isDarkMode);
  const router = useRouter();

  const handlePress = () => {
    router.push("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style={isDarkMode ? "light" : "dark"} />

      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Ionicons name="business" size={60} color="#FFFFFF" />
        </View>

        <Text style={styles.appName}>MSS Bank</Text>

        <Text style={styles.welcomeText}>Welcome</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handlePress}>
        <Text style={styles.buttonText}>Click here</Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (theme: Theme, isDarkMode: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? "#0F172A" : "#F0F4FF",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 100,
      paddingHorizontal: 30,
    },
    content: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    logoContainer: {
      width: 120,
      height: 120,
      borderRadius: 30,
      backgroundColor: theme.primary,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 30,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 10,
    },
    appName: {
      fontSize: 36,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 10,
    },
    welcomeText: {
      fontSize: 24,
      color: theme.primary,
      fontWeight: "500",
    },
    button: {
      backgroundColor: theme.primary,
      paddingVertical: 16,
      paddingHorizontal: 60,
      borderRadius: 50,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 8,
    },
    buttonText: {
      color: "#FFFFFF",
      fontSize: 18,
      fontWeight: "bold",
    },
  });
