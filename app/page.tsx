import Link from "next/link";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 bg-background p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
        <span className="text-lg font-bold">Jobly</span>
        <nav className="flex gap-3 items-center">
          <Link href="/jobs" className="text-sm hover:underline">
            Browse Jobs
          </Link>
          <Link href="/pricing" className="text-sm hover:underline">
            Pricing
          </Link>
          <SignedOut>
            <SignInButton mode="modal">
              <button className="text-sm px-4 py-2 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="text-sm px-4 py-2 rounded-md bg-foreground text-background">
                Sign up
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            {/* <Link href="/dashboard" className="text-sm hover:underline">
              Dashboard
            </Link> */}
            <UserButton />
          </SignedIn>
        </nav>
      </header>

      <main className="flex flex-col items-center justify-center min-h-[80vh] p-8 gap-6">
        <h1 className="text-5xl font-bold text-center">
          Find Your Next Opportunity
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 text-center max-w-xl">
          Jobly connects job seekers with top employers. Browse thousands of
          listings or post jobs for your company.
        </p>
      </main>
    </>
  );
}
