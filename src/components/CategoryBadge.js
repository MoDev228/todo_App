import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { CATEGORY_BY_ID } from "../constants/tasks";
import { useTheme } from "../hooks/useTheme";

export default function CategoryBadge({ categoryId }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const category = CATEGORY_BY_ID[categoryId];

  if (!category) {
    return null;
  }

  return (
    <View style={styles.badge}>
      <View style={[styles.dot, { backgroundColor: category.color }]} />
      <Text style={styles.label}>{category.label}</Text>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingVertical: 2,
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    label: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.textMuted,
    },
  });
}
