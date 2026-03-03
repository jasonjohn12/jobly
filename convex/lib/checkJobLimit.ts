import { DatabaseReader } from "../_generated/server";
import { Id } from "../_generated/dataModel";
import { getPlanLimits } from "./plans";

export function getJobLimit(plan: string | undefined): number {
  return getPlanLimits(plan).maxJobs;
}

export async function canCreateJob(
  db: DatabaseReader,
  organizationId: Id<"organizations">
): Promise<{ allowed: boolean; currentCount: number; maxJobs: number }> {
  const org = await db.get(organizationId);
  const maxJobs = getJobLimit(org?.plan);

  if (maxJobs === Infinity) {
    return { allowed: true, currentCount: 0, maxJobs };
  }

  const activeJobs = await db
    .query("jobs")
    .withIndex("by_organizationId", (q) => q.eq("organizationId", organizationId))
    .collect();

  const currentCount = activeJobs.filter(
    (j) => j.status === "published" || j.status === "draft"
  ).length;

  return { allowed: currentCount < maxJobs, currentCount, maxJobs };
}
