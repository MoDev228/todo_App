import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import {
  DEFAULT_CATEGORY_ID,
  DEFAULT_PRIORITY_ID,
  DEFAULT_REMINDER_ID,
} from "../constants/tasks";
import { loadTasks, saveTasks } from "../storage/tasks";
import {
  requestExactAlarmPermission,
  requestNotificationPermission,
  syncTaskNotifications,
} from "../services/notificationService";

const STORAGE_VERSION = 2;

function createTaskId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const hasHydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      try {
        const stored = await loadTasks();
        if (!cancelled) {
          setTasks(stored.tasks);
          setRemindersEnabled(stored.remindersEnabled);
        }
      } catch (error) {
        console.warn("Unable to load tasks", error);
      } finally {
        if (!cancelled) {
          hasHydrated.current = true;
          setIsLoading(false);
        }
      }
    }

    hydrate();

    return () => {
      cancelled = true;
    };
  }, []);

  // Saves the snapshot after every change, once the initial restore is done.
  useEffect(() => {
    if (!hasHydrated.current) {
      return;
    }

    saveTasks({
      version: STORAGE_VERSION,
      tasks,
      remindersEnabled,
    }).catch((error) => {
      console.warn("Unable to save tasks", error);
    });
  }, [tasks, remindersEnabled, isLoading]);

  // Reschedules local reminders from the current task list.
  useEffect(() => {
    if (!hasHydrated.current || !remindersEnabled) {
      return;
    }

    syncTaskNotifications(tasks).catch((error) => {
      console.warn("Unable to sync reminders", error);
    });
  }, [tasks, remindersEnabled, isLoading]);

  const addTask = useCallback((task) => {
    const text = typeof task === "string" ? task : task?.text;
    const trimmed = typeof text === "string" ? text.trim() : "";

    if (!trimmed) {
      return false;
    }

    const details = typeof task === "string" ? {} : task;

    setTasks((current) => [
      {
        id: createTaskId(),
        text: trimmed,
        completed: false,
        favorite: Boolean(details.favorite),
        categoryId: details.categoryId ?? DEFAULT_CATEGORY_ID,
        priority: details.priority ?? DEFAULT_PRIORITY_ID,
        dueAt: typeof details.dueAt === "number" ? details.dueAt : null,
        reminder: details.reminder ?? DEFAULT_REMINDER_ID,
        createdAt: Date.now(),
        completedAt: null,
      },
      ...current,
    ]);

    return true;
  }, []);

  const toggleTask = useCallback((id) => {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) {
          return task;
        }

        const completed = !task.completed;
        return {
          ...task,
          completed,
          completedAt: completed ? Date.now() : null,
        };
      }),
    );
  }, []);

  const editTask = useCallback((id, details) => {
    const base = typeof details === "string" ? { text: details } : details;
    const trimmed =
      typeof base?.text === "string" ? base.text.trim() : "";

    if (!trimmed) {
      return false;
    }

    const has = (key) => Object.prototype.hasOwnProperty.call(base, key);

    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) {
          return task;
        }

        return {
          ...task,
          text: trimmed,
          favorite: has("favorite") ? Boolean(base.favorite) : task.favorite,
          categoryId: has("categoryId") ? base.categoryId : task.categoryId,
          priority: has("priority") ? base.priority : task.priority,
          dueAt: has("dueAt") ? base.dueAt : task.dueAt,
          reminder: has("reminder") ? base.reminder : task.reminder,
        };
      }),
    );

    return true;
  }, []);

  const updateTask = useCallback((id, patch) => {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );
  }, []);

  const removeTask = useCallback((id) => {
    setTasks((current) => current.filter((task) => task.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setTasks((current) => current.filter((task) => !task.completed));
  }, []);

  const clearAll = useCallback(() => {
    setTasks([]);
  }, []);

  // Re-inserts removed tasks at their original position (for undo).
  const restoreTasks = useCallback((entries) => {
    if (!entries || entries.length === 0) {
      return;
    }

    setTasks((current) => {
      const next = [...current];
      const existingIds = new Set(next.map((task) => task.id));

      [...entries]
        .sort((a, b) => a.index - b.index)
        .forEach(({ task, index }) => {
          if (existingIds.has(task.id)) {
            return;
          }

          next.splice(
            Math.max(0, Math.min(index, next.length)),
            0,
            task,
          );
          existingIds.add(task.id);
        });

      return next;
    });
  }, []);

  const enableReminders = useCallback(async () => {
    const granted = await requestNotificationPermission();

    if (granted) {
      setRemindersEnabled(true);
      requestExactAlarmPermission();
    } else {
      Alert.alert(
        "Notifications disabled",
        "Allow notifications in your device settings to receive task reminders.",
      );
    }

    return granted;
  }, []);

  const disableReminders = useCallback(() => {
    setRemindersEnabled(false);
    syncTaskNotifications([]).catch(() => {
      // Nothing to do if the platform refuses to cancel reminders.
    });
  }, []);

  return {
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
  };
}
