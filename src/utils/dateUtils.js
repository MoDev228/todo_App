export function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function addDays(value, amount) {
  const date = new Date(value);
  date.setDate(date.getDate() + amount);
  return date;
}

export function isSameDay(first, second) {
  const a = new Date(first);
  const b = new Date(second);

  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(value) {
  return isSameDay(value, new Date());
}

export function isOverdue(dueAt) {
  return typeof dueAt === "number" && dueAt < Date.now();
}

export function toDayKey(value) {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatTime(value) {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDueDate(dueAt) {
  if (typeof dueAt !== "number") {
    return "";
  }

  const date = new Date(dueAt);
  const now = new Date();

  if (isSameDay(date, now)) {
    return `Today · ${formatTime(date)}`;
  }

  const tomorrow = addDays(now, 1);
  if (isSameDay(date, tomorrow)) {
    return `Tomorrow · ${formatTime(date)}`;
  }

  const yesterday = addDays(now, -1);
  if (isSameDay(date, yesterday)) {
    return `Yesterday · ${formatTime(date)}`;
  }

  const day = date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }),
  });

  return `${day} · ${formatTime(date)}`;
}

export function formatLongDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function formatMonthYear(value) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export function formatDayShort(value) {
  return new Date(value).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
  });
}

export function formatWeekdayNarrow(value) {
  return new Date(value).toLocaleDateString(undefined, { weekday: "narrow" });
}

export function getWeekStart(value) {
  const date = startOfDay(value);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  return addDays(date, diff);
}

export function getWeekDays(start) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index);

    return {
      date,
      key: toDayKey(date),
      weekday: formatWeekdayNarrow(date),
      dayNumber: date.getDate(),
      isToday: isToday(date),
    };
  });
}

export function dateAtTime(value, hours, minutes = 0) {
  const date = new Date(value);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export function withDatePart(base, selected) {
  const date = new Date(base);
  date.setFullYear(
    selected.getFullYear(),
    selected.getMonth(),
    selected.getDate(),
  );
  return date;
}

export function withTimePart(base, selected) {
  const date = new Date(base);
  date.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
  return date;
}

export function defaultDueDate() {
  const date = new Date(Date.now() + 60 * 60 * 1000);
  date.setSeconds(0, 0);
  return date;
}

export function getLastDays(count) {
  const today = startOfDay(new Date());
  const days = [];

  for (let index = count - 1; index >= 0; index -= 1) {
    const date = addDays(today, -index);
    days.push({
      date,
      key: toDayKey(date),
      label: date.toLocaleDateString(undefined, { weekday: "narrow" }),
      shortLabel: date.toLocaleDateString(undefined, { weekday: "short" }),
    });
  }

  return days;
}
