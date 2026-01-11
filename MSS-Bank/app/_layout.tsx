import { ThemeProvider } from "@/context/ThemeContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import AuthContext from "@/context/AuthContext";
import { useState } from "react";

const queryClinet = new QueryClient();
export default function RootLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  //const queryClinet = new QueryClient();
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClinet}>
        <AuthContext.Provider value={{ isAuthenticated, setIsAuthenticated }}>
          <Stack screenOptions={{ headerShown: false }}>
            {/* <Stack.Screen name="index" options={{headerShown: true, headerS}}/> */}
          </Stack>
        </AuthContext.Provider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
