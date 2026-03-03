"use client";

import Link from "next/link";
import { useOrganization } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function DashboardOverview() {
  const { organization } = useOrganization();
  const orgJobs = useQuery(
    api.jobs.listOrgJobs,
    organization?.id ? { clerkOrgId: organization.id } : "skip"
  );

  const publishedCount = orgJobs?.filter((j) => j.status === "published").length ?? 0;
  const draftCount = orgJobs?.filter((j) => j.status === "draft").length ?? 0;
  const totalJobs = orgJobs?.length ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome{organization ? `, ${organization.name}` : ""}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Here&apos;s an overview of your organization&apos;s activity.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Published Jobs" value={publishedCount} />
        <StatCard label="Draft Jobs" value={draftCount} />
        <StatCard label="Total Jobs" value={totalJobs} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <QuickLink
          href="/dashboard/jobs/new"
          title="Create New Job"
          description="Post a new job listing for your organization."
        />
        <QuickLink
          href="/dashboard/jobs"
          title="Manage Jobs"
          description="View, edit, and manage all your job postings."
        />
        <QuickLink
          href="/dashboard/applications"
          title="View Applications"
          description="Review applications from job seekers."
        />
        <QuickLink
          href="/dashboard/billing"
          title="Manage Billing"
          description="Upgrade your plan or manage your subscription."
        />
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-5">
      <p className="text-sm text-slate-600 dark:text-slate-400">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}

function QuickLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-slate-200 dark:border-slate-800 p-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
    >
      <p className="font-medium">{title}</p>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
        {description}
      </p>
    </Link>
  );
}
