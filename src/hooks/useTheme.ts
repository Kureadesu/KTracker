// src/hooks/useTheme.ts
import { useColorScheme } from "react-native";
import { useStore } from "../store/useStore";
import { Colors } from "../constants/theme";

export const useTheme = () => {
  const systemScheme = useColorScheme();
  const { settings, isDark, setTheme } = useStore();

  // Resolve theme based on settings
  const resolvedDark =
    settings.theme === "system"
      ? systemScheme === "dark"
      : settings.theme === "dark";

  const colors = resolvedDark ? Colors.dark : Colors.light;

  return {
    isDark: resolvedDark,
    colors,
    setTheme,
  };
};
