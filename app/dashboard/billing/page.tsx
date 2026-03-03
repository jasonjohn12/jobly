"use client";

import { PricingTable, useOrganization } from "@clerk/nextjs";

export default function BillingPage() {
  const { organization } = useOrganization();

  if (!organization) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Billing</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Select or create an organization to manage billing.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Billing</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Manage your organization&apos;s subscription plan.
        </p>
      </div>

      <PricingTable for="organization" />
    </div>
  );
}
