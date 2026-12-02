import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import CategoryBadge from "./CategoryBadge";
import PriorityBadge from "./PriorityBadge";
import { useTheme } from "../hooks/useTheme";
import { formatDueDate, isOverdue, isToday } from "../utils/dateUtils";

export default function TaskItem({
  task,
  onToggle,
  onToggleFavorite,
  onEdit,
  onDelete,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const overdue = !task.completed && isOverdue(task.dueAt);
  const dueToday = !task.completed && isToday(task.dueAt);
  const dueColor = overdue
    ? colors.danger
    : dueToday
      ? colors.warning
      : colors.textMuted;
  const dueBackground = overdue
    ? colors.dangerSoft
    : dueToday
      ? colors.warningSoft
      : colors.backgroundAlt;

  return (
    <View style={[styles.card, task.completed && styles.cardCompleted]}>
      <Pressable
        style={styles.checkArea}
        onPress={onToggle}
        hitSlop={10}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={`Mark "${task.text}" as ${
          task.completed ? "not done" : "done"
        }`}
      >
        <View
          style={[
            styles.checkbox,
            task.completed && styles.checkboxDone,
            overdue && !task.completed && styles.checkboxOverdue,
          ]}
        >
          {task.completed ? <Text style={styles.checkIcon}>✓</Text> : null}
        </View>
      </Pressable>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Pressable
            style={styles.titlePress}
            onPress={onToggle}
            accessibilityRole="button"
            accessibilityLabel={`Mark "${task.text}" as ${
              task.completed ? "not done" : "done"
            }`}
          >
            <Text
              style={[
                styles.text,
                task.completed && styles.textCompleted,
              ]}
              numberOfLines={2}
            >
              {task.text}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.starButton,
              pressed && styles.iconButtonPressed,
            ]}
            onPress={onToggleFavorite}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityState={{ selected: Boolean(task.favorite) }}
            accessibilityLabel={
              task.favorite
                ? `Remove "${task.text}" from favorites`
                : `Add "${task.text}" to favorites`
            }
          >
            <Text
              style={[
                styles.starIcon,
                task.favorite && styles.starIconActive,
              ]}
            >
              {task.favorite ? "★" : "☆"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <CategoryBadge categoryId={task.categoryId} />
          <PriorityBadge priorityId={task.priority} />
          {task.dueAt ? (
            <View style={[styles.dueBadge, { backgroundColor: dueBackground }]}>
              <Text style={[styles.dueText, { color: dueColor }]}>
                ◷ {formatDueDate(task.dueAt)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.iconButtonPressed,
          ]}
          onPress={onEdit}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Edit "${task.text}"`}
        >
          <Text style={styles.editIcon}>✎</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.iconButtonPressed,
          ]}
          onPress={onDelete}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`Delete "${task.text}"`}
        >
          <Text style={styles.deleteIcon}>✕</Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 16,
      paddingVertical: 12,
      paddingHorizontal: 12,
    },
    cardCompleted: {
      backgroundColor: colors.surfaceAlt,
    },
    checkArea: {
      justifyContent: "center",
      alignItems: "center",
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    checkboxOverdue: {
      borderColor: colors.danger,
    },
    checkboxDone: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    checkIcon: {
      color: colors.onPrimary,
      fontSize: 14,
      fontWeight: "700",
      lineHeight: 18,
    },
    content: {
      flex: 1,
      gap: 5,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 4,
    },
    titlePress: {
      flex: 1,
      paddingVertical: 1,
    },
    text: {
      fontSize: 15,
      lineHeight: 21,
      color: colors.text,
    },
    textCompleted: {
      color: colors.textMuted,
      textDecorationLine: "line-through",
    },
    starButton: {
      width: 26,
      height: 26,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      marginTop: -2,
    },
    starIcon: {
      fontSize: 17,
      lineHeight: 20,
      color: colors.textSoft,
    },
    starIconActive: {
      color: colors.warning,
    },
    metaRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 8,
    },
    dueBadge: {
      paddingVertical: 2,
      paddingHorizontal: 7,
      borderRadius: 999,
    },
    dueText: {
      fontSize: 10,
      fontWeight: "700",
    },
    actions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 1,
    },
    iconButton: {
      width: 30,
      height: 30,
      borderRadius: 8,
      justifyContent: "center",
      alignItems: "center",
    },
    iconButtonPressed: {
      backgroundColor: colors.backgroundAlt,
    },
    editIcon: {
      fontSize: 16,
      color: colors.textMuted,
    },
    deleteIcon: {
      fontSize: 15,
      color: colors.danger,
    },
  });
}
