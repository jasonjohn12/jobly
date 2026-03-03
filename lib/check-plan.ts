import { auth } from "@clerk/nextjs/server";

export async function checkFeature(feature: string): Promise<boolean> {
  const { has } = await auth();
  return has?.({ feature }) ?? false;
}

export async function checkPlan(plan: string): Promise<boolean> {
  const { has } = await auth();
  return has?.({ plan }) ?? false;
}

export async function getOrgPlanAccess() {
  const { has, orgId } = await auth();
  if (!orgId || !has) {
    return { orgId: null, plan: null, canPost: false };
  }

  const isPro = has({ plan: "pro" });
  const isStarter = has({ plan: "starter" });
  const plan = isPro ? "pro" : isStarter ? "starter" : "free";
  const canPost = has({ feature: "job_posting" }) ?? false;

  return { orgId, plan, canPost };
}
