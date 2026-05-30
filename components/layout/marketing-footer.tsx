import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="border-t border-[rgb(var(--border))] bg-[rgb(var(--surface))]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 font-display text-base font-semibold text-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))] text-[10px] font-bold">
                PS
              </span>
              ProjectSpend
            </Link>
            <p className="mt-3 text-sm leading-6 text-muted">
              A modern finance operating system for teams and projects.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Product</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/features" className="hover:text-foreground">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-foreground">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-foreground">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Account</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/sign-up" className="hover:text-foreground">
                  Create account
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="hover:text-foreground">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Legal</p>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <span className="cursor-default opacity-50">Privacy Policy</span>
              </li>
              <li>
                <span className="cursor-default opacity-50">Terms of Service</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[rgb(var(--border))] pt-6 text-center text-xs text-muted">
          © {new Date().getFullYear()} ProjectSpend. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
