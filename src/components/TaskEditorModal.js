import { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CATEGORIES,
  DEFAULT_CATEGORY_ID,
  DEFAULT_PRIORITY_ID,
  PRIORITIES,
  REMINDERS,
} from "../constants/tasks";
import { useTheme } from "../hooks/useTheme";
import {
  defaultDueDate,
  formatDueDate,
  formatTime,
  withDatePart,
  withTimePart,
} from "../utils/dateUtils";

const MAX_LENGTH = 140;

function createDraft(task, initialValues) {
  if (task) {
    return {
      text: task.text,
      favorite: Boolean(task.favorite),
      categoryId: task.categoryId ?? DEFAULT_CATEGORY_ID,
      priority: task.priority ?? DEFAULT_PRIORITY_ID,
      dueAt: typeof task.dueAt === "number" ? task.dueAt : null,
      reminder: task.reminder ?? "none",
    };
  }

  return {
    text: initialValues?.text ?? "",
    favorite: Boolean(initialValues?.favorite),
    categoryId: initialValues?.categoryId ?? DEFAULT_CATEGORY_ID,
    priority: initialValues?.priority ?? DEFAULT_PRIORITY_ID,
    dueAt:
      typeof initialValues?.dueAt === "number" ? initialValues.dueAt : null,
    reminder: initialValues?.reminder ?? "none",
  };
}

