export type GoalStatus = "active" | "done" | "archived";

export type Goal = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  target_date: string | null;
  status: GoalStatus;
  created_at: string;
};

export type GoalStep = {
  id: string;
  goal_id: string;
  user_id: string;
  title: string;
  done: boolean;
  sort_order: number;
  created_at: string;
};

export type Affirmation = {
  id: string;
  user_id: string;
  text: string;
  is_active: boolean;
  created_at: string;
};

export type JournalEntry = {
  id: string;
  user_id: string;
  entry_date: string;
  content: string;
  mood: number | null;
  created_at: string;
  updated_at: string;
};

export type ProgressEventType = "step_done" | "journal_written" | "goal_done";

export type ProgressLog = {
  id: string;
  user_id: string;
  goal_id: string | null;
  event_type: ProgressEventType;
  created_at: string;
};
