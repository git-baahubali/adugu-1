// Local-time date helpers. We key journal entries and streaks on the user's
// local calendar day (YYYY-MM-DD), not UTC, so "today" matches their clock.

export function localDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function prettyDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

// Given a set of local date keys with activity, count the current streak
// ending today (or yesterday — a streak survives until a full day is missed).
export function currentStreak(activeDays: Set<string>): number {
  let streak = 0;
  const cursor = new Date();

  // Allow the streak to "hold" if today has no activity yet but yesterday did.
  if (!activeDays.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDays.has(localDateKey(cursor))) return 0;
  }

  while (activeDays.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
