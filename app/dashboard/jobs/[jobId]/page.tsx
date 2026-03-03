"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.jobId as Id<"jobs">;

  const job = useQuery(api.jobs.getJob, { jobId });
  const applications = useQuery(api.jobs.getJobApplications, { jobId });
  const updateJob = useMutation(api.jobs.updateJob);
  const updateAppStatus = useMutation(api.applications.updateApplicationStatus);

  const [updating, setUpdating] = useState(false);

  if (job === undefined) {
    return <p className="text-slate-500">Loading...</p>;
  }

  if (job === null) {
    return <p className="text-slate-500">Job not found.</p>;
  }

  async function handleStatusChange(newStatus: "draft" | "published" | "closed") {
    setUpdating(true);
    try {
      await updateJob({ jobId, status: newStatus });
    } finally {
      setUpdating(false);
    }
  }

  async function handleAppStatus(
    applicationId: Id<"applications">,
    status: "reviewed" | "accepted" | "rejected"
  ) {
    await updateAppStatus({ applicationId, status });
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {job.location} &middot; {job.locationType.replace("_", " ")} &middot;{" "}
            {job.employmentType.replace("_", " ")}
          </p>
          {(job.salaryMin || job.salaryMax) && (
            <p className="text-sm text-slate-500 mt-1">
              {job.salaryMin && `$${job.salaryMin.toLocaleString()}`}
              {job.salaryMin && job.salaryMax && " - "}
              {job.salaryMax && `$${job.salaryMax.toLocaleString()}`}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          {job.status === "draft" && (
            <button
              onClick={() => handleStatusChange("published")}
              disabled={updating}
              className="px-3 py-1.5 rounded-md bg-green-600 text-white text-sm font-medium disabled:opacity-50"
            >
              Publish
            </button>
          )}
          {job.status === "published" && (
            <button
              onClick={() => handleStatusChange("closed")}
              disabled={updating}
              className="px-3 py-1.5 rounded-md bg-red-600 text-white text-sm font-medium disabled:opacity-50"
            >
              Close
            </button>
          )}
          {job.status === "closed" && (
            <button
              onClick={() => handleStatusChange("draft")}
              disabled={updating}
              className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-sm disabled:opacity-50"
            >
              Reopen as Draft
            </button>
          )}
          <button
            onClick={() => router.push("/dashboard/jobs")}
            className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-sm"
          >
            Back
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="font-medium mb-2">Description</h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
          {job.description}
        </p>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">
          Applications ({applications?.length ?? 0})
        </h2>
        {applications === undefined ? (
          <p className="text-slate-500">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="text-slate-500">No applications yet.</p>
        ) : (
          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app._id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium">{app.applicantName}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {app.applicantEmail}
                  </p>
                  {app.coverLetter && (
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                      {app.coverLetter}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-xs px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {app.status}
                  </span>
                  {app.status === "pending" && (
                    <>
                      <button
                        onClick={() => handleAppStatus(app._id, "accepted")}
                        className="text-xs px-2 py-1 rounded bg-green-600 text-white"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleAppStatus(app._id, "rejected")}
                        className="text-xs px-2 py-1 rounded bg-red-600 text-white"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
