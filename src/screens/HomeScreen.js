import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AddTaskBar from "../components/AddTaskBar";
import CategoryFilterRow from "../components/CategoryFilterRow";
import EmptyState from "../components/EmptyState";
import FilterTabs from "../components/FilterTabs";
import ProgressCard from "../components/ProgressCard";
import SearchBar from "../components/SearchBar";
import TaskItem from "../components/TaskItem";
import { CATEGORIES } from "../constants/tasks";
import { useTheme } from "../hooks/useTheme";
import { computeStats } from "../utils/stats";
import { formatLongDate } from "../utils/dateUtils";

export default function HomeScreen({
  tasks,
  isLoading,
  onQuickAdd,
  onOpenCreate,
  onEditTask,
  onToggleTask,
  onToggleFavorite,
  onDeleteTask,
  onClearCompleted,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [starredOnly, setStarredOnly] = useState(false);

  const stats = useMemo(() => computeStats(tasks), [tasks]);
  const normalizedQuery = query.trim().toLowerCase();

  const scopedTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (
          normalizedQuery &&
          !task.text.toLowerCase().includes(normalizedQuery)
        ) {
          return false;
        }

        if (categoryFilter !== "all" && task.categoryId !== categoryFilter) {
          return false;
        }

        if (starredOnly && !task.favorite) {
          return false;
        }

        return true;
      }),
    [tasks, normalizedQuery, categoryFilter, starredOnly],
  );

  const counts = useMemo(() => {
    const done = scopedTasks.filter((task) => task.completed).length;

    return {
      all: scopedTasks.length,
      active: scopedTasks.length - done,
      done,
    };
  }, [scopedTasks]);

  const categoryCounts = useMemo(() => {
    const base = tasks.filter((task) => {
      if (
        normalizedQuery &&
        !task.text.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }

      return !starredOnly || task.favorite;
    });

    return {
      all: base.length,
      ...Object.fromEntries(
        CATEGORIES.map((category) => [
          category.id,
          base.filter((task) => task.categoryId === category.id).length,
        ]),
      ),
    };
  }, [tasks, normalizedQuery, starredOnly]);

  const visibleTasks = useMemo(() => {
    if (filter === "active") {
      return scopedTasks.filter((task) => !task.completed);
    }

    if (filter === "done") {
      return scopedTasks.filter((task) => task.completed);
    }

    return scopedTasks;
  }, [scopedTasks, filter]);

  const emptyState = useMemo(() => {
    if (normalizedQuery) {
      return {
        icon: "⌕",
        title: "No matching tasks",
        message: `Nothing matches “${query.trim()}”. Try another search.`,
      };
    }

    if (starredOnly) {
      return {
        icon: "★",
        title: "No favorite tasks",
        message: "Tap the star on a task to keep it close at hand.",
      };
    }

    if (categoryFilter !== "all") {
      return {
        icon: "◈",
        title: "Nothing in this category",
        message: "Add a task here or switch to another category.",
      };
    }

    if (filter === "active") {
      return {
        icon: "✓",
        title: "All caught up",
        message: "You have no active tasks left. Enjoy the break!",
      };
    }

    if (filter === "done") {
      return {
        icon: "◷",
        title: "Nothing completed yet",
        message: "Tick off a task and it will show up here.",
      };
    }

    return {
      icon: "+",
      title: "No tasks yet",
      message: "Add your first task with the field below to get started.",
    };
  }, [normalizedQuery, query, starredOnly, categoryFilter, filter]);

  const handleQuickAdd = (text) => {
    const categoryId =
      categoryFilter === "all" ? undefined : categoryFilter;
    const added = onQuickAdd(text, { categoryId });

    if (added) {
      setQuery("");
      setFilter("all");
      setStarredOnly(false);
    }
  };

  const handleOpenDetails = (text) => {
    setQuery("");
    setFilter("all");
    setStarredOnly(false);
    onOpenCreate({
      text,
      categoryId: categoryFilter === "all" ? undefined : categoryFilter,
    });
  };

  const showToolbar = !isLoading && tasks.length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.date}>{formatLongDate(new Date())}</Text>
              <Text style={styles.title} accessibilityRole="header">
                My tasks
              </Text>
            </View>
            {!isLoading ? (
              <View style={styles.openChip}>
                <Text style={styles.openValue}>{stats.active}</Text>
                <Text style={styles.openLabel}>open</Text>
              </View>
            ) : null}
          </View>

          <SearchBar value={query} onChangeText={setQuery} />

          {isLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.primary} />
              <Text style={styles.loadingText}>Loading your tasks…</Text>
            </View>
          ) : (
            <>
              {tasks.length > 0 ? (
                <ProgressCard
                  total={stats.total}
                  completed={stats.completed}
                  active={stats.active}
                  overdue={stats.overdue}
                  dueToday={stats.dueToday}
                  onClearCompleted={onClearCompleted}
                />
              ) : null}

              {showToolbar ? (
                <View style={styles.toolbar}>
                  <CategoryFilterRow
                    value={categoryFilter}
                    counts={categoryCounts}
                    onChange={setCategoryFilter}
                  />

                  <View style={styles.filterRow}>
                    <View style={styles.filterTabs}>
                      <FilterTabs
                        value={filter}
                        counts={counts}
                        onChange={setFilter}
                      />
                    </View>

                    <Pressable
                      style={({ pressed }) => [
                        styles.starToggle,
                        starredOnly && styles.starToggleActive,
                        pressed && styles.starTogglePressed,
                      ]}
                      onPress={() => setStarredOnly((current) => !current)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: starredOnly }}
                      accessibilityLabel={
                        starredOnly
                          ? "Show all tasks"
                          : "Show favorite tasks only"
                      }
                    >
                      <Text
                        style={[
                          styles.starToggleIcon,
                          starredOnly && styles.starToggleIconActive,
                        ]}
                      >
                        {starredOnly ? "★" : "☆"}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              {visibleTasks.length === 0 ? (
                <EmptyState
                  icon={emptyState.icon}
                  title={emptyState.title}
                  message={emptyState.message}
                  actionLabel={
                    normalizedQuery || starredOnly || categoryFilter !== "all"
                      ? "Clear filters"
                      : undefined
                  }
                  onAction={
                    normalizedQuery || starredOnly || categoryFilter !== "all"
                      ? () => {
                          setQuery("");
                          setStarredOnly(false);
                          setCategoryFilter("all");
                          setFilter("all");
                        }
                      : undefined
                  }
                />
              ) : (
                <View style={styles.list}>
                  {visibleTasks.map((task) => (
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
            </>
          )}
        </ScrollView>

        <AddTaskBar
          onAdd={handleQuickAdd}
          onOpenDetails={handleOpenDetails}
          disabled={isLoading}
        />
      </View>
    </KeyboardAvoidingView>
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
      paddingBottom: 24,
      gap: 14,
      flexGrow: 1,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    headerText: {
      flex: 1,
      gap: 3,
    },
    date: {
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
    openChip: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 4,
      paddingVertical: 7,
      paddingHorizontal: 11,
      borderRadius: 999,
      backgroundColor: colors.primarySoft,
    },
    openValue: {
      fontSize: 15,
      fontWeight: "800",
      color: colors.primary,
    },
    openLabel: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.primary,
    },
    loading: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      paddingVertical: 70,
    },
    loadingText: {
      fontSize: 14,
      color: colors.textMuted,
    },
    toolbar: {
      gap: 12,
    },
    filterRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    filterTabs: {
      flex: 1,
    },
    starToggle: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceAlt,
      borderColor: colors.border,
      borderWidth: 1,
    },
    starToggleActive: {
      backgroundColor: colors.warningSoft,
      borderColor: colors.warning,
    },
    starTogglePressed: {
      opacity: 0.7,
    },
    starToggleIcon: {
      fontSize: 20,
      lineHeight: 23,
      color: colors.textSoft,
    },
    starToggleIconActive: {
      color: colors.warning,
    },
    list: {
      gap: 10,
      marginTop: 2,
    },
  });
}