export default function TaskEditorModal({
  visible,
  mode = "create",
  task = null,
  initialValues = null,
  remindersEnabled,
  onClose,
  onSubmit,
  onDelete,
  onEnableReminders,
}) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(
    () => createStyles(colors, insets.bottom),
    [colors, insets.bottom],
  );
  const [draft, setDraft] = useState(() => createDraft(task, initialValues));

  const patch = (values) => {
    setDraft((current) => ({ ...current, ...values }));
  };

  const canSave = draft.text.trim().length > 0;
  const isEditing = mode === "edit";
  const dueDate = new Date(
    typeof draft.dueAt === "number" ? draft.dueAt : defaultDueDate(),
  );
  const hasDueDate = typeof draft.dueAt === "number";

  const setDueDate = (value) => {
    patch({
      dueAt: value,
      reminder: value === null ? "none" : draft.reminder,
    });
  };

  const openAndroidPicker = (pickerMode) => {
    if (!hasDueDate) {
      return;
    }

    DateTimePickerAndroid.open({
      value: dueDate,
      mode: pickerMode,
      is24Hour: true,
      onChange: (event, selected) => {
        if (event.type !== "set" || !selected) {
          return;
        }

        const nextDue =
          pickerMode === "date"
            ? withDatePart(dueDate, selected)
            : withTimePart(dueDate, selected);

        patch({ dueAt: nextDue.getTime() });
      },
    });
  };

  const submit = () => {
    const text = draft.text.trim();

    if (!text) {
      return;
    }

    onSubmit({
      text,
      favorite: draft.favorite,
      categoryId: draft.categoryId,
      priority: draft.priority,
      dueAt: hasDueDate ? draft.dueAt : null,
      reminder: hasDueDate ? draft.reminder : "none",
    });
  };

  const confirmDelete = () => {
    Alert.alert(
      "Delete task?",
      "This task will be removed. You can undo it right after.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: onDelete,
        },
      ],
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close task editor"
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.avoider}
        >
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <View style={styles.header}>
              <Text style={styles.heading}>
                {isEditing ? "Edit task" : "New task"}
              </Text>

              <Pressable
                style={({ pressed }) => [
                  styles.headerButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => patch({ favorite: !draft.favorite })}
                accessibilityRole="button"
                accessibilityState={{ selected: draft.favorite }}
                accessibilityLabel={
                  draft.favorite
                    ? "Remove from favorites"
                    : "Add to favorites"
                }
              >
                <Text
                  style={[
                    styles.headerStar,
                    draft.favorite && styles.headerStarActive,
                  ]}
                >
                  {draft.favorite ? "★" : "☆"}
                </Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.headerButton,
                  pressed && styles.pressed,
                ]}
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Text style={styles.closeIcon}>✕</Text>
              </Pressable>
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <TextInput
                style={styles.titleInput}
                value={draft.text}
                onChangeText={(text) => patch({ text })}
                placeholder="What needs to be done?"
                placeholderTextColor={colors.textMuted}
                maxLength={MAX_LENGTH}
                autoFocus={!isEditing}
                multiline
                accessibilityLabel="Task name"
              />

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Category</Text>
                <View style={styles.optionsRow}>
                  {CATEGORIES.map((category) => {
                    const selected = draft.categoryId === category.id;

                    return (
                      <Pressable
                        key={category.id}
                        style={({ pressed }) => [
                          styles.optionChip,
                          selected && {
                            borderColor: category.color,
                            backgroundColor: `${category.color}1A`,
                          },
                          pressed && styles.pressed,
                        ]}
                        onPress={() => patch({ categoryId: category.id })}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`Category ${category.label}`}
                      >
                        <View
                          style={[
                            styles.optionDot,
                            { backgroundColor: category.color },
                          ]}
                        />
                        <Text
                          style={[
                            styles.optionLabel,
                            selected && { color: category.color },
                          ]}
                        >
                          {category.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Priority</Text>
                <View style={styles.optionsRow}>
                  {PRIORITIES.map((priority) => {
                    const selected = draft.priority === priority.id;

                    return (
                      <Pressable
                        key={priority.id}
                        style={({ pressed }) => [
                          styles.optionChip,
                          styles.priorityChip,
                          selected && {
                            borderColor: priority.color,
                            backgroundColor: `${priority.color}1A`,
                          },
                          pressed && styles.pressed,
                        ]}
                        onPress={() => patch({ priority: priority.id })}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        accessibilityLabel={`Priority ${priority.label}`}
                      >
                        <Text
                          style={[
                            styles.optionLabel,
                            selected && { color: priority.color },
                          ]}
                        >
                          {priority.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionLabel}>Due date</Text>
                  {hasDueDate ? (
                    <Pressable
                      onPress={() => setDueDate(null)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Remove due date"
                    >
                      {({ pressed }) => (
                        <Text
                          style={[
                            styles.removeLink,
                            pressed && styles.pressed,
                          ]}
                        >
                          Remove
                        </Text>
                      )}
                    </Pressable>
                  ) : null}
                </View>

                {hasDueDate ? (
                  <View style={styles.dueCard}>
                    <Text style={styles.dueSummary}>
                      {formatDueDate(draft.dueAt)}
                    </Text>

                    {Platform.OS === "ios" ? (
                      <View style={styles.iosPickers}>
                        <DateTimePicker
                          value={dueDate}
                          mode="date"
                          display="compact"
                          themeVariant={isDark ? "dark" : "light"}
                          accentColor={colors.primary}
                          onChange={(event, selected) => {
                            if (selected) {
                              patch({
                                dueAt: withDatePart(
                                  dueDate,
                                  selected,
                                ).getTime(),
                              });
                            }
                          }}
                        />
                        <DateTimePicker
                          value={dueDate}
                          mode="time"
                          display="compact"
                          themeVariant={isDark ? "dark" : "light"}
                          accentColor={colors.primary}
                          onChange={(event, selected) => {
                            if (selected) {
                              patch({
                                dueAt: withTimePart(
                                  dueDate,
                                  selected,
                                ).getTime(),
                              });
                            }
                          }}
                        />
                      </View>
                    ) : Platform.OS === "android" ? (
                      <View style={styles.androidPickers}>
                        <Pressable
                          style={({ pressed }) => [
                            styles.pickerButton,
                            pressed && styles.pressed,
                          ]}
                          onPress={() => openAndroidPicker("date")}
                          accessibilityRole="button"
                          accessibilityLabel="Change due date"
                        >
                          <Text style={styles.pickerLabel}>Date</Text>
                        </Pressable>
                        <Pressable
                          style={({ pressed }) => [
                            styles.pickerButton,
                            pressed && styles.pressed,
                          ]}
                          onPress={() => openAndroidPicker("time")}
                          accessibilityRole="button"
                          accessibilityLabel="Change due time"
                        >
                          <Text style={styles.pickerLabel}>
                            {formatTime(dueDate)}
                          </Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                ) : (
                  <Pressable
                    style={({ pressed }) => [
                      styles.setDueButton,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => setDueDate(defaultDueDate().getTime())}
                    accessibilityRole="button"
                    accessibilityLabel="Set a due date"
                  >
                    <Text style={styles.setDueLabel}>＋ Set a due date</Text>
                  </Pressable>
                )}
              </View>

              {hasDueDate ? (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Reminder</Text>

                  {remindersEnabled ? (
                    <View style={styles.optionsRow}>
                      {REMINDERS.map((reminder) => {
                        const selected = draft.reminder === reminder.id;

                        return (
                          <Pressable
                            key={reminder.id}
                            style={({ pressed }) => [
                              styles.optionChip,
                              selected && styles.reminderSelected,
                              pressed && styles.pressed,
                            ]}
                            onPress={() =>
                              patch({ reminder: reminder.id })
                            }
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            accessibilityLabel={reminder.label}
                          >
                            <Text
                              style={[
                                styles.optionLabel,
                                selected && styles.reminderLabelSelected,
                              ]}
                            >
                              {reminder.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : (
                    <View style={styles.reminderNotice}>
                      <Text style={styles.reminderNoticeText}>
                        Reminders are turned off.
                      </Text>
                      <Pressable
                        onPress={onEnableReminders}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Enable task reminders"
                      >
                        {({ pressed }) => (
                          <Text
                            style={[
                              styles.reminderNoticeLink,
                              pressed && styles.pressed,
                            ]}
                          >
                            Turn on
                          </Text>
                        )}
                      </Pressable>
                    </View>
                  )}
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.footer}>
              {isEditing ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.deleteButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={confirmDelete}
                  accessibilityRole="button"
                  accessibilityLabel="Delete task"
                >
                  <Text style={styles.deleteLabel}>Delete</Text>
                </Pressable>
              ) : null}

              <Pressable
                style={({ pressed }) => [
                  styles.saveButton,
                  !canSave && styles.saveButtonDisabled,
                  pressed && canSave && styles.pressed,
                ]}
                onPress={submit}
                disabled={!canSave}
                accessibilityRole="button"
                accessibilityLabel={
                  isEditing ? "Save changes" : "Add task"
                }
                accessibilityState={{ disabled: !canSave }}
              >
                <Text
                  style={[
                    styles.saveLabel,
                    !canSave && styles.saveLabelDisabled,
                  ]}
                >
                  {isEditing ? "Save changes" : "Add task"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

function createStyles(colors, bottomInset) {
  return StyleSheet.create({
    root: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: colors.overlay,
    },
    avoider: {
      justifyContent: "flex-end",
    },
    sheet: {
      maxHeight: "92%",
      backgroundColor: colors.background,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      borderColor: colors.border,
      borderWidth: 1,
      paddingBottom: Math.max(bottomInset, 12),
    },
    handle: {
      alignSelf: "center",
      width: 38,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      marginTop: 10,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 20,
      paddingTop: 12,
    },
    heading: {
      flex: 1,
      fontSize: 20,
      fontWeight: "800",
      letterSpacing: -0.3,
      color: colors.text,
    },
    headerButton: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    headerStar: {
      fontSize: 21,
      lineHeight: 24,
      color: colors.textSoft,
    },
    headerStarActive: {
      color: colors.warning,
    },
    closeIcon: {
      fontSize: 17,
      color: colors.textMuted,
    },
    scroll: {
      flexGrow: 0,
      flexShrink: 1,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 18,
      gap: 18,
    },
    titleInput: {
      fontSize: 19,
      lineHeight: 26,
      fontWeight: "600",
      color: colors.text,
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 14,
      paddingVertical: 13,
      paddingHorizontal: 14,
      minHeight: 54,
      maxHeight: 120,
    },
    section: {
      gap: 9,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: "800",
      letterSpacing: 0.6,
      textTransform: "uppercase",
      color: colors.textMuted,
    },
    optionsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 7,
    },
    optionChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    priorityChip: {
      paddingHorizontal: 16,
    },
    optionDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    optionLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textMuted,
    },
    reminderSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    reminderLabelSelected: {
      color: colors.primary,
    },
    removeLink: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.danger,
    },
    dueCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 14,
      padding: 12,
      gap: 8,
    },
    dueSummary: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.text,
    },
    iosPickers: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    androidPickers: {
      flexDirection: "row",
      gap: 8,
    },
    pickerButton: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: colors.backgroundAlt,
    },
    pickerLabel: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primary,
    },
    setDueButton: {
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: colors.border,
      alignItems: "center",
    },
    setDueLabel: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.primary,
    },
    reminderNotice: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      padding: 12,
      borderRadius: 12,
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.border,
      borderWidth: 1,
    },
    reminderNoticeText: {
      flex: 1,
      fontSize: 12,
      color: colors.textMuted,
    },
    reminderNoticeLink: {
      fontSize: 12,
      fontWeight: "800",
      color: colors.primary,
    },
    footer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: 20,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    deleteButton: {
      paddingVertical: 13,
      paddingHorizontal: 16,
      borderRadius: 13,
      backgroundColor: colors.dangerSoft,
    },
    deleteLabel: {
      fontSize: 14,
      fontWeight: "700",
      color: colors.danger,
    },
    saveButton: {
      flex: 1,
      alignItems: "center",
      paddingVertical: 13,
      borderRadius: 13,
      backgroundColor: colors.primary,
    },
    saveButtonDisabled: {
      backgroundColor: colors.backgroundAlt,
    },
    saveLabel: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.onPrimary,
    },
    saveLabelDisabled: {
      color: colors.textSoft,
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
