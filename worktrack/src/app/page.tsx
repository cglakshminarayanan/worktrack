import Link from "next/link";
import { ArrowRight, Briefcase, UserRound } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { PunchStamp } from "@/components/ui/punch-stamp";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CreditFooter } from "@/components/layout/credit-footer";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Logo size={36} />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-14 px-6 py-10 sm:px-10 lg:flex-row lg:gap-20">
        <div className="order-2 flex w-full max-w-xs items-center justify-center lg:order-1 lg:w-[320px] lg:max-w-none">
          <PunchStamp className="aspect-square w-full" />
        </div>

        <div className="order-1 flex max-w-lg flex-col items-center text-center lg:order-2 lg:items-start lg:text-left">
          <span className="mb-4 inline-flex items-center rounded-full surface px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">
            One workspace, every organization isolated
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
            Attendance, activity, and clients — punched in, not guessed at.
          </h1>
          <p className="mt-5 max-w-md text-muted">
            WorkTrack gives every organization its own private workspace for tracking attendance, logging work,
            managing clients, and handling leave or work-from-home — with role-based access built in from day one.
          </p>

          <div className="mt-9 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
            <Link
              href="/employer/login"
              className="focus-ring group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-stamp-500 px-5 py-3.5 font-semibold text-ink-950 shadow-stamp transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Briefcase size={18} />
              Employer Login
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/employee/login"
              className="focus-ring group inline-flex flex-1 items-center justify-center gap-2 rounded-xl surface px-5 py-3.5 font-semibold transition-colors hover:border-stamp-500 hover:text-stamp-500"
            >
              <UserRound size={18} />
              Employee Login
            </Link>
          </div>

          <p className="mt-6 text-sm text-muted">
            New organization?{" "}
            <Link href="/employer/register" className="focus-ring rounded font-medium text-stamp-500 hover:underline">
              Register your company
            </Link>
          </p>
        </div>
      </main>

      <footer className="flex flex-col items-center gap-2 px-6 py-6 sm:px-10">
        <CreditFooter />
      </footer>
    </div>
  );
}
