import Link from "next/link";

import { APP_NAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-white/50">
      <div className="page-shell flex flex-col gap-6 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <p className="font-medium text-foreground">{APP_NAME}</p>
          <p>
            A subscription experience built to direct recurring value into real charities
            while keeping the draw mechanics transparent and exciting.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link href="/charities" className="transition-colors hover:text-foreground">
            Charity directory
          </Link>
          <Link href="/login" className="transition-colors hover:text-foreground">
            Member login
          </Link>
          <Link href="/signup" className="transition-colors hover:text-foreground">
            Join now
          </Link>
        </div>
      </div>
    </footer>
  );
}
