import { createClient } from "@/lib/supabase/server";
import type { JournalEntry } from "@/lib/types";
import { localDateKey, prettyDate } from "@/lib/dates";
import { saveJournal } from "../actions";

const MOODS = [
  { v: 1, e: "😞" },
  { v: 2, e: "😕" },
  { v: 3, e: "😐" },
  { v: 4, e: "🙂" },
  { v: 5, e: "😄" },
];

export default async function JournalPage() {
  const supabase = await createClient();
  const today = localDateKey();

  const { data } = await supabase
    .from("journal_entries")
    .select("*")
    .order("entry_date", { ascending: false });

  const entries = (data as JournalEntry[]) ?? [];
  const todayEntry = entries.find((e) => e.entry_date === today);
  const past = entries.filter((e) => e.entry_date !== today);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Daily story</h1>
        <p className="mt-1 text-sm text-slate-500">
          {prettyDate(today)} — what happened, what you noticed, what you chose.
        </p>
      </header>

      <form
        action={saveJournal}
        className="space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5"
      >
        <input type="hidden" name="entry_date" value={today} />
        <textarea
          name="content"
          rows={6}
          required
          defaultValue={todayEntry?.content ?? ""}
          placeholder="Today I…"
          className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-500">Mood:</span>
          {MOODS.map((m) => (
            <label key={m.v} className="cursor-pointer">
              <input
                type="radio"
                name="mood"
                value={m.v}
                defaultChecked={todayEntry?.mood === m.v}
                className="peer sr-only"
              />
              <span className="rounded-lg px-2 py-1 text-xl grayscale peer-checked:bg-indigo-50 peer-checked:grayscale-0">
                {m.e}
              </span>
            </label>
          ))}
          <button className="ml-auto rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {todayEntry ? "Update entry" : "Save entry"}
          </button>
        </div>
      </form>

      {past.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-500">Past entries</h2>
          {past.map((e) => (
            <article
              key={e.id}
              className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">
                  {prettyDate(e.entry_date)}
                </span>
                {e.mood && (
                  <span className="text-lg">
                    {MOODS.find((m) => m.v === e.mood)?.e}
                  </span>
                )}
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                {e.content}
              </p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
