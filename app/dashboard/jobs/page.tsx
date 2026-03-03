"use client";

import Link from "next/link";
import { useOrganization } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function JobsPage() {
  const { organization } = useOrganization();
  const jobs = useQuery(
    api.jobs.listOrgJobs,
    organization?.id ? { clerkOrgId: organization.id } : "skip"
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Job Postings</h1>
        <Link
          href="/dashboard/jobs/new"
          className="px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium"
        >
          Create Job
        </Link>
      </div>

      {jobs === undefined ? (
        <p className="text-slate-500">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
          <p className="text-slate-600 dark:text-slate-400">
            No job postings yet.
          </p>
          <Link
            href="/dashboard/jobs/new"
            className="text-sm underline mt-2 inline-block"
          >
            Create your first job posting
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Link
              key={job._id}
              href={`/dashboard/jobs/${job._id}`}
              className="block rounded-lg border border-slate-200 dark:border-slate-800 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{job.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    {job.location} &middot; {job.locationType.replace("_", " ")} &middot;{" "}
                    {job.employmentType.replace("_", " ")}
                  </p>
                </div>
                <StatusBadge status={job.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    draft: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
    closed: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  };

  return (
    <span className={`text-xs px-2 py-1 rounded-full font-medium ${styles[status] ?? styles.closed}`}>
      {status}
    </span>
  );
}
