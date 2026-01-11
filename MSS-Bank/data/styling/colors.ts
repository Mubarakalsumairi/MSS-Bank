const colors = {
  primary: "#1E3A8A",
  white: "#FFFFFF",
  black: "#000000",
  gray: "#9CA3AF",
};

export const themes = {
  light: {
    primary: "#1E3A8A",
    background: "#FFFFFF",
    surface: "#F3F4F6",
    text: "#1F2937",
    textSecondary: "#6B7280",
    card: "#FFFFFF",
    border: "#E5E7EB",
    error: "#DC2626",
    success: "#16A34A",
    tabBar: "#FFFFFF",
    tabBarTint: "#1E3A8A",
    tabBarInactive: "#9CA3AF",
    inputBackground: "#F9FAFB",
  },
  dark: {
    primary: "#3B82F6",
    background: "#0F172A",
    surface: "#1E293B",
    text: "#F1F5F9",
    textSecondary: "#94A3B8",
    card: "#1E293B",
    border: "#334155",
    error: "#F87171",
    success: "#4ADE80",
    tabBar: "#1E293B",
    tabBarTint: "#3B82F6",
    tabBarInactive: "#64748B",
    inputBackground: "#1E293B",
  },
};

export type Theme = typeof themes.light;

export default colors;
