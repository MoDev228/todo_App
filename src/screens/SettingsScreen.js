import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useTheme } from "../hooks/useTheme";
import { haptics } from "../utils/haptics";
import { computeStats } from "../utils/stats";

export default function SettingsScreen({
  tasks,
  remindersEnabled,
  enableReminders,
  disableReminders,
  onClearCompleted,
  onClearAll,
}) {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const stats = useMemo(() => computeStats(tasks), [tasks]);
  const [busy, setBusy] = useState(false);

  const toggleReminders = async (nextValue) => {
    if (busy) {
      return;
    }

    if (!nextValue) {
      disableReminders();
      haptics.warning();
      return;
    }

    setBusy(true);
    const granted = await enableReminders();
    setBusy(false);

    if (granted) {
      haptics.success();
    } else {
      haptics.warning();
    }
  };

  const confirmClearCompleted = () => {
    if (stats.completed === 0) {
      return;
    }

    Alert.alert(
      "Clear completed tasks?",
      "Completed tasks will be removed. You can undo right after.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: onClearCompleted,
        },
      ],
    );
  };

  const confirmClearAll = () => {
    if (stats.total === 0) {
      return;
    }

    Alert.alert(
      "Delete all tasks?",
      "Every task will be removed. You can undo right after.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete all",
          style: "destructive",
          onPress: onClearAll,
        },
      ],
    );
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Preferences</Text>
        <Text style={styles.title} accessibilityRole="header">
          Settings
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Reminders</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowText}>
              <Text style={styles.rowTitle}>Task notifications</Text>
              <Text style={styles.rowDescription}>
                Get a local reminder before a task is due. Notifications stay
                on your device.
              </Text>
            </View>
            <Switch
              value={remindersEnabled}
              onValueChange={toggleReminders}
              disabled={busy}
              trackColor={{
                false: colors.border,
                true: colors.primarySoft,
              }}
              thumbColor={
                remindersEnabled ? colors.primary : colors.textSoft
              }
              ios_backgroundColor={colors.border}
              accessibilityLabel="Task notifications"
            />
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your data</Text>
        <View style={styles.card}>
          <View style={styles.dataGrid}>
            <DataStat label="Total" value={stats.total} styles={styles} />
            <DataStat label="Active" value={stats.active} styles={styles} />
            <DataStat
              label="Completed"
              value={stats.completed}
              styles={styles}
            />
          </View>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.actionRow,
              stats.completed === 0 && styles.actionDisabled,
              pressed && stats.completed > 0 && styles.pressed,
            ]}
            onPress={confirmClearCompleted}
            disabled={stats.completed === 0}
            accessibilityRole="button"
            accessibilityLabel="Clear completed tasks"
            accessibilityState={{ disabled: stats.completed === 0 }}
          >
            <Text
              style={[
                styles.actionLabel,
                stats.completed === 0 && styles.actionLabelDisabled,
              ]}
            >
              Clear completed
            </Text>
            <Text style={styles.actionChevron}>›</Text>
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={({ pressed }) => [
              styles.actionRow,
              stats.total === 0 && styles.actionDisabled,
              pressed && stats.total > 0 && styles.pressed,
            ]}
            onPress={confirmClearAll}
            disabled={stats.total === 0}
            accessibilityRole="button"
            accessibilityLabel="Delete all tasks"
            accessibilityState={{ disabled: stats.total === 0 }}
          >
            <Text
              style={[
                styles.actionLabel,
                styles.dangerLabel,
                stats.total === 0 && styles.actionLabelDisabled,
              ]}
            >
              Delete all tasks
            </Text>
            <Text style={styles.actionChevron}>›</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <InfoRow
            label="Appearance"
            value={isDark ? "Dark (system)" : "Light (system)"}
            styles={styles}
          />
          <View style={styles.divider} />
          <InfoRow label="Storage" value="On this device" styles={styles} />
          <View style={styles.divider} />
          <InfoRow label="Version" value="1.0.0" styles={styles} />
        </View>
      </View>

      <Text style={styles.footer}>
        Simple Todo keeps your tasks private. No account is required.
      </Text>
    </ScrollView>
  );
}

function DataStat({ label, value, styles }) {
  return (
    <View style={styles.dataStat}>
      <Text style={styles.dataValue}>{value}</Text>
      <Text style={styles.dataLabel}>{label}</Text>
    </View>
  );
}

function InfoRow({ label, value, styles }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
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
      paddingBottom: 32,
      gap: 18,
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
    section: {
      gap: 8,
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "800",
      letterSpacing: 0.7,
      textTransform: "uppercase",
      color: colors.textMuted,
      paddingLeft: 4,
    },
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 18,
      overflow: "hidden",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
    },
    rowText: {
      flex: 1,
      gap: 3,
    },
    rowTitle: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
    },
    rowDescription: {
      fontSize: 12,
      lineHeight: 17,
      color: colors.textMuted,
    },
    dataGrid: {
      flexDirection: "row",
      padding: 16,
      gap: 12,
    },
    dataStat: {
      flex: 1,
      gap: 2,
    },
    dataValue: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.text,
    },
    dataLabel: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.textMuted,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    actionDisabled: {
      opacity: 0.5,
    },
    actionLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
    dangerLabel: {
      color: colors.danger,
    },
    actionLabelDisabled: {
      color: colors.textSoft,
    },
    actionChevron: {
      fontSize: 20,
      lineHeight: 22,
      color: colors.textSoft,
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 13,
      paddingHorizontal: 16,
      gap: 12,
    },
    infoLabel: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
    },
    infoValue: {
      fontSize: 13,
      color: colors.textMuted,
    },
    footer: {
      textAlign: "center",
      fontSize: 11,
      lineHeight: 16,
      color: colors.textSoft,
      paddingHorizontal: 24,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
