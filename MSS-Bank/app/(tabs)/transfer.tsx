import { getAllUsers, getYourProfile } from "@/api/auth";
import { TransferToAnotherUser } from "@/api/transactions";
import { useTheme } from "@/context/ThemeContext";
import { Theme } from "@/data/styling/colors";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const API_BASE = "https://bank-app-be-eapi-btf5b.ondigitalocean.app/";

export default function Transfer() {
  const { theme, isDarkMode } = useTheme();
  const styles = createStyles(theme, isDarkMode);

  const [amount, setAmount] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [searchText, setSearchText] = useState("");
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: getYourProfile,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["users"],
    queryFn: getAllUsers,
  });

  const currentBalance = profile?.balance || profile?.data?.balance || 0;
  const users = usersData?.data || usersData || [];
  const currentUserId = profile?.id || profile?.data?.id || profile?._id;

  const otherUsers = users.filter(
    (user: any) =>
      user._id !== currentUserId &&
      user.id !== currentUserId &&
      user.username?.toLowerCase().includes(searchText.toLowerCase())
  );

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      TransferToAnotherUser(amount, selectedUser?._id || selectedUser?.id),
    onSuccess: () => {
      Alert.alert(
        "Success! 🎉",
        `$${amount} has been sent to ${selectedUser?.username}.`
      );
      setAmount("");
      setSelectedUser(null);
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: any) => {
      Alert.alert("Error", error.response?.data?.message || "Transfer failed");
    },
  });

  const handleTransfer = () => {
    const numAmount = parseFloat(amount);

    if (!selectedUser) {
      Alert.alert("Error", "Please select a recipient");
      return;
    }

    if (!amount || numAmount <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (numAmount > currentBalance) {
      Alert.alert("Insufficient Funds", "You don't have enough balance.");
      return;
    }

    Alert.alert(
      "Confirm Transfer",
      `Send $${amount} to ${selectedUser.username}?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Send", onPress: () => mutate() },
      ]
    );
  };

  const renderUser = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.userCard,
        selectedUser?._id === item._id && styles.userCardSelected,
      ]}
      onPress={() => setSelectedUser(item)}
    >
      <Image
        source={{
          uri: item.image
            ? `${API_BASE}${item.image}`
            : "https://via.placeholder.com/50",
        }}
        style={styles.userImage}
      />
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.username}</Text>
        <Text style={styles.userBalance}>
          ${item.balance?.toFixed(2) || "0.00"}
        </Text>
      </View>
      {selectedUser?._id === item._id && (
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={16} color="#FFFFFF" />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Transfer</Text>
          <Text style={styles.balanceText}>
            Balance: ${currentBalance.toFixed(2)}
          </Text>
        </View>

        {selectedUser && (
          <View style={styles.selectedPreview}>
            <Text style={styles.selectedLabel}>Sending to</Text>
            <View style={styles.selectedUser}>
              <Image
                source={{
                  uri: selectedUser.image
                    ? `${API_BASE}${selectedUser.image}`
                    : "https://via.placeholder.com/40",
                }}
                style={styles.selectedImage}
              />
              <Text style={styles.selectedName}>{selectedUser.username}</Text>
              <TouchableOpacity onPress={() => setSelectedUser(null)}>
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={theme.textSecondary}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search recipients..."
            placeholderTextColor={theme.textSecondary}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <Text style={styles.sectionTitle}>Select Recipient</Text>
        {usersLoading ? (
          <ActivityIndicator color={theme.primary} style={styles.loader} />
        ) : (
          <FlatList
            data={otherUsers}
            renderItem={renderUser}
            keyExtractor={(item) => item._id || item.id}
            style={styles.userList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyList}>
                <Text style={styles.emptyText}>No users found</Text>
              </View>
            }
          />
        )}

        <View style={styles.amountSection}>
          <Text style={styles.amountLabel}>Amount</Text>
          <View style={styles.amountContainer}>
            <Text style={styles.dollarSign}>$</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor={theme.textSecondary}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.transferButton,
            (!selectedUser || isPending) && styles.transferButtonDisabled,
          ]}
          onPress={handleTransfer}
          disabled={isPending || !selectedUser}
        >
          {isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="send" size={22} color="#FFFFFF" />
              <Text style={styles.transferButtonText}>
                {selectedUser ? "Send Money" : "Select a recipient"}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingTop: 60,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
    },
    balanceText: {
      fontSize: 14,
      color: theme.primary,
      fontWeight: "600",
    },
    selectedPreview: {
      marginHorizontal: 20,
      backgroundColor: "#3B82F615",
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: "#3B82F6",
    },
    selectedLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginBottom: 8,
    },
    selectedUser: {
      flexDirection: "row",
      alignItems: "center",
    },
    selectedImage: {
      width: 40,
      height: 40,
      borderRadius: 20,
    },
    selectedName: {
      flex: 1,
      marginLeft: 12,
      fontSize: 16,
      fontWeight: "600",
      color: theme.text,
    },
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.card,
      marginHorizontal: 20,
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
    sectionTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      marginTop: 20,
      marginBottom: 12,
      marginHorizontal: 20,
    },
    loader: {
      marginTop: 20,
    },
    userList: {
      maxHeight: 200,
      marginHorizontal: 20,
    },
    userCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.card,
      padding: 12,
      borderRadius: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    userCardSelected: {
      backgroundColor: "#3B82F615",
      borderColor: "#3B82F6",
    },
    userImage: {
      width: 48,
      height: 48,
      borderRadius: 24,
    },
    userInfo: {
      flex: 1,
      marginLeft: 12,
    },
    userName: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.text,
    },
    userBalance: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 2,
    },
    checkCircle: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: "#3B82F6",
      justifyContent: "center",
      alignItems: "center",
    },
    emptyList: {
      padding: 20,
      alignItems: "center",
    },
    emptyText: {
      color: theme.textSecondary,
    },
    amountSection: {
      marginHorizontal: 20,
      marginTop: 16,
    },
    amountLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 10,
      marginLeft: 4,
    },
    amountContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.card,
      borderRadius: 50,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },
    dollarSign: {
      color: "#3B82F6",
      fontSize: 24,
      fontWeight: "bold",
      marginRight: 8,
    },
    amountInput: {
      flex: 1,
      fontSize: 24,
      fontWeight: "bold",
      color: theme.text,
    },
    transferButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#3B82F6",
      marginHorizontal: 20,
      paddingVertical: 18,
      borderRadius: 50,
      marginTop: 24,
      marginBottom: 30,
      gap: 10,
      shadowColor: "#3B82F6",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    transferButtonDisabled: {
      opacity: 0.5,
    },
    transferButtonText: {
      color: "#FFFFFF",
      fontSize: 18,
      fontWeight: "bold",
    },
  });
