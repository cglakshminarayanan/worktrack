import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { CreditFooter } from "@/components/layout/credit-footer";

export function AuthShell({
  children,
  title,
  subtitle,
  width = "max-w-md",
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  width?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col surface-sunken">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="focus-ring rounded">
          <Logo size={32} />
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <div className={`w-full ${width} animate-punch-in rounded-2xl surface p-7 shadow-card sm:p-9`}>
          <h1 className="font-display text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>
      </main>

      <footer className="flex items-center justify-center px-6 py-6">
        <CreditFooter />
      </footer>
    </div>
  );
}
