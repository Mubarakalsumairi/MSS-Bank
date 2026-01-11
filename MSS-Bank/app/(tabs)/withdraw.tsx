import { getYourProfile } from "@/api/auth";
import { WithdrawFromYourAccount } from "@/api/transactions";
import { useTheme } from "@/context/ThemeContext";
import { Theme } from "@/data/styling/colors";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const quickAmounts = [50, 100, 200, 500];

export default function Withdraw() {
  const { theme, isDarkMode } = useTheme();
  const styles = createStyles(theme, isDarkMode);

  const [amount, setAmount] = useState("");
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: getYourProfile,
  });

  const currentBalance = profile?.balance || profile?.data?.balance || 0;

  const { mutate, isPending } = useMutation({
    mutationFn: WithdrawFromYourAccount,
    onSuccess: () => {
      Alert.alert(
        "Success! 💸",
        `$${amount} has been withdrawn from your account.`
      );
      setAmount("");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: (error: any) => {
      Alert.alert(
        "Error",
        error.response?.data?.message || "Withdrawal failed"
      );
    },
  });

  const handleWithdraw = () => {
    const numAmount = parseFloat(amount);

    if (!amount || numAmount <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (numAmount > currentBalance) {
      Alert.alert(
        "Insufficient Funds",
        "You don't have enough balance for this withdrawal."
      );
      return;
    }

    Alert.alert(
      "Confirm Withdrawal",
      `Are you sure you want to withdraw $${amount}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Withdraw",
          style: "destructive",
          onPress: () => mutate(amount),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Withdraw</Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.iconCircle}>
            <Ionicons name="arrow-up-circle" size={48} color="#EF4444" />
          </View>
          <Text style={styles.heroTitle}>Withdraw Money</Text>
          <Text style={styles.heroSubtitle}>Available Balance</Text>
          <Text style={styles.heroBalance}>${currentBalance.toFixed(2)}</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Enter Amount</Text>
          <View style={styles.inputContainer}>
            <Text style={styles.dollarSign}>$</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor={theme.textSecondary}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.quickSection}>
          <Text style={styles.quickLabel}>Quick Select</Text>
          <View style={styles.quickContainer}>
            {quickAmounts.map((value) => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.quickButton,
                  amount === value.toString() && styles.quickButtonActive,
                ]}
                onPress={() => setAmount(value.toString())}
              >
                <Text
                  style={[
                    styles.quickText,
                    amount === value.toString() && styles.quickTextActive,
                  ]}
                >
                  -${value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.withdrawButton,
            isPending && styles.withdrawButtonDisabled,
          ]}
          onPress={handleWithdraw}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="cash-outline" size={24} color="#FFFFFF" />
              <Text style={styles.withdrawButtonText}>Withdraw Now</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.warningContainer}>
          <Ionicons name="warning" size={20} color="#F59E0B" />
          <Text style={styles.warningText}>
            Please ensure you have sufficient balance before withdrawing. This
            action cannot be undone.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme: Theme, isDarkMode: boolean) =>
  StyleSheet.create({
    keyboardView: {
      flex: 1,
    },
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? theme.background : "#E8F0FE",
    },
    scrollContent: {
      paddingBottom: 100,
    },
    header: {
      paddingTop: 60,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
    },
    heroCard: {
      marginHorizontal: 20,
      backgroundColor: theme.card,
      borderRadius: 24,
      padding: 24,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: "rgba(239, 68, 68, 0.15)",
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
    },
    heroTitle: {
      fontSize: 22,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 12,
    },
    heroSubtitle: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    heroBalance: {
      fontSize: 32,
      fontWeight: "bold",
      color: theme.text,
      marginTop: 4,
    },
    inputSection: {
      marginTop: 24,
      marginHorizontal: 20,
    },
    inputLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 10,
      marginLeft: 4,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.card,
      borderRadius: 50,
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    dollarSign: {
      color: "#EF4444",
      fontSize: 28,
      fontWeight: "bold",
      marginRight: 8,
    },
    input: {
      flex: 1,
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
    },
    quickSection: {
      marginTop: 24,
      marginHorizontal: 20,
    },
    quickLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 10,
      marginLeft: 4,
    },
    quickContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 10,
    },
    quickButton: {
      flex: 1,
      backgroundColor: theme.card,
      paddingVertical: 14,
      borderRadius: 16,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    quickButtonActive: {
      backgroundColor: "#EF4444",
      borderColor: "#EF4444",
    },
    quickText: {
      color: theme.text,
      fontSize: 15,
      fontWeight: "600",
    },
    quickTextActive: {
      color: "#FFFFFF",
    },
    withdrawButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#EF4444",
      marginHorizontal: 20,
      paddingVertical: 18,
      borderRadius: 50,
      marginTop: 32,
      gap: 10,
      shadowColor: "#EF4444",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    withdrawButtonDisabled: {
      opacity: 0.7,
    },
    withdrawButtonText: {
      color: "#FFFFFF",
      fontSize: 18,
      fontWeight: "bold",
    },
    warningContainer: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginHorizontal: 20,
      marginTop: 20,
      padding: 16,
      backgroundColor: "#FEF3C7",
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#FDE68A",
      gap: 10,
    },
    warningText: {
      flex: 1,
      fontSize: 13,
      color: "#92400E",
      lineHeight: 18,
    },
  });
