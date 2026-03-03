import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const updateApplicationStatus = mutation({
  args: {
    applicationId: v.id("applications"),
    status: v.union(
      v.literal("reviewed"),
      v.literal("accepted"),
      v.literal("rejected")
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const application = await ctx.db.get(args.applicationId);
    if (!application) throw new Error("Application not found");

    await ctx.db.patch(args.applicationId, { status: args.status });
    return args.applicationId;
  },
});

export const applyToJob = mutation({
  args: {
    jobId: v.id("jobs"),
    coverLetter: v.optional(v.string()),
    resumeStorageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) =>
        q.eq("clerkUserId", identity.subject)
      )
      .unique();
    if (!user) throw new Error("User not found");

    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job not found");
    if (job.status !== "published") throw new Error("Job is not accepting applications");

    const existing = await ctx.db
      .query("applications")
      .withIndex("by_jobId_and_userId", (q) =>
        q.eq("jobId", args.jobId).eq("userId", user._id)
      )
      .unique();
    if (existing) throw new Error("You have already applied to this job");

    return await ctx.db.insert("applications", {
      jobId: args.jobId,
      userId: user._id,
      coverLetter: args.coverLetter,
      resumeStorageId: args.resumeStorageId,
      status: "pending",
      createdAt: Date.now(),
    });
  },
});

export const getMyApplications = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkUserId", (q) =>
        q.eq("clerkUserId", identity.subject)
      )
      .unique();
    if (!user) return [];

    const applications = await ctx.db
      .query("applications")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();

    const enriched = await Promise.all(
      applications.map(async (app) => {
        const job = await ctx.db.get(app.jobId);
        const org = job
          ? await ctx.db.get(job.organizationId)
          : null;
        return {
          ...app,
          jobTitle: job?.title ?? "Unknown",
          companyName: org?.name ?? "Unknown",
        };
      })
    );

    return enriched;
  },
});
