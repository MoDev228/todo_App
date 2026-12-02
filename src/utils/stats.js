import { CATEGORIES, PRIORITIES } from "../constants/tasks";
import { getLastDays, isSameDay, isToday, toDayKey } from "./dateUtils";

export function computeStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const now = Date.now();

  return {
    total,
    completed,
    active: total - completed,
    overdue: tasks.filter(
      (task) => !task.completed && typeof task.dueAt === "number" && task.dueAt < now,
    ).length,
    starred: tasks.filter((task) => task.favorite).length,
    dueToday: tasks.filter(
      (task) =>
        !task.completed &&
        typeof task.dueAt === "number" &&
        isSameDay(task.dueAt, now),
    ).length,
    completedToday: tasks.filter(
      (task) => task.completedAt && isToday(task.completedAt),
    ).length,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

export function computePriorityBreakdown(tasks) {
  return PRIORITIES.map((priority) => ({
    ...priority,
    count: tasks.filter((task) => task.priority === priority.id).length,
  }));
}

export function computeCategoryBreakdown(tasks) {
  return CATEGORIES.map((category) => ({
    ...category,
    count: tasks.filter((task) => task.categoryId === category.id).length,
  }));
}

export function computeCompletionHistory(tasks, days = 7) {
  const counts = new Map();

  tasks.forEach((task) => {
    if (!task.completedAt) {
      return;
    }

    const key = toDayKey(task.completedAt);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  return getLastDays(days).map((day) => ({
    ...day,
    count: counts.get(day.key) ?? 0,
  }));
}
