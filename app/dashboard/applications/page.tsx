"use client";

import Link from "next/link";
import { useOrganization } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function DashboardApplicationsPage() {
  const { organization } = useOrganization();
  const applications = useQuery(
    api.jobs.listOrgApplications,
    organization?.id ? { clerkOrgId: organization.id } : "skip"
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">All Applications</h1>

      {applications === undefined ? (
        <p className="text-slate-500">Loading...</p>
      ) : applications.length === 0 ? (
        <p className="text-slate-500">No applications received yet.</p>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Link
              key={app._id}
              href={`/dashboard/jobs/${app.jobId}`}
              className="block rounded-lg border border-slate-200 dark:border-slate-800 p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{app.applicantName}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Applied to: {app.jobTitle}
                  </p>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {app.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
