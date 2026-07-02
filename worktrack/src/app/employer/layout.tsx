// This segment (and everything nested under it — register, login,
// forgot-password, and the entire dashboard) reads the live Supabase
// session and org data on every request. None of it can be statically
// prerendered at build time, so we force dynamic rendering here once,
// at the top of the route tree, rather than in every individual
// "use client" page (which isn't allowed to export route segment config).
export const dynamic = "force-dynamic";

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
