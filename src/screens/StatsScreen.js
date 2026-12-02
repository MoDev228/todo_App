import { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../hooks/useTheme";
import {
  computeCategoryBreakdown,
  computeCompletionHistory,
  computePriorityBreakdown,
  computeStats,
} from "../utils/stats";

export default function StatsScreen({ tasks }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const stats = useMemo(() => computeStats(tasks), [tasks]);
  const history = useMemo(() => computeCompletionHistory(tasks, 7), [tasks]);
  const priorities = useMemo(() => computePriorityBreakdown(tasks), [tasks]);
  const categories = useMemo(() => computeCategoryBreakdown(tasks), [tasks]);

  const maxHistory = Math.max(...history.map((day) => day.count), 1);

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Overview</Text>
        <Text style={styles.title} accessibilityRole="header">
          Statistics
        </Text>
        <Text style={styles.subtitle}>Your productivity at a glance.</Text>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View>
            <Text style={styles.heroValue}>{stats.percent}%</Text>
            <Text style={styles.heroLabel}>complete</Text>
          </View>
          <View style={styles.heroRight}>
            <Text style={styles.heroCount}>
              {stats.completed} / {stats.total}
            </Text>
            <Text style={styles.heroCaption}>tasks finished</Text>
          </View>
        </View>

        <View
          style={styles.track}
          accessibilityRole="progressbar"
          accessibilityLabel="Overall completion"
          accessibilityValue={{ min: 0, max: stats.total, now: stats.completed }}
        >
          <View style={[styles.fill, { width: `${stats.percent}%` }]} />
        </View>

        <View style={styles.heroFooter}>
          <Text style={styles.heroFooterText}>
            {stats.completedToday} completed today
          </Text>
          <Text style={styles.heroFooterText}>
            {stats.active} active
          </Text>
          <Text style={styles.heroFooterText}>
            {stats.overdue} overdue
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        <StatTile
          label="Active"
          value={stats.active}
          icon="◷"
          color={colors.primary}
          background={colors.primarySoft}
          styles={styles}
        />
        <StatTile
          label="Completed"
          value={stats.completed}
          icon="✓"
          color={colors.success}
          background={colors.successSoft}
          styles={styles}
        />
        <StatTile
          label="Overdue"
          value={stats.overdue}
          icon="!"
          color={colors.danger}
          background={colors.dangerSoft}
          styles={styles}
        />
        <StatTile
          label="Favorites"
          value={stats.starred}
          icon="★"
          color={colors.warning}
          background={colors.warningSoft}
          styles={styles}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Last 7 days</Text>
        <Text style={styles.sectionHint}>completed tasks</Text>
      </View>

      <View style={styles.chartCard}>
        <View style={styles.chart}>
          {history.map((day) => {
            const height =
              day.count > 0 ? Math.max(6, (day.count / maxHistory) * 84) : 4;

            return (
              <View key={day.key} style={styles.barColumn}>
                <Text style={styles.barValue}>{day.count || ""}</Text>
                <View
                  style={[
                    styles.bar,
                    {
                      height,
                      backgroundColor:
                        day.count > 0 ? colors.primary : colors.backgroundAlt,
                    },
                  ]}
                  accessibilityLabel={`${day.shortLabel}: ${day.count} tasks completed`}
                />
                <Text
                  style={[
                    styles.barLabel,
                    day.key === history[history.length - 1]?.key &&
                      styles.barLabelToday,
                  ]}
                >
                  {day.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>By priority</Text>
        <Text style={styles.sectionHint}>{stats.total} tasks</Text>
      </View>

      <View style={styles.breakdownCard}>
        {priorities.map((priority) => (
          <BreakdownRow
            key={priority.id}
            label={priority.label}
            count={priority.count}
            total={stats.total}
            color={priority.color}
            styles={styles}
          />
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>By category</Text>
        <Text style={styles.sectionHint}>{stats.total} tasks</Text>
      </View>

      <View style={styles.breakdownCard}>
        {categories.map((category) => (
          <BreakdownRow
            key={category.id}
            label={category.label}
            count={category.count}
            total={stats.total}
            color={category.color}
            styles={styles}
          />
        ))}
      </View>
    </ScrollView>
  );
}

function StatTile({ label, value, icon, color, background, styles }) {
  return (
    <View style={styles.tile}>
      <View style={[styles.tileIcon, { backgroundColor: background }]}>
        <Text style={[styles.tileIconText, { color }]}>{icon}</Text>
      </View>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

function BreakdownRow({ label, count, total, color, styles }) {
  const percent = total > 0 ? (count / total) * 100 : 0;

  return (
    <View style={styles.breakdownRow}>
      <View style={styles.breakdownHeader}>
        <View style={styles.breakdownLabel}>
          <View style={[styles.breakdownDot, { backgroundColor: color }]} />
          <Text style={styles.breakdownText}>{label}</Text>
        </View>
        <Text style={styles.breakdownCount}>{count}</Text>
      </View>
      <View style={styles.breakdownTrack}>
        <View
          style={[
            styles.breakdownFill,
            { width: `${percent}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    flex: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 28,
      gap: 14,
    },
    header: {
      gap: 3,
    },
    eyebrow: {
      fontSize: 11,
      fontWeight: "800",
      letterSpacing: 0.9,
      textTransform: "uppercase",
      color: colors.primary,
    },
    title: {
      fontSize: 31,
      fontWeight: "800",
      letterSpacing: -0.7,
      color: colors.text,
    },
    subtitle: {
      fontSize: 13,
      color: colors.textMuted,
    },
    heroCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 20,
      padding: 18,
      gap: 14,
    },
    heroRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
    },
    heroValue: {
      fontSize: 42,
      fontWeight: "800",
      letterSpacing: -1.5,
      color: colors.primary,
      lineHeight: 46,
    },
    heroLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textMuted,
    },
    heroRight: {
      alignItems: "flex-end",
      paddingBottom: 4,
    },
    heroCount: {
      fontSize: 17,
      fontWeight: "800",
      color: colors.text,
    },
    heroCaption: {
      fontSize: 11,
      color: colors.textMuted,
    },
    track: {
      height: 9,
      borderRadius: 5,
      overflow: "hidden",
      backgroundColor: colors.backgroundAlt,
    },
    fill: {
      height: "100%",
      borderRadius: 5,
      backgroundColor: colors.primary,
    },
    heroFooter: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 6,
    },
    heroFooterText: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.textMuted,
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
    },
    tile: {
      flexGrow: 1,
      flexBasis: "46%",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 16,
      padding: 14,
      gap: 3,
    },
    tileIcon: {
      width: 28,
      height: 28,
      borderRadius: 9,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    tileIconText: {
      fontSize: 14,
      fontWeight: "800",
    },
    tileValue: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
    },
    tileLabel: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.textMuted,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "space-between",
      marginTop: 4,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "800",
      color: colors.text,
    },
    sectionHint: {
      fontSize: 11,
      color: colors.textMuted,
    },
    chartCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 18,
      padding: 14,
      paddingTop: 18,
    },
    chart: {
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "space-between",
      height: 122,
      gap: 6,
    },
    barColumn: {
      flex: 1,
      alignItems: "center",
      justifyContent: "flex-end",
      gap: 5,
    },
    barValue: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.textMuted,
      height: 13,
    },
    bar: {
      width: "70%",
      borderTopLeftRadius: 5,
      borderTopRightRadius: 5,
    },
    barLabel: {
      fontSize: 10,
      fontWeight: "600",
      color: colors.textMuted,
    },
    barLabelToday: {
      color: colors.primary,
      fontWeight: "800",
    },
    breakdownCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 18,
      padding: 14,
      gap: 14,
    },
    breakdownRow: {
      gap: 6,
    },
    breakdownHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    breakdownLabel: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    breakdownDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    breakdownText: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.text,
    },
    breakdownCount: {
      fontSize: 12,
      fontWeight: "800",
      color: colors.textMuted,
    },
    breakdownTrack: {
      height: 6,
      borderRadius: 3,
      overflow: "hidden",
      backgroundColor: colors.backgroundAlt,
    },
    breakdownFill: {
      height: "100%",
      borderRadius: 3,
    },
  });
}
