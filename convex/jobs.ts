import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { canCreateJob } from "./lib/checkJobLimit";

export const listOrgJobs = query({
  args: { clerkOrgId: v.string() },
  returns: v.array(
    v.object({
      _id: v.id("jobs"),
      _creationTime: v.number(),
      organizationId: v.id("organizations"),
      title: v.string(),
      description: v.string(),
      location: v.string(),
      locationType: v.union(
        v.literal("remote"),
        v.literal("onsite"),
        v.literal("hybrid")
      ),
      employmentType: v.union(
        v.literal("full_time"),
        v.literal("part_time"),
        v.literal("contract"),
        v.literal("internship")
      ),
      salaryMin: v.optional(v.number()),
      salaryMax: v.optional(v.number()),
      status: v.union(
        v.literal("draft"),
        v.literal("published"),
        v.literal("closed")
      ),
      postedBy: v.id("users"),
      createdAt: v.number(),
      updatedAt: v.optional(v.number()),
    })
  ),
  handler: async (ctx, args) => {
    const org = await ctx.db
      .query("organizations")
      .withIndex("by_clerkOrgId", (q) => q.eq("clerkOrgId", args.clerkOrgId))
      .unique();

    if (!org) return [];

    return await ctx.db
      .query("jobs")
      .withIndex("by_organizationId", (q) =>
        q.eq("organizationId", org._id)
      )
      .collect();
  },
});

export const getJob = query({
  args: { jobId: v.id("jobs") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.jobId);
  },
});

export const getJobApplications = query({
  args: { jobId: v.id("jobs") },
  handler: async (ctx, args) => {
    const applications = await ctx.db
      .query("applications")
      .withIndex("by_jobId", (q) => q.eq("jobId", args.jobId))
      .collect();

    const enriched = await Promise.all(
      applications.map(async (app) => {
        const user = await ctx.db.get(app.userId);
        return {
          ...app,
          applicantName: user?.name ?? "Unknown",
          applicantEmail: user?.email ?? "",
        };
      })
    );

    return enriched;
  },
});

export const listOrgApplications = query({
  args: { clerkOrgId: v.string() },
  handler: async (ctx, args) => {
    const org = await ctx.db
      .query("organizations")
      .withIndex("by_clerkOrgId", (q) => q.eq("clerkOrgId", args.clerkOrgId))
      .unique();

    if (!org) return [];

    const jobs = await ctx.db
      .query("jobs")
      .withIndex("by_organizationId", (q) =>
        q.eq("organizationId", org._id)
      )
      .collect();

    const allApplications = [];
    for (const job of jobs) {
      const apps = await ctx.db
        .query("applications")
        .withIndex("by_jobId", (q) => q.eq("jobId", job._id))
        .collect();

      for (const app of apps) {
        const user = await ctx.db.get(app.userId);
        allApplications.push({
          ...app,
          jobTitle: job.title,
          applicantName: user?.name ?? "Unknown",
          applicantEmail: user?.email ?? "",
        });
      }
    }

    return allApplications;
  },
});

export const createJob = mutation({
  args: {
    clerkOrgId: v.string(),
    title: v.string(),
    description: v.string(),
    location: v.string(),
    locationType: v.union(
      v.literal("remote"),
      v.literal("onsite"),
      v.literal("hybrid")
    ),
    employmentType: v.union(
      v.literal("full_time"),
      v.literal("part_time"),
      v.literal("contract"),
      v.literal("internship")
    ),
    salaryMin: v.optional(v.number()),
    salaryMax: v.optional(v.number()),
    status: v.union(v.literal("draft"), v.literal("published")),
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

    const org = await ctx.db
      .query("organizations")
      .withIndex("by_clerkOrgId", (q) =>
        q.eq("clerkOrgId", args.clerkOrgId)
      )
      .unique();
    if (!org) throw new Error("Organization not found");

    const limitCheck = await canCreateJob(ctx.db, org._id);
    if (!limitCheck.allowed) {
      throw new Error(
        `Job posting limit reached (${limitCheck.currentCount}/${limitCheck.maxJobs}). Upgrade your plan to post more jobs.`
      );
    }

    return await ctx.db.insert("jobs", {
      organizationId: org._id,
      title: args.title,
      description: args.description,
      location: args.location,
      locationType: args.locationType,
      employmentType: args.employmentType,
      salaryMin: args.salaryMin,
      salaryMax: args.salaryMax,
      status: args.status,
      postedBy: user._id,
      createdAt: Date.now(),
    });
  },
});

export const updateJob = mutation({
  args: {
    jobId: v.id("jobs"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    location: v.optional(v.string()),
    locationType: v.optional(
      v.union(
        v.literal("remote"),
        v.literal("onsite"),
        v.literal("hybrid")
      )
    ),
    employmentType: v.optional(
      v.union(
        v.literal("full_time"),
        v.literal("part_time"),
        v.literal("contract"),
        v.literal("internship")
      )
    ),
    salaryMin: v.optional(v.number()),
    salaryMax: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("published"),
        v.literal("closed")
      )
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const job = await ctx.db.get(args.jobId);
    if (!job) throw new Error("Job not found");

    const { jobId, ...updates } = args;
    const filtered: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        filtered[key] = value;
      }
    }
    filtered.updatedAt = Date.now();

    await ctx.db.patch(jobId, filtered);
    return jobId;
  },
});
