import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Keyboard, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import BottomTabBar from "./src/components/BottomTabBar";
import TaskEditorModal from "./src/components/TaskEditorModal";
import UndoBanner from "./src/components/UndoBanner";
import { useTheme } from "./src/hooks/useTheme";
import { useTasks } from "./src/hooks/useTasks";
import CalendarScreen from "./src/screens/CalendarScreen";
import HomeScreen from "./src/screens/HomeScreen";
import SettingsScreen from "./src/screens/SettingsScreen";
import StatsScreen from "./src/screens/StatsScreen";
import { haptics } from "./src/utils/haptics";

const UNDO_TIMEOUT_MS = 5000;

export default function App() {
  return (
    <SafeAreaProvider>
      <TodoApp />
    </SafeAreaProvider>
  );
}

function TodoApp() {
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const {
    tasks,
    isLoading,
    remindersEnabled,
    enableReminders,
    disableReminders,
    addTask,
    toggleTask,
    editTask,
    updateTask,
    removeTask,
    clearCompleted,
    clearAll,
    restoreTasks,
  } = useTasks();

  const [tab, setTab] = useState("home");
  const [editor, setEditor] = useState(null);
  const [undo, setUndo] = useState(null);
  const undoTimer = useRef(null);

  useEffect(() => {
    return () => {
      if (undoTimer.current) {
        clearTimeout(undoTimer.current);
      }
    };
  }, []);

  const showUndo = useCallback((entries, message) => {
    if (undoTimer.current) {
      clearTimeout(undoTimer.current);
    }

    setUndo({ entries, message });
    undoTimer.current = setTimeout(() => {
      setUndo(null);
      undoTimer.current = null;
    }, UNDO_TIMEOUT_MS);
  }, []);

  const handleTabChange = (nextTab) => {
    if (nextTab === tab) {
      return;
    }

    Keyboard.dismiss();
    haptics.select();
    setTab(nextTab);
  };

  const handleQuickAdd = (text, options = {}) => {
    const added = addTask({
      text,
      categoryId: options.categoryId,
    });

    if (added) {
      Keyboard.dismiss();
      haptics.success();
    }

    return added;
  };

  const handleOpenCreate = (initialValues = {}) => {
    Keyboard.dismiss();
    setEditor({
      mode: "create",
      initialValues: {
        text: initialValues.text ?? "",
        categoryId: initialValues.categoryId,
        priority: initialValues.priority,
        dueAt: initialValues.dueAt,
        reminder: initialValues.reminder,
        favorite: initialValues.favorite,
      },
    });
  };

  const handleOpenEdit = (task) => {
    Keyboard.dismiss();
    setEditor({ mode: "edit", task });
  };

  const handleSaveTask = (details) => {
    if (!editor) {
      return;
    }

    if (editor.mode === "edit" && editor.task) {
      if (editTask(editor.task.id, details)) {
        setEditor(null);
        haptics.success();
      }

      return;
    }

    if (addTask(details)) {
      setEditor(null);
      haptics.success();
    }
  };

  const handleToggleTask = (task) => {
    toggleTask(task.id);
    haptics.select();
  };

  const handleToggleFavorite = (task) => {
    updateTask(task.id, { favorite: !task.favorite });
    haptics.select();
  };

  const handleDeleteTask = (task) => {
    const index = tasks.findIndex((item) => item.id === task.id);
    removeTask(task.id);
    setEditor(null);
    haptics.light();
    showUndo([{ task, index }], "Task deleted");
  };

  const handleClearCompleted = () => {
    const entries = tasks
      .map((task, index) => ({ task, index }))
      .filter(({ task }) => task.completed);

    if (entries.length === 0) {
      return;
    }

    clearCompleted();
    setEditor(null);
    haptics.warning();
    showUndo(
      entries,
      `${entries.length} completed task${entries.length === 1 ? "" : "s"} cleared`,
    );
  };

  const handleClearAll = () => {
    const entries = tasks.map((task, index) => ({ task, index }));

    if (entries.length === 0) {
      return;
    }

    clearAll();
    setEditor(null);
    haptics.warning();
    showUndo(entries, "All tasks deleted");
  };

  const handleUndo = () => {
    if (!undo) {
      return;
    }

    if (undoTimer.current) {
      clearTimeout(undoTimer.current);
      undoTimer.current = null;
    }

    restoreTasks(undo.entries);
    setUndo(null);
    haptics.select();
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      <View style={styles.screen}>
        {tab === "home" ? (
          <HomeScreen
            tasks={tasks}
            isLoading={isLoading}
            onQuickAdd={handleQuickAdd}
            onOpenCreate={handleOpenCreate}
            onEditTask={handleOpenEdit}
            onToggleTask={handleToggleTask}
            onToggleFavorite={handleToggleFavorite}
            onDeleteTask={handleDeleteTask}
            onClearCompleted={handleClearCompleted}
          />
        ) : null}

        {tab === "calendar" ? (
          <CalendarScreen
            tasks={tasks}
            onOpenCreate={handleOpenCreate}
            onEditTask={handleOpenEdit}
            onToggleTask={handleToggleTask}
            onToggleFavorite={handleToggleFavorite}
            onDeleteTask={handleDeleteTask}
          />
        ) : null}

        {tab === "stats" ? <StatsScreen tasks={tasks} /> : null}

        {tab === "settings" ? (
          <SettingsScreen
            tasks={tasks}
            remindersEnabled={remindersEnabled}
            enableReminders={enableReminders}
            disableReminders={disableReminders}
            onClearCompleted={handleClearCompleted}
            onClearAll={handleClearAll}
          />
        ) : null}
      </View>

      {undo ? <UndoBanner message={undo.message} onUndo={handleUndo} /> : null}

      <BottomTabBar value={tab} onChange={handleTabChange} />

      <TaskEditorModal
        key={editor ? `${editor.mode}-${editor.task?.id ?? "new"}` : "closed"}
        visible={Boolean(editor)}
        mode={editor?.mode ?? "create"}
        task={editor?.task ?? null}
        initialValues={editor?.initialValues ?? null}
        remindersEnabled={remindersEnabled}
        onClose={() => setEditor(null)}
        onSubmit={handleSaveTask}
        onDelete={
          editor?.task
            ? () => handleDeleteTask(editor.task)
            : undefined
        }
        onEnableReminders={enableReminders}
      />
    </SafeAreaView>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    screen: {
      flex: 1,
    },
  });
}
