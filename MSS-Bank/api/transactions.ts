import waiter from ".";

export const GetYourTransactions = async () => {
  const { data } = await waiter.get("/api/transactions/my");
  return data;
};

export const DepositToYourAccount = async (amount: string) => {
  const { data } = await waiter.post("/api/transactions/deposit", amount);
  return data;
};

export const WithdrawFromYourAccount = async (amount: string) => {
  const { data } = await waiter.post("/api/transactions/withdraw", amount);
  return data;
};

export const TransferToAnotherUser = async (
  amount: string,
  toUserId: string
) => {
  const req = { amount: amount, toUserId: toUserId };
  const { data } = await waiter.post("/api/transactions/transfer", req);
  return data;
};
