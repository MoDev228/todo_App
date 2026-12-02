import * as Notifications from "expo-notifications";
import {
  AndroidImportance,
  IosAuthorizationStatus,
} from "expo-notifications";
import { Platform } from "react-native";
import { CATEGORY_BY_ID, REMINDER_BY_ID } from "../constants/tasks";
import { formatTime } from "../utils/dateUtils";

const CHANNEL_ID = "task-reminders";

// Show reminders even when the app is in the foreground.
if (Platform.OS !== "web") {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch (error) {
    console.warn("Unable to configure notifications", error);
  }
}

export async function getNotificationPermission() {
  if (Platform.OS === "web") {
    return false;
  }

  try {
    const settings = await Notifications.getPermissionsAsync();

    return Boolean(
      settings.granted ||
        settings.ios?.status === IosAuthorizationStatus.PROVISIONAL,
    );
  } catch {
    return false;
  }
}

export async function requestNotificationPermission() {
  if (Platform.OS === "web") {
    return false;
  }

  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "Task reminders",
        importance: AndroidImportance.HIGH,
        vibrationPattern: [0, 200, 120, 200],
        sound: "default",
      });
    } catch (error) {
      console.warn("Unable to create notification channel", error);
    }
  }

  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) {
      return true;
    }

    const requested = await Notifications.requestPermissionsAsync();

    return Boolean(
      requested.granted ||
        requested.ios?.status === IosAuthorizationStatus.PROVISIONAL,
    );
  } catch (error) {
    console.warn("Unable to request notification permission", error);
    return false;
  }
}

// Exact alarms make reminders fire on time on Android 12+. The permission is
// optional: without it, reminders still arrive using best-effort delivery.
export async function requestExactAlarmPermission() {
  if (Platform.OS !== "android") {
    return;
  }

  try {
    const status = await Notifications.getExactAlarmPermissionsAsync();

    if (!status.granted && status.canAskAgain) {
      await Notifications.requestExactAlarmPermissionsAsync();
    }
  } catch {
    // Expo Go does not declare this permission, and that is fine.
  }
}

// Formats the due date as an absolute day and time, so a reminder scheduled
// for "1 day before" still reads correctly when it actually fires.
function formatNotificationDue(dueAt) {
  const date = new Date(dueAt);
  const day = date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return `${day} · ${formatTime(date)}`;
}

// Keeps scheduled reminders in sync with the current tasks. Called after
// every change: the number of tasks is small, so rescheduling everything is
// simpler and avoids stale reminders.
let syncQueue = Promise.resolve();

export function syncTaskNotifications(tasks) {
  if (Platform.OS === "web") {
    return syncQueue;
  }

  // Run syncs one after another so overlapping updates cannot leave stale
  // reminders behind (each sync first cancels everything already scheduled).
  const snapshot = tasks.map((task) => ({ ...task }));
  syncQueue = syncQueue
    .catch(() => {
      // Keep the queue usable after a failed run.
    })
    .then(() => runSync(snapshot))
    .catch((error) => {
      console.warn("Unable to sync reminders", error);
    });

  return syncQueue;
}

async function runSync(tasks) {
  const now = Date.now();
  const planned = [];

  tasks.forEach((task) => {
    if (task.completed || !task.dueAt || task.reminder === "none") {
      return;
    }

    const reminder = REMINDER_BY_ID[task.reminder];
    if (!reminder || reminder.offsetMs === null) {
      return;
    }

    const fireAt = task.dueAt - reminder.offsetMs;
    if (fireAt <= now) {
      return;
    }

    planned.push({ task, fireAt });
  });

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.warn("Unable to reset reminders", error);
    return;
  }

  for (const { task, fireAt } of planned) {
    const category = CATEGORY_BY_ID[task.categoryId];
    const dueText = formatNotificationDue(task.dueAt);
    const body = category
      ? `${category.label} · due ${dueText}`
      : `Due ${dueText}`;

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: task.text,
          body,
          data: { taskId: task.id },
          sound: "default",
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(fireAt),
          channelId: CHANNEL_ID,
          delivery: "bestEffort",
        },
      });
    } catch (error) {
      console.warn("Unable to schedule reminder", error);
    }
  }
}
