import type { Affirmation } from "./types";
import { localDateKey } from "./dates";

// Deterministically pick one active affirmation per local day, rotating through
// the list so it feels fresh but is stable across reloads within a day.
export function affirmationOfTheDay(
  affirmations: Affirmation[],
  dayKey: string = localDateKey()
): Affirmation | null {
  const active = affirmations.filter((a) => a.is_active);
  if (active.length === 0) return null;

  // Turn the date key into a stable integer index.
  const seed = dayKey.replace(/-/g, "");
  const n = Number(seed) % active.length;
  return active[n];
}
