import { getYourProfile } from "@/api/auth";
import { GetYourTransactions } from "@/api/transactions";
import { useTheme } from "@/context/ThemeContext";
import { Theme } from "@/data/styling/colors";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const quickActions = [
  {
    id: "deposit",
    icon: "arrow-down-circle",
    label: "Deposit",
    color: "#10B981",
    route: "/deposit",
  },
  {
    id: "withdraw",
    icon: "arrow-up-circle",
    label: "Withdraw",
    color: "#EF4444",
    route: "/withdraw",
  },
  {
    id: "transfer",
    icon: "swap-horizontal",
    label: "Transfer",
    color: "#3B82F6",
    route: "/transfer",
  },
  {
    id: "users",
    icon: "people",
    label: "Users",
    color: "#8B5CF6",
    route: "/users",
  },
];

export default function Home() {
  const { theme, isDarkMode } = useTheme();
  const styles = createStyles(theme, isDarkMode);
  const router = useRouter();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getYourProfile,
  });

  const { data: transactionsData } = useQuery({
    queryKey: ["transactions"],
    queryFn: GetYourTransactions,
  });

  const user = profile?.data || profile;
  const transactions = transactionsData?.data || transactionsData || [];
  const recentTransactions = transactions.slice(0, 3);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  if (profileLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>{getGreeting()} 👋</Text>
          <Text style={styles.username}>{user?.username || "User"}</Text>
        </View>
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <Image
            source={{ uri: user?.image || "https://via.placeholder.com/50" }}
            style={styles.avatar}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <Ionicons name="wallet" size={24} color="#FFFFFF" />
          <Text style={styles.balanceLabel}>Total Balance</Text>
        </View>
        <Text style={styles.balanceAmount}>
          $
          {user?.balance?.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }) || "0.00"}
        </Text>
        <View style={styles.balanceFooter}>
          <Ionicons
            name="shield-checkmark"
            size={16}
            color="rgba(255,255,255,0.7)"
          />
          <Text style={styles.balanceFooterText}>Secured Account</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actionsContainer}>
        {quickActions.map((action) => (
          <TouchableOpacity
            key={action.id}
            style={styles.actionButton}
            onPress={() => router.push(action.route as any)}
          >
            <View
              style={[
                styles.actionIcon,
                { backgroundColor: action.color + "20" },
              ]}
            >
              <Ionicons
                name={action.icon as any}
                size={28}
                color={action.color}
              />
            </View>
            <Text style={styles.actionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <TouchableOpacity onPress={() => router.push("/transactions")}>
          <Text style={styles.seeAll}>See All</Text>
        </TouchableOpacity>
      </View>

      {recentTransactions.length === 0 ? (
        <View style={styles.emptyTransactions}>
          <Ionicons
            name="receipt-outline"
            size={48}
            color={theme.textSecondary}
          />
          <Text style={styles.emptyText}>No transactions yet</Text>
        </View>
      ) : (
        <View style={styles.transactionsList}>
          {recentTransactions.map((item: any, index: number) => {
            const isDeposit = item.type === "deposit";
            const color = isDeposit ? "#10B981" : "#EF4444";
            const icon = isDeposit ? "arrow-down-circle" : "arrow-up-circle";
            const prefix = isDeposit ? "+" : "-";

            return (
              <View key={item._id || index} style={styles.transactionItem}>
                <View
                  style={[
                    styles.transactionIcon,
                    { backgroundColor: color + "20" },
                  ]}
                >
                  <Ionicons name={icon} size={24} color={color} />
                </View>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionType}>
                    {item.type?.charAt(0).toUpperCase() + item.type?.slice(1)}
                  </Text>
                  <Text style={styles.transactionDate}>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={[styles.transactionAmount, { color }]}>
                  {prefix}${item.amount?.toFixed(2)}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const createStyles = (theme: Theme, isDarkMode: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDarkMode ? theme.background : "#E8F0FE",
    },
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: isDarkMode ? theme.background : "#E8F0FE",
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 60,
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    headerLeft: {
      flex: 1,
    },
    greeting: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    username: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.text,
      marginTop: 4,
    },
    avatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      borderWidth: 2,
      borderColor: theme.primary,
    },
    balanceCard: {
      marginHorizontal: 20,
      backgroundColor: theme.primary,
      borderRadius: 24,
      padding: 24,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 10,
    },
    balanceHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    },
    balanceLabel: {
      color: "rgba(255,255,255,0.8)",
      fontSize: 14,
      marginLeft: 8,
    },
    balanceAmount: {
      color: "#FFFFFF",
      fontSize: 40,
      fontWeight: "bold",
    },
    balanceFooter: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 16,
    },
    balanceFooterText: {
      color: "rgba(255,255,255,0.7)",
      fontSize: 12,
      marginLeft: 6,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: theme.text,
      marginTop: 24,
      marginBottom: 16,
      marginHorizontal: 20,
    },
    actionsContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 20,
    },
    actionButton: {
      alignItems: "center",
      width: "22%",
    },
    actionIcon: {
      width: 60,
      height: 60,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 8,
    },
    actionLabel: {
      fontSize: 12,
      color: theme.text,
      fontWeight: "500",
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginHorizontal: 20,
      marginTop: 24,
      marginBottom: 16,
    },
    seeAll: {
      color: theme.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    transactionsList: {
      marginHorizontal: 20,
    },
    transactionItem: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    transactionIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      justifyContent: "center",
      alignItems: "center",
    },
    transactionInfo: {
      flex: 1,
      marginLeft: 14,
    },
    transactionType: {
      fontSize: 15,
      fontWeight: "600",
      color: theme.text,
    },
    transactionDate: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 4,
    },
    transactionAmount: {
      fontSize: 16,
      fontWeight: "bold",
    },
    emptyTransactions: {
      alignItems: "center",
      paddingVertical: 40,
      marginHorizontal: 20,
      backgroundColor: theme.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    emptyText: {
      color: theme.textSecondary,
      marginTop: 12,
      fontSize: 14,
    },
    bottomSpacer: {
      height: 100,
    },
  });
