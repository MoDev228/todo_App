export const DEFAULT_CATEGORY_ID = "personal";
export const DEFAULT_PRIORITY_ID = "medium";
export const DEFAULT_REMINDER_ID = "none";

export const CATEGORIES = [
  { id: "work", label: "Work", color: "#2563EB" },
  { id: "personal", label: "Personal", color: "#7C3AED" },
  { id: "studies", label: "Studies", color: "#059669" },
  { id: "health", label: "Health", color: "#EA580C" },
  { id: "other", label: "Other", color: "#64748B" },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category]),
);

export const PRIORITIES = [
  {
    id: "low",
    label: "Low",
    color: "#059669",
    soft: "#D1FAE5",
    rank: 1,
  },
  {
    id: "medium",
    label: "Medium",
    color: "#D97706",
    soft: "#FEF3C7",
    rank: 2,
  },
  {
    id: "high",
    label: "High",
    color: "#DC2626",
    soft: "#FEE2E2",
    rank: 3,
  },
];

export const PRIORITY_BY_ID = Object.fromEntries(
  PRIORITIES.map((priority) => [priority.id, priority]),
);

export const REMINDERS = [
  { id: "none", label: "No reminder", offsetMs: null },
  { id: "at_due", label: "At due time", offsetMs: 0 },
  { id: "5m", label: "5 min before", offsetMs: 5 * 60 * 1000 },
  { id: "1h", label: "1 hour before", offsetMs: 60 * 60 * 1000 },
  { id: "1d", label: "1 day before", offsetMs: 24 * 60 * 60 * 1000 },
];

export const REMINDER_BY_ID = Object.fromEntries(
  REMINDERS.map((reminder) => [reminder.id, reminder]),
);

export const FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "done", label: "Done" },
];
