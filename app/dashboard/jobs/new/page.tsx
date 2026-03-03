"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useOrganization } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function NewJobPage() {
  const router = useRouter();
  const { organization } = useOrganization();
  const createJob = useMutation(api.jobs.createJob);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [locationType, setLocationType] = useState<"remote" | "onsite" | "hybrid">("remote");
  const [employmentType, setEmploymentType] = useState<"full_time" | "part_time" | "contract" | "internship">("full_time");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!organization?.id) return;

    setError("");
    setSubmitting(true);

    try {
      await createJob({
        clerkOrgId: organization.id,
        title,
        description,
        location,
        locationType,
        employmentType,
        salaryMin: salaryMin ? Number(salaryMin) : undefined,
        salaryMax: salaryMax ? Number(salaryMax) : undefined,
        status: "draft",
      });
      router.push("/dashboard/jobs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Create New Job</h1>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Job Title" required>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Senior Frontend Developer"
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
          />
        </Field>

        <Field label="Description" required>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={6}
            placeholder="Describe the role, responsibilities, and requirements..."
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
          />
        </Field>

        <Field label="Location" required>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
            placeholder="e.g. San Francisco, CA"
            className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Location Type">
            <select
              value={locationType}
              onChange={(e) => setLocationType(e.target.value as typeof locationType)}
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
            >
              <option value="remote">Remote</option>
              <option value="onsite">On-site</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </Field>

          <Field label="Employment Type">
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value as typeof employmentType)}
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
            >
              <option value="full_time">Full-time</option>
              <option value="part_time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Salary Min (optional)">
            <input
              type="number"
              value={salaryMin}
              onChange={(e) => setSalaryMin(e.target.value)}
              placeholder="e.g. 80000"
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
            />
          </Field>

          <Field label="Salary Max (optional)">
            <input
              type="number"
              value={salaryMax}
              onChange={(e) => setSalaryMax(e.target.value)}
              placeholder="e.g. 120000"
              className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-background px-3 py-2 text-sm"
            />
          </Field>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-md bg-foreground text-background text-sm font-medium disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Job"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/dashboard/jobs")}
            className="px-4 py-2 rounded-md border border-slate-300 dark:border-slate-700 text-sm"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
