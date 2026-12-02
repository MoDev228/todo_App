import * as Haptics from "expo-haptics";

function safely(run) {
  try {
    run().catch(() => {
      // Haptics are a nice-to-have; never let them break an action.
    });
  } catch {
    // Some platforms do not support haptics at all.
  }
}

export const haptics = {
  select: () => safely(() => Haptics.selectionAsync()),
  success: () =>
    safely(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
    ),
  warning: () =>
    safely(() =>
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
    ),
  light: () => safely(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
};
