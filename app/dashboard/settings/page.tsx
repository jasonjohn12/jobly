"use client";

import { OrganizationProfile, useOrganization } from "@clerk/nextjs";

export default function SettingsPage() {
  const { organization } = useOrganization();

  if (!organization) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Select or create an organization to manage settings.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Manage your organization, team members, and roles.
        </p>
      </div>

      <OrganizationProfile
        routing="hash"
        appearance={{
          elements: {
            rootBox: "w-full",
            cardBox: "w-full shadow-none",
          },
        }}
      />
    </div>
  );
}
