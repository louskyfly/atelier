"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Grid2x2, House, LogOut, Settings } from "lucide-react";
import { NAV_FOOT, NAV_MAIN, NAV_WORK, SECTION_TITLES, type NavItem } from "@/lib/nav";
import type { ReactNode } from "react";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function SidebarLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const Icon = item.icon;
  const active = isActive(pathname, item.href);

  if (item.soon) {
    return (
      <span className="nav-item" data-soon="true" title="Module à venir">
        <Icon aria-hidden />
        <span>{item.label}</span>
        <span className="nav-item__soon">à venir</span>
      </span>
    );
  }

  return (
    <Link className="nav-item" data-active={active} href={item.href}>
      <Icon aria-hidden />
      <span>{item.label}</span>
    </Link>
  );
}

export function Shell({
  children,
  synced = false,
  email,
}: {
  children: ReactNode;
  synced?: boolean;
  email?: string | null;
}) {
  const pathname = usePathname();
  const section =
    Object.entries(SECTION_TITLES).find(([href]) =>
      href === "/" ? pathname === "/" : pathname.startsWith(href),
    )?.[1] ?? "Atelier";

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link className="sidebar__brand" href="/">
          <strong>Atelier</strong>
          <span className="sidebar__mark" aria-hidden>
            A
          </span>
          <span>personnel</span>
        </Link>

        <nav aria-label="Navigation principale">
          <div className="nav-group">
            <span className="eyebrow nav-label">Espace</span>
            {NAV_MAIN.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>

          <div className="nav-group">
            <span className="eyebrow nav-label">Travail</span>
            {NAV_WORK.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>

          <div className="nav-group">
            {NAV_FOOT.map((item) => (
              <SidebarLink key={item.href} item={item} pathname={pathname} />
            ))}
          </div>
        </nav>

        <div className="sidebar__foot">
          {synced ? (
            <>
              <div className="sidebar__account" title={email ?? undefined}>
                {email ?? "Compte connecté"}
              </div>
              <form action="/auth/signout" method="post">
                <button className="sidebar__signout" type="submit">
                  <LogOut aria-hidden />
                  Se déconnecter
                </button>
              </form>
            </>
          ) : (
            <>
              <div>Données locales pour l’instant.</div>
              <div style={{ marginTop: 4, color: "var(--muted-2)" }}>
                Synchronisation à connecter.
              </div>
            </>
          )}
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <span className="topbar__title">{section}</span>
          <div className="topbar__right">
            <span
              className="sync-pill"
              title={synced ? `Connecté avec ${email ?? "ton compte"}` : "Aucun compte connecté"}
            >
              <span className="sync-pill__dot" data-on={synced} />
              {synced ? "Synchronisé" : "Non synchronisé"}
            </span>
          </div>
        </header>

        {children}
      </div>

      <nav className="tabbar" aria-label="Navigation mobile">
        <Link className="tab" data-active={pathname === "/"} href="/">
          <House aria-hidden />
          Accueil
        </Link>
        <Link className="tab" data-active={pathname.startsWith("/apps")} href="/apps">
          <Grid2x2 aria-hidden />
          Apps
        </Link>
        <Link className="tab" data-active={pathname.startsWith("/settings")} href="/settings">
          <Settings aria-hidden />
          Réglages
        </Link>
      </nav>
    </div>
  );
}
