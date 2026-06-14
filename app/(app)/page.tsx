import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type {
  Affirmation,
  Goal,
  GoalStep,
  JournalEntry,
  ProgressLog,
} from "@/lib/types";
import { localDateKey, prettyDate, currentStreak } from "@/lib/dates";
import { affirmationOfTheDay } from "@/lib/affirmations";
import { toggleStep, saveJournal } from "./actions";

export default async function TodayPage() {
  const supabase = await createClient();
  const today = localDateKey();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [
    { data: affs },
    { data: goalsData },
    { data: stepsData },
    { data: journal },
    { data: logs },
  ] = await Promise.all([
    supabase.from("affirmations").select("*"),
    supabase.from("goals").select("*").eq("status", "active"),
    supabase.from("goal_steps").select("*").eq("done", false),
    supabase
      .from("journal_entries")
      .select("*")
      .eq("entry_date", today)
      .maybeSingle(),
    supabase.from("progress_log").select("created_at"),
  ]);

  const affirmation = affirmationOfTheDay((affs as Affirmation[]) ?? []);
  const goals = (goalsData as Goal[]) ?? [];
  const openSteps = (stepsData as GoalStep[]) ?? [];
  const todayEntry = journal as JournalEntry | null;

  const activeDays = new Set(
    ((logs as Pick<ProgressLog, "created_at">[]) ?? []).map((l) =>
      localDateKey(new Date(l.created_at))
    )
  );
  const streak = currentStreak(activeDays);

  // A couple of next steps drawn from active goals.
  const goalTitle = new Map(goals.map((g) => [g.id, g.title]));
  const nextSteps = openSteps
    .filter((s) => goalTitle.has(s.goal_id))
    .slice(0, 5);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting}.
          </h1>
          <p className="mt-1 text-sm text-slate-500">{prettyDate(today)}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-indigo-600">{streak}🔥</div>
          <div className="text-[10px] uppercase tracking-wide text-slate-400">
            day streak
          </div>
        </div>
      </header>

      {/* Affirmation */}
      {affirmation && (
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 p-6 text-white shadow-md">
          <p className="text-xs uppercase tracking-wide text-indigo-100">
            Anchor for today
          </p>
          <p className="mt-2 text-xl font-medium leading-snug">
            “{affirmation.text}”
          </p>
        </div>
      )}

      {/* Today's story */}
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Today&apos;s story</h2>
          <Link href="/journal" className="text-xs text-indigo-600 hover:underline">
            History →
          </Link>
        </div>
        <form action={saveJournal} className="space-y-3">
          <input type="hidden" name="entry_date" value={today} />
          <textarea
            name="content"
            rows={3}
            required
            defaultValue={todayEntry?.content ?? ""}
            placeholder="One honest line about today is enough."
            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {todayEntry ? "Update" : "Save"}
          </button>
        </form>
      </section>

      {/* Next steps */}
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Next steps</h2>
          <Link href="/goals" className="text-xs text-indigo-600 hover:underline">
            All goals →
          </Link>
        </div>
        {nextSteps.length === 0 ? (
          <p className="text-sm text-slate-400">
            No open steps.{" "}
            <Link href="/goals" className="text-indigo-600 hover:underline">
              Add a goal
            </Link>{" "}
            to get moving.
          </p>
        ) : (
          <ul className="space-y-1">
            {nextSteps.map((s) => (
              <li key={s.id}>
                <form action={toggleStep} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="goal_id" value={s.goal_id} />
                  <input type="hidden" name="done" value="true" />
                  <button
                    aria-label="Mark step done"
                    className="flex h-5 w-5 items-center justify-center rounded border border-slate-300 bg-white text-xs hover:border-indigo-500"
                  />
                  <span className="text-sm text-slate-700">{s.title}</span>
                  <span className="ml-auto text-xs text-slate-400">
                    {goalTitle.get(s.goal_id)}
                  </span>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="pt-2 text-center text-xs text-slate-400">
        {user?.email}
      </p>
    </div>
  );
}
