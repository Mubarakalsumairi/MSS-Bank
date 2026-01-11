import { getYourProfile } from "@/api/auth";
import { useTheme } from "@/context/ThemeContext";
import { Theme } from "@/data/styling/colors";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as SecureStore from "expo-secure-store";

const menuItems = [
  {
    id: "transactions",
    icon: "receipt-outline",
    label: "Transaction History",
    route: "/transactions",
  },
  {
    id: "security",
    icon: "shield-checkmark-outline",
    label: "Security",
    route: null,
  },
  {
    id: "help",
    icon: "help-circle-outline",
    label: "Help & Support",
    route: null,
  },
  {
    id: "about",
    icon: "information-circle-outline",
    label: "About",
    route: null,
  },
];

export default function Profile() {
  const { theme, isDarkMode, toggleTheme } = useTheme();
  const styles = createStyles(theme, isDarkMode);
  const router = useRouter();

  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: getYourProfile,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle" size={48} color={theme.error} />
        <Text style={styles.errorText}>
          {(error as any)?.message || "Failed to load profile"}
        </Text>
      </View>
    );
  }

  const user = data?.data || data;

  const handleLogout = async () => {
    console.log("first");
    await SecureStore.deleteItemAsync("token");
    router.replace("/(auth)/login");
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[theme.primary]}
          tintColor={theme.primary}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <Image
            source={{ uri: user?.image || "https://via.placeholder.com/100" }}
            style={styles.avatar}
          />
          <View style={styles.avatarBadge}>
            <Ionicons name="checkmark" size={14} color="#FFFFFF" />
          </View>
        </View>
        <Text style={styles.username}>{user?.username || "Unknown User"}</Text>
        <Text style={styles.memberSince}>Member since 2024</Text>

        <View style={styles.balanceContainer}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>
            $
            {user?.balance?.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }) || "0.00"}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Settings</Text>

      <View style={styles.settingsCard}>
        <View style={styles.settingItem}>
          <View style={styles.settingLeft}>
            <View
              style={[styles.settingIcon, { backgroundColor: "#8B5CF620" }]}
            >
              <Ionicons
                name={isDarkMode ? "moon" : "sunny"}
                size={22}
                color="#8B5CF6"
              />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Dark Mode</Text>
              <Text style={styles.settingDescription}>
                {isDarkMode ? "Currently enabled" : "Currently disabled"}
              </Text>
            </View>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={toggleTheme}
            trackColor={{ false: "#E5E7EB", true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <Text style={styles.sectionTitle}>General</Text>
      <View style={styles.settingsCard}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.menuItem,
              index < menuItems.length - 1 && styles.menuItemBorder,
            ]}
            onPress={() => item.route && router.push(item.route as any)}
          >
            <View style={styles.settingLeft}>
              <View
                style={[
                  styles.settingIcon,
                  { backgroundColor: theme.primary + "20" },
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={22}
                  color={theme.primary}
                />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={() => {
          handleLogout();
        }}
      >
        <Ionicons name="log-out-outline" size={22} color="#EF4444" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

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
    loadingText: {
      color: theme.text,
      marginTop: 12,
      fontSize: 16,
    },
    errorText: {
      color: theme.error,
      marginTop: 12,
      fontSize: 16,
    },
    header: {
      paddingTop: 60,
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
    },
    profileCard: {
      marginHorizontal: 20,
      backgroundColor: theme.card,
      borderRadius: 24,
      padding: 24,
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    avatarContainer: {
      position: "relative",
      marginBottom: 16,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      borderWidth: 3,
      borderColor: theme.primary,
    },
    avatarBadge: {
      position: "absolute",
      bottom: 4,
      right: 4,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: "#10B981",
      justifyContent: "center",
      alignItems: "center",
      borderWidth: 3,
      borderColor: theme.card,
    },
    username: {
      fontSize: 24,
      fontWeight: "bold",
      color: theme.text,
      marginBottom: 4,
    },
    memberSince: {
      fontSize: 14,
      color: theme.textSecondary,
      marginBottom: 20,
    },
    balanceContainer: {
      backgroundColor: theme.primary,
      paddingVertical: 16,
      paddingHorizontal: 32,
      borderRadius: 16,
      alignItems: "center",
      width: "100%",
    },
    balanceLabel: {
      color: "rgba(255,255,255,0.8)",
      fontSize: 12,
      marginBottom: 4,
    },
    balanceAmount: {
      color: "#FFFFFF",
      fontSize: 28,
      fontWeight: "bold",
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.textSecondary,
      marginTop: 24,
      marginBottom: 12,
      marginHorizontal: 20,
    },
    settingsCard: {
      marginHorizontal: 20,
      backgroundColor: theme.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.border,
      overflow: "hidden",
    },
    settingItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 16,
    },
    settingLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    settingIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      justifyContent: "center",
      alignItems: "center",
    },
    settingInfo: {
      marginLeft: 14,
      flex: 1,
    },
    settingLabel: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.text,
    },
    settingDescription: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 2,
    },
    menuItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 16,
    },
    menuItemBorder: {
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    menuLabel: {
      fontSize: 16,
      color: theme.text,
      marginLeft: 14,
    },
    logoutButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginHorizontal: 20,
      marginTop: 24,
      paddingVertical: 16,
      backgroundColor: "#FEE2E2",
      borderRadius: 16,
      gap: 8,
    },
    logoutText: {
      color: "#EF4444",
      fontSize: 16,
      fontWeight: "600",
    },
    bottomSpacer: {
      height: 100,
    },
  });
