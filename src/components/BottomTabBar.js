import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../hooks/useTheme";

const TABS = [
  { id: "home", label: "Home", icon: "⌂" },
  { id: "calendar", label: "Calendar", icon: "▦" },
  { id: "stats", label: "Stats", icon: "◔" },
  { id: "settings", label: "Settings", icon: "⚙" },
];

export default function BottomTabBar({ value, onChange }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(colors, insets.bottom), [
    colors,
    insets.bottom,
  ]);

  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {TABS.map((tab) => {
        const isActive = value === tab.id;

        return (
          <Pressable
            key={tab.id}
            style={({ pressed }) => [
              styles.tab,
              isActive && styles.tabActive,
              pressed && styles.tabPressed,
            ]}
            onPress={() => onChange(tab.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
          >
            <Text style={[styles.icon, isActive && styles.iconActive]}>
              {tab.icon}
            </Text>
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors, bottomInset) {
  return StyleSheet.create({
    bar: {
      flexDirection: "row",
      gap: 2,
      paddingTop: 6,
      paddingBottom: bottomInset + 6,
      paddingHorizontal: 10,
      backgroundColor: colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    tab: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 2,
      paddingVertical: 6,
      borderRadius: 12,
    },
    tabActive: {
      backgroundColor: colors.primarySoft,
    },
    tabPressed: {
      opacity: 0.7,
    },
    icon: {
      fontSize: 19,
      lineHeight: 22,
      color: colors.textMuted,
    },
    iconActive: {
      color: colors.primary,
    },
    label: {
      fontSize: 10,
      fontWeight: "600",
      color: colors.textMuted,
    },
    labelActive: {
      color: colors.primary,
      fontWeight: "700",
    },
  });
}
