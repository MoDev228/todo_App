import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CATEGORIES } from "../constants/tasks";
import { useTheme } from "../hooks/useTheme";

export default function CategoryFilterRow({ value, counts, onChange }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      <Chip
        label="All"
        count={counts?.all}
        selected={value === "all"}
        color={colors.primary}
        styles={styles}
        onPress={() => onChange("all")}
      />

      {CATEGORIES.map((category) => (
        <Chip
          key={category.id}
          label={category.label}
          count={counts?.[category.id]}
          selected={value === category.id}
          color={category.color}
          styles={styles}
          onPress={() => onChange(category.id)}
        />
      ))}
    </ScrollView>
  );
}

function Chip({ label, count, selected, color, styles, onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.chip,
        selected && {
          borderColor: color,
          backgroundColor: `${color}1A`,
        },
        pressed && styles.chipPressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}${typeof count === "number" ? `, ${count} tasks` : ""}`}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.label, selected && { color }]}>{label}</Text>
      {typeof count === "number" && count > 0 ? (
        <Text style={[styles.count, selected && { color }]}>{count}</Text>
      ) : null}
    </Pressable>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    content: {
      flexDirection: "row",
      gap: 6,
      paddingVertical: 1,
    },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 7,
      paddingHorizontal: 11,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    chipPressed: {
      opacity: 0.7,
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    label: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textMuted,
    },
    count: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.textSoft,
    },
  });
}
