export const PLAN_LIMITS = {
  free: { maxJobs: 1, maxSeats: 1 },
  starter: { maxJobs: 10, maxSeats: 10 },
  pro: { maxJobs: Infinity, maxSeats: 25 },
} as const;

export type PlanKey = keyof typeof PLAN_LIMITS;

export const PLAN_FEATURES = {
  free: ["job_posting"],
  starter: ["job_posting", "multiple_jobs"],
  pro: ["job_posting", "multiple_jobs", "unlimited_jobs"],
} as const;

export function getPlanLimits(plan: string | undefined) {
  const key = (plan ?? "free") as PlanKey;
  return PLAN_LIMITS[key] ?? PLAN_LIMITS.free;
}
