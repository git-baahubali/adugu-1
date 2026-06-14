import { createClient } from "@/lib/supabase/server";
import type { Goal, ProgressLog } from "@/lib/types";
import { localDateKey, currentStreak } from "@/lib/dates";

const EVENT_LABEL: Record<string, string> = {
  step_done: "Completed a step",
  journal_written: "Wrote a daily story",
  goal_done: "Reached a goal 🎉",
};

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-black/5">
      <div className="text-3xl font-bold text-indigo-600">{value}</div>
      <div className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-400">
        {label}
      </div>
    </div>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();

  const [{ data: goalsData }, { data: logData }] = await Promise.all([
    supabase.from("goals").select("*"),
    supabase
      .from("progress_log")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  const goals = (goalsData as Goal[]) ?? [];
  const logs = (logData as ProgressLog[]) ?? [];

  // Streak: any day with at least one progress event counts.
  const activeDays = new Set(
    logs.map((l) => localDateKey(new Date(l.created_at)))
  );
  const streak = currentStreak(activeDays);

  const activeGoals = goals.filter((g) => g.status === "active").length;
  const doneGoals = goals.filter((g) => g.status === "done").length;

  // Steps completed in the last 7 days.
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const stepsThisWeek = logs.filter(
    (l) => l.event_type === "step_done" && new Date(l.created_at) >= weekAgo
  ).length;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Your progress</h1>
        <p className="mt-1 text-sm text-slate-500">
          Proof that showing up adds up.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Day streak" value={`${streak}🔥`} />
        <Stat label="Active goals" value={activeGoals} />
        <Stat label="Goals reached" value={doneGoals} />
        <Stat label="Steps / 7 days" value={stepsThisWeek} />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-slate-500">
          Recent activity
        </h2>
        {logs.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400">
            Nothing yet. Check off a step or write today&apos;s story to start
            your streak.
          </p>
        ) : (
          <ul className="space-y-2">
            {logs.slice(0, 20).map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm shadow-sm ring-1 ring-black/5"
              >
                <span className="text-slate-700">
                  {EVENT_LABEL[l.event_type] ?? l.event_type}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(l.created_at).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
