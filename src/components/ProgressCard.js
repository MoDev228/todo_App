import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../hooks/useTheme";

export default function ProgressCard({
  total,
  completed,
  active,
  overdue,
  dueToday,
  onClearCompleted,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const allDone = total > 0 && completed === total;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>Your progress</Text>
          <Text style={styles.summary}>
            {completed} of {total} completed
          </Text>
        </View>
        <Text style={[styles.percent, allDone && styles.percentDone]}>
          {percent}%
        </Text>
      </View>

      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityLabel="Task progress"
        accessibilityValue={{ min: 0, max: total, now: completed }}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${percent}%`,
              backgroundColor: allDone ? colors.success : colors.primary,
            },
          ]}
        />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{active}</Text>
          <Text style={styles.statLabel}>left</Text>
        </View>
        {dueToday > 0 ? (
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.warning }]}>
              {dueToday}
            </Text>
            <Text style={styles.statLabel}>due today</Text>
          </View>
        ) : null}
        {overdue > 0 ? (
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              {overdue}
            </Text>
            <Text style={styles.statLabel}>overdue</Text>
          </View>
        ) : null}
        <View style={styles.spacer} />
        {completed > 0 ? (
          <Pressable
            onPress={onClearCompleted}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear completed tasks"
          >
            {({ pressed }) => (
              <Text style={[styles.clear, pressed && styles.clearPressed]}>
                Clear done
              </Text>
            )}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 18,
      padding: 16,
      gap: 12,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    headerText: {
      flex: 1,
      gap: 2,
    },
    eyebrow: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.8,
      textTransform: "uppercase",
      color: colors.textMuted,
    },
    summary: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
    },
    percent: {
      fontSize: 20,
      fontWeight: "800",
      color: colors.primary,
    },
    percentDone: {
      color: colors.success,
    },
    track: {
      height: 8,
      borderRadius: 4,
      overflow: "hidden",
      backgroundColor: colors.backgroundAlt,
    },
    fill: {
      height: "100%",
      borderRadius: 4,
    },
    statsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    stat: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 3,
    },
    statValue: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.text,
    },
    statLabel: {
      fontSize: 12,
      color: colors.textMuted,
    },
    spacer: {
      flex: 1,
    },
    clear: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.primary,
    },
    clearPressed: {
      opacity: 0.6,
    },
  });
}
