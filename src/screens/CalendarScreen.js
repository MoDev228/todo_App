import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import EmptyState from "../components/EmptyState";
import TaskItem from "../components/TaskItem";
import { useTheme } from "../hooks/useTheme";
import { haptics } from "../utils/haptics";
import {
  addDays,
  dateAtTime,
  formatLongDate,
  formatMonthYear,
  getWeekDays,
  getWeekStart,
  isSameDay,
  toDayKey,
} from "../utils/dateUtils";

export default function CalendarScreen({
  tasks,
  onOpenCreate,
  onEditTask,
  onToggleTask,
  onToggleFavorite,
  onDeleteTask,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [weekStart, setWeekStart] = useState(() => getWeekStart(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  const countsByDay = useMemo(() => {
    const counts = new Map();

    tasks.forEach((task) => {
      if (typeof task.dueAt !== "number") {
        return;
      }

      const key = toDayKey(task.dueAt);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    return counts;
  }, [tasks]);

  const selectedTasks = useMemo(
    () =>
      tasks
        .filter(
          (task) =>
            typeof task.dueAt === "number" &&
            isSameDay(task.dueAt, selectedDate),
        )
        .sort((first, second) => first.dueAt - second.dueAt),
    [tasks, selectedDate],
  );

  const shiftWeek = (direction) => {
    setWeekStart((current) => addDays(current, direction * 7));
    setSelectedDate((current) => addDays(current, direction * 7));
    haptics.select();
  };

  const goToToday = () => {
    setWeekStart(getWeekStart(new Date()));
    setSelectedDate(new Date());
    haptics.select();
  };

  const addForSelectedDate = () => {
    onOpenCreate({
      dueAt: dateAtTime(selectedDate, 9).getTime(),
    });
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Plan ahead</Text>
        <Text style={styles.title} accessibilityRole="header">
          Calendar
        </Text>
      </View>

      <View style={styles.weekCard}>
        <View style={styles.weekHeader}>
          <Pressable
            style={({ pressed }) => [
              styles.navButton,
              pressed && styles.pressed,
            ]}
            onPress={() => shiftWeek(-1)}
            accessibilityRole="button"
            accessibilityLabel="Previous week"
          >
            <Text style={styles.navIcon}>‹</Text>
          </Pressable>

          <View style={styles.weekTitle}>
            <Text style={styles.month}>{formatMonthYear(weekStart)}</Text>
            <Pressable
              onPress={goToToday}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Go to today"
            >
              {({ pressed }) => (
                <Text style={[styles.todayLink, pressed && styles.pressed]}>
                  Today
                </Text>
              )}
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.navButton,
              pressed && styles.pressed,
            ]}
            onPress={() => shiftWeek(1)}
            accessibilityRole="button"
            accessibilityLabel="Next week"
          >
            <Text style={styles.navIcon}>›</Text>
          </Pressable>
        </View>

        <View style={styles.daysRow}>
          {weekDays.map((day) => {
            const selected = isSameDay(day.date, selectedDate);
            const count = countsByDay.get(day.key) ?? 0;

            return (
              <Pressable
                key={day.key}
                style={({ pressed }) => [
                  styles.day,
                  day.isToday && styles.dayToday,
                  selected && styles.daySelected,
                  pressed && styles.pressed,
                ]}
                onPress={() => setSelectedDate(day.date)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${formatLongDate(day.date)}, ${count} tasks`}
              >
                <Text
                  style={[
                    styles.weekday,
                    day.isToday && styles.dayTextToday,
                    selected && styles.dayTextSelected,
                  ]}
                >
                  {day.weekday}
                </Text>
                <Text
                  style={[
                    styles.dayNumber,
                    day.isToday && styles.dayTextToday,
                    selected && styles.dayTextSelected,
                  ]}
                >
                  {day.dayNumber}
                </Text>
                <View
                  style={[
                    styles.dayDot,
                    count > 0 && styles.dayDotActive,
                    selected && count > 0 && styles.dayDotSelected,
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.agendaHeader}>
        <View style={styles.agendaTitle}>
          <Text style={styles.agendaDate}>{formatLongDate(selectedDate)}</Text>
          <Text style={styles.agendaCount}>
            {selectedTasks.length} task{selectedTasks.length === 1 ? "" : "s"}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.pressed,
          ]}
          onPress={addForSelectedDate}
          accessibilityRole="button"
          accessibilityLabel="Add task for this day"
        >
          <Text style={styles.addLabel}>＋ Add</Text>
        </Pressable>
      </View>

      {selectedTasks.length === 0 ? (
        <EmptyState
          icon="▦"
          title="Nothing planned"
          message="This day is clear. Add a task with a due date to fill it."
          actionLabel="Add a task"
          onAction={addForSelectedDate}
        />
      ) : (
        <View style={styles.list}>
          {selectedTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={() => onToggleTask(task)}
              onToggleFavorite={() => onToggleFavorite(task)}
              onEdit={() => onEditTask(task)}
              onDelete={() => onDeleteTask(task)}
            />
          ))}
        </View>
      )}
    </ScrollView>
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
      gap: 16,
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
    weekCard: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 18,
      padding: 12,
      gap: 12,
    },
    weekHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    navButton: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
    },
    navIcon: {
      fontSize: 24,
      lineHeight: 26,
      color: colors.textMuted,
    },
    weekTitle: {
      flex: 1,
      alignItems: "center",
      gap: 1,
    },
    month: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.text,
      textTransform: "capitalize",
    },
    todayLink: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.primary,
    },
    daysRow: {
      flexDirection: "row",
      gap: 4,
    },
    day: {
      flex: 1,
      alignItems: "center",
      gap: 3,
      paddingVertical: 8,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "transparent",
    },
    dayToday: {
      borderColor: colors.primary,
    },
    daySelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    weekday: {
      fontSize: 10,
      fontWeight: "700",
      color: colors.textMuted,
      textTransform: "uppercase",
    },
    dayNumber: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.text,
    },
    dayTextToday: {
      color: colors.primary,
    },
    dayTextSelected: {
      color: colors.onPrimary,
    },
    dayDot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: "transparent",
    },
    dayDotActive: {
      backgroundColor: colors.primary,
    },
    dayDotSelected: {
      backgroundColor: colors.onPrimary,
    },
    agendaHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 12,
    },
    agendaTitle: {
      flex: 1,
      gap: 2,
    },
    agendaDate: {
      fontSize: 17,
      fontWeight: "800",
      color: colors.text,
      textTransform: "capitalize",
    },
    agendaCount: {
      fontSize: 12,
      color: colors.textMuted,
    },
    addButton: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 999,
      backgroundColor: colors.primarySoft,
    },
    addLabel: {
      fontSize: 12,
      fontWeight: "800",
      color: colors.primary,
    },
    list: {
      gap: 10,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
