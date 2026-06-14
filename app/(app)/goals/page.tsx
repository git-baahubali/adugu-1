import { createClient } from "@/lib/supabase/server";
import type { Goal, GoalStep } from "@/lib/types";
import {
  createGoal,
  addStep,
  toggleStep,
  completeGoal,
  deleteGoal,
} from "../actions";

export default async function GoalsPage() {
  const supabase = await createClient();

  const { data: goals } = await supabase
    .from("goals")
    .select("*")
    .neq("status", "archived")
    .order("created_at", { ascending: false });

  const { data: steps } = await supabase
    .from("goal_steps")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const stepsByGoal = new Map<string, GoalStep[]>();
  for (const s of (steps as GoalStep[]) ?? []) {
    const arr = stepsByGoal.get(s.goal_id) ?? [];
    arr.push(s);
    stepsByGoal.set(s.goal_id, arr);
  }

  const list = (goals as Goal[]) ?? [];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Goals</h1>
        <p className="mt-1 text-sm text-slate-500">
          Big things become real one small step at a time.
        </p>
      </header>

      {/* New goal */}
      <form
        action={createGoal}
        className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5"
      >
        <input
          name="title"
          required
          placeholder="What do you want to reach?"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <textarea
          name="description"
          rows={2}
          placeholder="Why does it matter to you? (optional)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs text-slate-500">
            Target date
            <input
              name="target_date"
              type="date"
              className="ml-2 rounded-lg border border-slate-300 px-2 py-1 text-sm"
            />
          </label>
          <button className="ml-auto rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Add goal
          </button>
        </div>
      </form>

      {list.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400">
          No goals yet. Add your first one above.
        </p>
      )}

      <div className="space-y-5">
        {list.map((goal) => {
          const gSteps = stepsByGoal.get(goal.id) ?? [];
          const done = gSteps.filter((s) => s.done).length;
          const pct = gSteps.length
            ? Math.round((done / gSteps.length) * 100)
            : 0;

          return (
            <div
              key={goal.id}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">
                    {goal.title}{" "}
                    {goal.status === "done" && (
                      <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        done
                      </span>
                    )}
                  </h2>
                  {goal.description && (
                    <p className="mt-1 text-sm text-slate-500">
                      {goal.description}
                    </p>
                  )}
                  {goal.target_date && (
                    <p className="mt-1 text-xs text-slate-400">
                      Target: {goal.target_date}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  {goal.status !== "done" && (
                    <form action={completeGoal}>
                      <input type="hidden" name="id" value={goal.id} />
                      <button
                        title="Mark goal complete"
                        className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                      >
                        ✓ Complete
                      </button>
                    </form>
                  )}
                  <form action={deleteGoal}>
                    <input type="hidden" name="id" value={goal.id} />
                    <button
                      title="Delete goal"
                      className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      🗑
                    </button>
                  </form>
                </div>
              </div>

              {/* Progress bar */}
              {gSteps.length > 0 && (
                <div className="mt-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {done}/{gSteps.length} steps · {pct}%
                  </p>
                </div>
              )}

              {/* Steps */}
              <ul className="mt-4 space-y-1">
                {gSteps.map((s) => (
                  <li key={s.id}>
                    <form action={toggleStep} className="flex items-center gap-2">
                      <input type="hidden" name="id" value={s.id} />
                      <input type="hidden" name="goal_id" value={goal.id} />
                      <input type="hidden" name="done" value={(!s.done).toString()} />
                      <button
                        className={`flex h-5 w-5 items-center justify-center rounded border text-xs ${
                          s.done
                            ? "border-indigo-500 bg-indigo-500 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                        aria-label={s.done ? "Mark step undone" : "Mark step done"}
                      >
                        {s.done ? "✓" : ""}
                      </button>
                      <span
                        className={`text-sm ${
                          s.done ? "text-slate-400 line-through" : "text-slate-700"
                        }`}
                      >
                        {s.title}
                      </span>
                    </form>
                  </li>
                ))}
              </ul>

              {/* Add step */}
              <form action={addStep} className="mt-3 flex gap-2">
                <input type="hidden" name="goal_id" value={goal.id} />
                <input
                  name="title"
                  required
                  placeholder="Add a step…"
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                />
                <button className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200">
                  +
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
