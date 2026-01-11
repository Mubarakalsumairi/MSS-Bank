import { getAllUsers } from "@/api/auth";
import { useTheme } from "@/context/ThemeContext";
import { Theme } from "@/data/styling/colors";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const API_BASE = "https://bank-app-be-eapi-btf5b.ondigitalocean.app/";

export default function Users() {
  const { theme, isDarkMode } = useTheme();
  const styles = createStyles(theme, isDarkMode);
  const router = useRouter();

  const [searchText, setSearchText] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
  });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle" size={48} color={theme.error} />
        <Text style={styles.errorText}>
          {(error as Error)?.message || "Failed to load users"}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const users = data?.data || data || [];

  const filteredUsers = users.filter((user: any) =>
    user.username?.toLowerCase().includes(searchText.toLowerCase())
  );

  const totalBalance = users.reduce(
    (sum: number, user: any) => sum + (user.balance || 0),
    0
  );

  const renderUser = ({ item, index }: { item: any; index: number }) => (
    <TouchableOpacity style={styles.userCard}>
      <View style={styles.rankBadge}>
        <Text style={styles.rankText}>{index + 1}</Text>
      </View>
      <Image
        source={{
          uri: item.image
            ? `${API_BASE}${item.image}`
            : "https://via.placeholder.com/60",
        }}
        style={styles.userImage}
      />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.username}</Text>
        <View style={styles.balanceRow}>
          <Ionicons
            name="wallet-outline"
            size={14}
            color={theme.textSecondary}
          />
          <Text style={styles.userBalance}>
            $
            {item.balance?.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }) || "0.00"}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.sendButton}
        onPress={() => router.push("/transfer")}
      >
        <Ionicons name="send" size={18} color={theme.primary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Users</Text>
        <Text style={styles.headerSubtitle}>
          {filteredUsers.length} member{filteredUsers.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <View style={styles.statIcon}>
            <Ionicons name="people" size={24} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.statValue}>{users.length}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: "#10B981" }]}>
            <Ionicons name="cash" size={24} color="#FFFFFF" />
          </View>
          <View>
            <Text style={styles.statValue}>
              ${(totalBalance / 1000).toFixed(1)}K
            </Text>
            <Text style={styles.statLabel}>Total Balance</Text>
          </View>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search users..."
          placeholderTextColor={theme.textSecondary}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText !== "" && (
          <TouchableOpacity onPress={() => setSearchText("")}>
            <Ionicons
              name="close-circle"
              size={20}
              color={theme.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {filteredUsers.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="people-outline"
              size={48}
              color={theme.textSecondary}
            />
          </View>
          <Text style={styles.emptyStateText}>No users found</Text>
          <Text style={styles.emptyStateSubtext}>
            Try a different search term
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          renderItem={renderUser}
          keyExtractor={(item) => item._id || item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          onRefresh={refetch}
          refreshing={isLoading}
        />
      )}
    </View>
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
      backgroundColor: isDarkMode ? theme.background : "#E8F0FE",
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      color: theme.text,
      marginTop: 12,
      fontSize: 16,
    },
    errorText: {
      color: theme.error,
      fontSize: 16,
      textAlign: "center",
      marginTop: 12,
    },
    retryButton: {
      marginTop: 16,
      paddingHorizontal: 24,
      paddingVertical: 12,
      backgroundColor: theme.primary,
      borderRadius: 50,
    },
    retryText: {
      color: "#FFFFFF",
      fontWeight: "600",
    },
    header: {
      paddingTop: 60,
      paddingBottom: 16,
      paddingHorizontal: 20,
    },
    headerTitle: {
      color: theme.text,
      fontSize: 28,
      fontWeight: "bold",
    },
    headerSubtitle: {
      color: theme.textSecondary,
      fontSize: 14,
      marginTop: 4,
    },
    statsCard: {
      flexDirection: "row",
      marginHorizontal: 20,
      backgroundColor: theme.card,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
    },
    statItem: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    statIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: theme.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    statValue: {
      fontSize: 20,
      fontWeight: "bold",
      color: theme.text,
    },
    statLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 2,
    },
    statDivider: {
      width: 1,
      backgroundColor: theme.border,
      marginHorizontal: 16,
    },
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.card,
      marginHorizontal: 20,
      marginBottom: 16,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 50,
      borderWidth: 1,
      borderColor: theme.border,
    },
    searchInput: {
      flex: 1,
      marginLeft: 10,
      fontSize: 16,
      color: theme.text,
    },
    listContainer: {
      paddingHorizontal: 20,
      paddingBottom: 100,
    },
    userCard: {
      backgroundColor: theme.card,
      borderRadius: 20,
      padding: 16,
      marginBottom: 12,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    rankBadge: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: theme.primary + "15",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 12,
    },
    rankText: {
      fontSize: 12,
      fontWeight: "bold",
      color: theme.primary,
    },
    userImage: {
      width: 50,
      height: 50,
      borderRadius: 25,
      borderWidth: 2,
      borderColor: theme.border,
    },
    userInfo: {
      flex: 1,
      marginLeft: 14,
    },
    userName: {
      color: theme.text,
      fontSize: 16,
      fontWeight: "600",
    },
    balanceRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: 4,
      gap: 4,
    },
    userBalance: {
      color: theme.textSecondary,
      fontSize: 13,
    },
    sendButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: theme.primary + "15",
      justifyContent: "center",
      alignItems: "center",
    },
    emptyState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingBottom: 100,
    },
    emptyIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.card,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 16,
    },
    emptyStateText: {
      color: theme.text,
      fontSize: 18,
      fontWeight: "600",
    },
    emptyStateSubtext: {
      color: theme.textSecondary,
      fontSize: 14,
      marginTop: 4,
    },
  });
