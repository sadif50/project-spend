import Link from "next/link";

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-[rgb(var(--border)/0.7)] bg-[rgb(var(--bg)/0.82)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))] text-xs font-bold">
            PS
          </span>
          ProjectSpend
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted sm:flex">
          <Link href="/features" className="transition-colors hover:text-foreground">
            Features
          </Link>
          <Link href="/pricing" className="transition-colors hover:text-foreground">
            Pricing
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-foreground">
            Dashboard
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/sign-in"
            className="hidden h-9 items-center rounded-lg px-4 text-sm font-medium text-foreground transition-colors hover:bg-[rgb(var(--surface-2))] sm:inline-flex"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex h-9 items-center rounded-lg bg-[rgb(var(--primary))] px-4 text-sm font-medium text-[rgb(var(--primary-foreground))] transition-all hover:opacity-90"
          >
            Start Free
          </Link>
        </div>
      </div>
    </header>
  );
}
