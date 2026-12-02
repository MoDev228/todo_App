import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { FILTERS } from "../constants/tasks";
import { useTheme } from "../hooks/useTheme";

export default function FilterTabs({ value, counts, onChange }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      {FILTERS.map((filter) => {
        const isSelected = value === filter.key;

        return (
          <Pressable
            key={filter.key}
            style={({ pressed }) => [
              styles.tab,
              isSelected && styles.tabSelected,
              pressed && !isSelected && styles.tabPressed,
            ]}
            onPress={() => onChange(filter.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={`${filter.label}, ${counts[filter.key]} tasks`}
          >
            <Text style={[styles.label, isSelected && styles.labelSelected]}>
              {filter.label}
            </Text>
            <View style={[styles.badge, isSelected && styles.badgeSelected]}>
              <Text
                style={[
                  styles.badgeText,
                  isSelected && styles.badgeTextSelected,
                ]}
              >
                {counts[filter.key]}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flexDirection: "row",
      gap: 4,
      padding: 4,
      borderRadius: 14,
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.border,
      borderWidth: 1,
    },
    tab: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 9,
      borderRadius: 10,
    },
    tabSelected: {
      backgroundColor: colors.surface,
      shadowColor: colors.shadow,
      shadowOpacity: 0.08,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 1,
    },
    tabPressed: {
      opacity: 0.7,
    },
    label: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textMuted,
    },
    labelSelected: {
      color: colors.text,
    },
    badge: {
      minWidth: 19,
      paddingHorizontal: 5,
      paddingVertical: 1,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: colors.backgroundAlt,
    },
    badgeSelected: {
      backgroundColor: colors.primarySoft,
    },
    badgeText: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.textMuted,
    },
    badgeTextSelected: {
      color: colors.primary,
    },
  });
}
