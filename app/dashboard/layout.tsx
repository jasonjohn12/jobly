"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreateOrganization,
  OrganizationSwitcher,
  UserButton,
  useOrganization,
} from "@clerk/nextjs";

const navItems = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/jobs", label: "Jobs" },
  { href: "/dashboard/applications", label: "Applications" },
  { href: "/dashboard/billing", label: "Billing" },
  { href: "/dashboard/settings", label: "Settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { organization, isLoaded } = useOrganization();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }

  if (!organization) {
    return <OnboardingFlow />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 bg-background border-b-2 border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-bold text-lg">
            Jobly
          </Link>
          <OrganizationSwitcher
            afterCreateOrganizationUrl="/dashboard"
            afterSelectOrganizationUrl="/dashboard"
            hidePersonal
          />
          <div className="ml-auto">
            <UserButton />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="w-56 border-r border-slate-200 dark:border-slate-800 p-4 hidden md:block">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive
                      ? "bg-slate-200 dark:bg-slate-800 font-medium"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800/50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

function OnboardingFlow() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 bg-background border-b-2 border-slate-200 dark:border-slate-800 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-bold text-lg">
            Jobly
          </Link>
          <div className="ml-auto">
            <UserButton />
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center mb-8">
          <h1 className="text-3xl font-bold">Welcome to Jobly</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Create your organization to start posting jobs and managing
            your team.
          </p>
        </div>

        <CreateOrganization
          afterCreateOrganizationUrl="/dashboard"
          appearance={{
            elements: {
              rootBox: "w-full max-w-md",
              cardBox: "w-full shadow-md",
            },
          }}
        />

        <p className="text-sm text-slate-500 mt-6">
          You can invite team members after setup.
        </p>
      </div>
    </div>
  );
}
