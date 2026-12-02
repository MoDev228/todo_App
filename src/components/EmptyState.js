import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTheme } from "../hooks/useTheme";

export default function EmptyState({
  icon = "✓",
  title,
  message,
  actionLabel,
  onAction,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          style={({ pressed }) => [
            styles.action,
            pressed && styles.actionPressed,
          ]}
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      alignItems: "center",
      paddingVertical: 36,
      paddingHorizontal: 16,
      gap: 8,
    },
    iconCircle: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.border,
      borderWidth: 1,
      marginBottom: 4,
    },
    icon: {
      fontSize: 24,
      color: colors.primary,
    },
    title: {
      fontSize: 17,
      fontWeight: "700",
      color: colors.text,
    },
    message: {
      maxWidth: 270,
      textAlign: "center",
      fontSize: 14,
      lineHeight: 20,
      color: colors.textMuted,
    },
    action: {
      marginTop: 8,
      paddingVertical: 9,
      paddingHorizontal: 16,
      borderRadius: 999,
      backgroundColor: colors.primary,
    },
    actionPressed: {
      opacity: 0.8,
    },
    actionLabel: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.onPrimary,
    },
  });
}
