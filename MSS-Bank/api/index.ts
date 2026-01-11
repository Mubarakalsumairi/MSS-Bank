import axios from "axios";
import * as SecureStore from "expo-secure-store";
const waiter = axios.create({
  baseURL: "https://bank-app-be-eapi-btf5b.ondigitalocean.app",
});

waiter.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
export default waiter;
