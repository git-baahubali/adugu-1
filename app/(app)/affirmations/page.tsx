import { createClient } from "@/lib/supabase/server";
import type { Affirmation } from "@/lib/types";
import { affirmationOfTheDay } from "@/lib/affirmations";
import {
  addAffirmation,
  toggleAffirmation,
  deleteAffirmation,
} from "../actions";

export default async function AffirmationsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("affirmations")
    .select("*")
    .order("created_at", { ascending: true });

  const list = (data as Affirmation[]) ?? [];
  const today = affirmationOfTheDay(list);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Affirmations</h1>
        <p className="mt-1 text-sm text-slate-500">
          The words you repeat become the floor you stand on.
        </p>
      </header>

      {today && (
        <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 p-6 text-white shadow-md">
          <p className="text-xs uppercase tracking-wide text-indigo-100">
            Today
          </p>
          <p className="mt-2 text-xl font-medium leading-snug">
            “{today.text}”
          </p>
        </div>
      )}

      <form
        action={addAffirmation}
        className="flex gap-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5"
      >
        <input
          name="text"
          required
          placeholder="Write an affirmation that grounds you…"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Add
        </button>
      </form>

      <ul className="space-y-2">
        {list.map((a) => (
          <li
            key={a.id}
            className={`flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5 ${
              a.is_active ? "" : "opacity-50"
            }`}
          >
            <span className="text-sm text-slate-700">{a.text}</span>
            <div className="flex shrink-0 gap-1">
              <form action={toggleAffirmation}>
                <input type="hidden" name="id" value={a.id} />
                <input
                  type="hidden"
                  name="is_active"
                  value={(!a.is_active).toString()}
                />
                <button className="rounded-lg px-2 py-1 text-xs text-slate-500 hover:bg-slate-100">
                  {a.is_active ? "Mute" : "Unmute"}
                </button>
              </form>
              <form action={deleteAffirmation}>
                <input type="hidden" name="id" value={a.id} />
                <button className="rounded-lg px-2 py-1 text-xs text-slate-400 hover:bg-slate-100 hover:text-red-600">
                  🗑
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
