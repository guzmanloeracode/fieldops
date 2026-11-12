// The hero's dispatch board (SITE-02): layout of the sample day. Text (names, job titles, customers) lives in
// messages/<locale>/home.json under board.*; everything here is fictional sample data.

/** The board's day runs from 08:00 to 17:00. */
export const DAY_START = 8;
export const DAY_HOURS = 9;
export const HOUR_LABELS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
/** The "now" line, in hours. */
export const NOW = 10.35;

export const LANES = ["l1", "l2", "l3", "l4"] as const;
export type LaneId = (typeof LANES)[number];

export type JobState = "completed" | "inProgress" | "scheduled" | "enRoute";
export type Tone = "sky" | "violet" | "amber" | "emerald" | "rose";

export interface BoardJob {
  id: string;
  lane: number;
  start: number;
  end: number;
  number: string;
  state: JobState;
  tone: Tone;
  /** Scene roles the animation looks for (data-scene). */
  scene?: "active" | "conflict-partner" | "incoming";
}

export const JOBS: BoardJob[] = [
  { id: "j1", lane: 0, start: 8, end: 9.5, number: "JOB-000131", state: "completed", tone: "emerald" },
  {
    id: "j2",
    lane: 0,
    start: 10,
    end: 11.75,
    number: "JOB-000136",
    state: "enRoute",
    tone: "violet",
    scene: "active",
  },
  { id: "j3", lane: 0, start: 13.5, end: 15, number: "JOB-000139", state: "scheduled", tone: "sky" },
  { id: "j4", lane: 1, start: 8.5, end: 10.25, number: "JOB-000132", state: "completed", tone: "emerald" },
  {
    id: "j5",
    lane: 1,
    start: 11,
    end: 12.5,
    number: "JOB-000137",
    state: "scheduled",
    tone: "sky",
    scene: "conflict-partner",
  },
  { id: "j6", lane: 1, start: 14, end: 15.75, number: "JOB-000140", state: "scheduled", tone: "sky" },
  { id: "j7", lane: 2, start: 8.25, end: 10.75, number: "JOB-000133", state: "inProgress", tone: "amber" },
  { id: "j10", lane: 2, start: 14.5, end: 16.5, number: "JOB-000141", state: "scheduled", tone: "sky" },
  { id: "j8", lane: 3, start: 8, end: 10.5, number: "JOB-000134", state: "inProgress", tone: "amber" },
  { id: "j9", lane: 3, start: 12.5, end: 15, number: "JOB-000138", state: "scheduled", tone: "sky" },
  // The urgent job from the queue: hidden in the still frame, it lands in Luis's lane (12:00–13:30) when animated.
  {
    id: "q1",
    lane: 2,
    start: 12,
    end: 13.5,
    number: "JOB-000142",
    state: "scheduled",
    tone: "rose",
    scene: "incoming",
  },
];

export interface QueueJob {
  id: string;
  number: string;
  priority: "urgent" | "high" | "normal";
  hours: string;
}

export const QUEUE: QueueJob[] = [
  { id: "q1", number: "JOB-000142", priority: "urgent", hours: "1.5 h" },
  { id: "q2", number: "JOB-000143", priority: "high", hours: "1 h" },
  { id: "q3", number: "JOB-000144", priority: "normal", hours: "45 min" },
];

/** Minutes left on the urgent job's response SLA in the still frame. */
export const SLA_MINUTES = 48;

export function pos(start: number, end: number): { left: string; width: string } {
  return {
    left: `${((start - DAY_START) / DAY_HOURS) * 100}%`,
    width: `${((end - start) / DAY_HOURS) * 100}%`,
  };
}
