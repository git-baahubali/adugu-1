"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { localDateKey } from "@/lib/dates";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, userId: user.id };
}

// ---------------------------------------------------------------- Goals

export async function createGoal(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const description = String(formData.get("description") ?? "").trim() || null;
  const target_date = String(formData.get("target_date") ?? "") || null;

  await supabase
    .from("goals")
    .insert({ user_id: userId, title, description, target_date });

  revalidatePath("/goals");
  revalidatePath("/");
}

export async function addStep(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const goal_id = String(formData.get("goal_id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!goal_id || !title) return;

  await supabase
    .from("goal_steps")
    .insert({ user_id: userId, goal_id, title });

  revalidatePath("/goals");
  revalidatePath("/");
}

export async function toggleStep(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = String(formData.get("id") ?? "");
  const goal_id = String(formData.get("goal_id") ?? "");
  const done = String(formData.get("done") ?? "") === "true";
  if (!id) return;

  await supabase.from("goal_steps").update({ done }).eq("id", id);

  // Log progress only when a step is *completed* (not when un-checking).
  if (done) {
    await supabase.from("progress_log").insert({
      user_id: userId,
      goal_id: goal_id || null,
      event_type: "step_done",
    });
  }

  revalidatePath("/goals");
  revalidatePath("/");
  revalidatePath("/dashboard");
}

export async function completeGoal(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase.from("goals").update({ status: "done" }).eq("id", id);
  await supabase.from("progress_log").insert({
    user_id: userId,
    goal_id: id,
    event_type: "goal_done",
  });

  revalidatePath("/goals");
  revalidatePath("/");
  revalidatePath("/dashboard");
}

export async function deleteGoal(formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("goals").delete().eq("id", id);
  revalidatePath("/goals");
  revalidatePath("/");
}

// ---------------------------------------------------------------- Journal

export async function saveJournal(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const content = String(formData.get("content") ?? "").trim();
  const moodRaw = String(formData.get("mood") ?? "");
  const mood = moodRaw ? Number(moodRaw) : null;
  const entry_date = String(formData.get("entry_date") ?? "") || localDateKey();
  if (!content) return;

  // One entry per day: upsert on (user_id, entry_date).
  await supabase.from("journal_entries").upsert(
    {
      user_id: userId,
      entry_date,
      content,
      mood,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,entry_date" }
  );

  // Log a "journal_written" event for today's streak (once per day).
  const { data: already } = await supabase
    .from("progress_log")
    .select("id")
    .eq("user_id", userId)
    .eq("event_type", "journal_written")
    .gte("created_at", `${entry_date}T00:00:00`)
    .lte("created_at", `${entry_date}T23:59:59`)
    .limit(1);

  if (!already || already.length === 0) {
    await supabase.from("progress_log").insert({
      user_id: userId,
      event_type: "journal_written",
    });
  }

  revalidatePath("/journal");
  revalidatePath("/");
  revalidatePath("/dashboard");
}

// ---------------------------------------------------------------- Affirmations

export async function addAffirmation(formData: FormData) {
  const { supabase, userId } = await requireUser();
  const text = String(formData.get("text") ?? "").trim();
  if (!text) return;
  await supabase.from("affirmations").insert({ user_id: userId, text });
  revalidatePath("/affirmations");
  revalidatePath("/");
}

export async function toggleAffirmation(formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("id") ?? "");
  const is_active = String(formData.get("is_active") ?? "") === "true";
  if (!id) return;
  await supabase.from("affirmations").update({ is_active }).eq("id", id);
  revalidatePath("/affirmations");
  revalidatePath("/");
}

export async function deleteAffirmation(formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await supabase.from("affirmations").delete().eq("id", id);
  revalidatePath("/affirmations");
  revalidatePath("/");
}
