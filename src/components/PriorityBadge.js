import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PRIORITY_BY_ID } from "../constants/tasks";
import { useTheme } from "../hooks/useTheme";

export default function PriorityBadge({ priorityId }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const priority = PRIORITY_BY_ID[priorityId];

  if (!priority) {
    return null;
  }

  return (
    <View style={[styles.badge, { backgroundColor: `${priority.color}1A` }]}>
      <View style={[styles.dot, { backgroundColor: priority.color }]} />
      <Text style={[styles.label, { color: priority.color }]}>
        {priority.label}
      </Text>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingVertical: 2,
      paddingHorizontal: 7,
      borderRadius: 999,
    },
    dot: {
      width: 5,
      height: 5,
      borderRadius: 3,
    },
    label: {
      fontSize: 10,
      fontWeight: "700",
    },
  });
}
