import { useColorScheme } from "react-native";
import { palettes } from "../theme/colors";

export function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return {
    colors: isDark ? palettes.dark : palettes.light,
    isDark,
  };
}
