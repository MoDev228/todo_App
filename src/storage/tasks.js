import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  CATEGORY_BY_ID,
  DEFAULT_CATEGORY_ID,
  DEFAULT_PRIORITY_ID,
  DEFAULT_REMINDER_ID,
  PRIORITY_BY_ID,
  REMINDER_BY_ID,
} from "../constants/tasks";

const STORAGE_KEY = "@simple-todo/tasks:v1";

const DEFAULT_TASK = {
  completed: false,
  favorite: false,
  categoryId: DEFAULT_CATEGORY_ID,
  priority: DEFAULT_PRIORITY_ID,
  dueAt: null,
  reminder: DEFAULT_REMINDER_ID,
  completedAt: null,
};

function isValidTask(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.id === "string" &&
    typeof value.text === "string" &&
    typeof value.completed === "boolean"
  );
}

function normalizeTask(task) {
  return {
    ...DEFAULT_TASK,
    ...task,
    text: task.text.trim(),
    createdAt:
      typeof task.createdAt === "number" ? task.createdAt : Date.now(),
    favorite: Boolean(task.favorite),
    categoryId: CATEGORY_BY_ID[task.categoryId]
      ? task.categoryId
      : DEFAULT_CATEGORY_ID,
    priority: PRIORITY_BY_ID[task.priority]
      ? task.priority
      : DEFAULT_PRIORITY_ID,
    dueAt: typeof task.dueAt === "number" ? task.dueAt : null,
    reminder: REMINDER_BY_ID[task.reminder]
      ? task.reminder
      : DEFAULT_REMINDER_ID,
    completedAt:
      task.completed && typeof task.completedAt === "number"
        ? task.completedAt
        : null,
  };
}

// Supports both the legacy bare-array format and the versioned envelope, so
// tasks created by previous builds are kept after the upgrade.
function normalizePayload(parsed) {
  if (Array.isArray(parsed)) {
    return { tasks: parsed, remindersEnabled: false };
  }

  if (parsed && Array.isArray(parsed.tasks)) {
    return {
      tasks: parsed.tasks,
      remindersEnabled: Boolean(parsed.remindersEnabled),
    };
  }

  return { tasks: [], remindersEnabled: false };
}

export async function loadTasks() {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return { tasks: [], remindersEnabled: false };
  }

  const parsed = JSON.parse(raw);
  const { tasks, remindersEnabled } = normalizePayload(parsed);

  return {
    tasks: tasks
      .filter(isValidTask)
      .filter((task) => task.text.trim().length > 0)
      .map(normalizeTask),
    remindersEnabled,
  };
}

export async function saveTasks(payload) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
