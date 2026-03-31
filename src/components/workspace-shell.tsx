import Link from "next/link";
import { BarChart3, Heart, Shield, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/actions/session";

interface WorkspaceShellProps {
  title: string;
  description: string;
  section: "dashboard" | "admin";
  children: React.ReactNode;
}

export function WorkspaceShell({
  title,
  description,
  section,
  children,
}: WorkspaceShellProps) {
  const links =
    section === "admin"
      ? [
          { href: "/", label: "Public site", icon: Heart },
          { href: "/dashboard", label: "Member dashboard", icon: Trophy },
          { href: "/admin", label: "Admin console", icon: Shield },
        ]
      : [
          { href: "/", label: "Public site", icon: Heart },
          { href: "/dashboard", label: "Dashboard", icon: Trophy },
          { href: "/admin", label: "Admin", icon: Shield },
        ];

  return (
    <div className="page-shell py-8 sm:py-10">
      <div className="glass-panel overflow-hidden">
        <div className="grid gap-0 lg:grid-cols-[240px_1fr]">
          <aside className="border-b border-border/70 bg-white/70 p-5 lg:border-r lg:border-b-0">
            <div className="rounded-3xl bg-primary p-5 text-primary-foreground">
              <p className="text-xs uppercase tracking-[0.3em] text-primary-foreground/75">
                Workspace
              </p>
              <p className="mt-2 text-2xl font-semibold">{title}</p>
              <p className="mt-3 text-sm text-primary-foreground/80">{description}</p>
            </div>
            <nav className="mt-6 flex flex-col gap-2">
              {links.map((link) => (
                <Button
                  key={link.href}
                  asChild
                  variant={link.href === `/${section}` || (section === "dashboard" && link.href === "/dashboard") ? "secondary" : "ghost"}
                  className="justify-start"
                >
                  <Link href={link.href}>
                    <link.icon data-icon="inline-start" />
                    {link.label}
                  </Link>
                </Button>
              ))}
            </nav>
            <form action={logoutAction} className="mt-6">
              <Button type="submit" variant="outline" className="w-full justify-start">
                <BarChart3 data-icon="inline-start" />
                Sign out
              </Button>
            </form>
          </aside>

          <section className="min-w-0 p-5 sm:p-8">{children}</section>
        </div>
      </div>
    </div>
  );
}
