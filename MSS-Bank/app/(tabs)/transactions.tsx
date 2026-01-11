import { GetYourTransactions } from "@/api/transactions";
import { useTheme } from "@/context/ThemeContext";
import { Theme } from "@/data/styling/colors";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type TransactionsType = "deposit" | "withdraw" | "transfer";

const transactionsConfig: Record<
  TransactionsType,
  { icon: keyof typeof Ionicons.glyphMap; color: string }
> = {
  deposit: { icon: "arrow-down-circle", color: "#10B981" },
  withdraw: { icon: "arrow-up-circle", color: "#EF4444" },
  transfer: { icon: "swap-horizontal", color: "#3B82F6" },
};

const filterOptions = ["all", "deposit", "withdraw", "transfer"];
const dateOptions = [
  { key: "all", label: "All" },
  { key: "today", label: "Today" },
  { key: "week", label: "Week" },
  { key: "month", label: "Month" },
];

export default function Transactions() {
  const { theme, isDarkMode } = useTheme();
  const styles = createStyles(theme, isDarkMode);

  const [searchText, setSearchText] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["transactions"],
    queryFn: GetYourTransactions,
  });

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Loading transactions...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle" size={48} color={theme.error} />
        <Text style={styles.errorText}>
          {error?.message || "Failed to load transactions"}
        </Text>
      </View>
    );
  }

  const transactions = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
    ? data.data
    : [];

  const filteredTransactions = transactions.filter((item: any) => {
    const matchesFilter =
      selectedFilter === "all" || item.type === selectedFilter;
    const matchesSearch =
      searchText === "" || item.amount.toString().includes(searchText);

    let matchesDate = true;
    if (dateFilter !== "all") {
      const transactionDate = new Date(item.createdAt);
      const now = new Date();

      if (dateFilter === "today") {
        matchesDate = transactionDate.toDateString() === now.toDateString();
      } else if (dateFilter === "week") {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        matchesDate = transactionDate >= weekAgo;
      } else if (dateFilter === "month") {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        matchesDate = transactionDate >= monthAgo;
      }
    }

    return matchesFilter && matchesSearch && matchesDate;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderTransaction = ({ item }: { item: any }) => {
    const itemType = (item.type?.toLowerCase() ||
      "deposit") as TransactionsType;
    const config = transactionsConfig[itemType] || transactionsConfig.deposit;
    const isIncoming = item.type === "deposit" || item.from;
    const prefix = isIncoming ? "+" : "-";

    return (
      <View style={styles.transactionCard}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: config.color + "15" },
          ]}
        >
          <Ionicons name={config.icon} size={26} color={config.color} />
        </View>
        <View style={styles.transactionDetails}>
          <Text style={styles.transactionType}>
            {(item.type || "Transaction").charAt(0).toUpperCase() +
              (item.type || "transaction").slice(1)}
          </Text>
          <Text style={styles.transactionDate}>
            {formatDate(item.createdAt)}
          </Text>
        </View>
        <Text style={[styles.transactionAmount, { color: config.color }]}>
          {prefix}${item.amount.toFixed(2)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
        <Text style={styles.headerSubtitle}>
          {filteredTransactions.length} transaction
          {filteredTransactions.length !== 1 ? "s" : ""}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={theme.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by amount..."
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

      <View style={styles.filterContainer}>
        {filterOptions.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterButton,
              selectedFilter === filter && styles.filterButtonActive,
            ]}
            onPress={() => setSelectedFilter(filter)}
          >
            <Text
              style={[
                styles.filterText,
                selectedFilter === filter && styles.filterTextActive,
              ]}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.filterContainer}>
        {dateOptions.map((option) => (
          <TouchableOpacity
            key={option.key}
            style={[
              styles.filterButton,
              dateFilter === option.key && styles.filterButtonActive,
            ]}
            onPress={() => setDateFilter(option.key)}
          >
            <Text
              style={[
                styles.filterText,
                dateFilter === option.key && styles.filterTextActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {filteredTransactions.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons
              name="receipt-outline"
              size={48}
              color={theme.textSecondary}
            />
          </View>
          <Text style={styles.emptyStateText}>No transactions found</Text>
          <Text style={styles.emptyStateSubtext}>
            Try adjusting your filters
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item._id}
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
      fontSize: 16,
      textAlign: "center",
      marginTop: 12,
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
    filterContainer: {
      flexDirection: "row",
      paddingHorizontal: 20,
      marginBottom: 12,
      gap: 8,
    },
    filterButton: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
    },
    filterButtonActive: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    filterText: {
      color: theme.textSecondary,
      fontSize: 13,
      fontWeight: "500",
    },
    filterTextActive: {
      color: "#FFFFFF",
    },
    listContainer: {
      paddingHorizontal: 20,
      paddingBottom: 100,
    },
    transactionCard: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    iconContainer: {
      width: 50,
      height: 50,
      borderRadius: 14,
      justifyContent: "center",
      alignItems: "center",
    },
    transactionDetails: {
      flex: 1,
      marginLeft: 14,
    },
    transactionType: {
      color: theme.text,
      fontSize: 16,
      fontWeight: "600",
    },
    transactionDate: {
      color: theme.textSecondary,
      fontSize: 12,
      marginTop: 4,
    },
    transactionAmount: {
      fontSize: 17,
      fontWeight: "bold",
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
