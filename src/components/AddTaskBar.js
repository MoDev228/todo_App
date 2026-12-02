import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "../hooks/useTheme";

const MAX_LENGTH = 140;

export default function AddTaskBar({ onAdd, onOpenDetails, disabled = false }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [value, setValue] = useState("");
  const canAdd = !disabled && value.trim().length > 0;

  const submit = () => {
    if (!canAdd) {
      return;
    }

    onAdd(value);
    setValue("");
  };

  const openDetails = () => {
    onOpenDetails(value);
    setValue("");
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Add a task…"
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={setValue}
        onSubmitEditing={submit}
        returnKeyType="done"
        maxLength={MAX_LENGTH}
        editable={!disabled}
        accessibilityLabel="New task"
      />

      <Pressable
        style={({ pressed }) => [
          styles.detailsButton,
          pressed && !disabled && styles.pressed,
        ]}
        onPress={openDetails}
        disabled={disabled}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel="Add a task with details"
        accessibilityState={{ disabled }}
      >
        <Text
          style={[
            styles.detailsLabel,
            disabled && styles.detailsLabelDisabled,
          ]}
        >
          Details
        </Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          !canAdd && styles.buttonDisabled,
          pressed && canAdd && styles.pressed,
        ]}
        onPress={submit}
        disabled={!canAdd}
        accessibilityRole="button"
        accessibilityLabel="Add task"
        accessibilityState={{ disabled: !canAdd }}
      >
        <Text style={[styles.plus, !canAdd && styles.plusDisabled]}>+</Text>
      </Pressable>
    </View>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 10,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
    },
    input: {
      flex: 1,
      fontSize: 15,
      color: colors.text,
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderColor: colors.border,
      borderWidth: 1,
    },
    detailsButton: {
      paddingVertical: 10,
      paddingHorizontal: 4,
    },
    detailsLabel: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.primary,
    },
    detailsLabelDisabled: {
      color: colors.textSoft,
    },
    button: {
      width: 46,
      height: 46,
      borderRadius: 23,
      backgroundColor: colors.primary,
      justifyContent: "center",
      alignItems: "center",
    },
    buttonDisabled: {
      backgroundColor: colors.backgroundAlt,
    },
    pressed: {
      opacity: 0.75,
    },
    plus: {
      fontSize: 26,
      lineHeight: 30,
      fontWeight: "400",
      color: colors.onPrimary,
    },
    plusDisabled: {
      color: colors.textSoft,
    },
  });
}
