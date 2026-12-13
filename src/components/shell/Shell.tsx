"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Grid2x2, House, Lightbulb, NotebookPen, Settings, Sparkles, Wrench } from "lucide-react";
import { NAV_FOOT, NAV_MAIN, NAV_WORK, SECTION_TITLES, type NavItem } from "@/lib/nav";
import type { ReactNode } from "react";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function SidebarLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const Icon = item.icon;
  const active = isActive(pathname, item.href);

  return (
    <Link className="nav-item" data-active={active} href={item.href}>
      <Icon aria-hidden />
      <span>{item.label}</span>
    </Link>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const section =
    Object.entries(SECTION_TITLES).find(([href]) =>
      href === "/" ? pathname === "/" : pathname.startsWith(href),
    )?.[1] ?? "Lumen";

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link className="sidebar__brand" href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="sidebar__logo"
            src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/logo.svg`}
            alt=""
            width={30}
            height={30}
          />
          <strong>Lumen</strong>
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
          <div>Tes données, sur tous tes appareils.</div>
          <div style={{ marginTop: 4, color: "var(--muted-2)" }}>
            Synchro Supabase dans les Réglages.
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <span className="topbar__title">{section}</span>
          <div className="topbar__right">
            <span className="sync-pill" title="Stockage local du navigateur">
              <span className="sync-pill__dot" data-on />
              Local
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
        <Link className="tab" data-active={pathname.startsWith("/prompts")} href="/prompts">
          <Sparkles aria-hidden />
          Prompts
        </Link>
        <Link className="tab" data-active={pathname.startsWith("/notes")} href="/notes">
          <NotebookPen aria-hidden />
          Notes
        </Link>
        <Link className="tab" data-active={pathname.startsWith("/notebooks")} href="/notebooks">
          <BookOpen aria-hidden />
          Carnets
        </Link>
        <Link className="tab" data-active={pathname.startsWith("/ideas")} href="/ideas">
          <Lightbulb aria-hidden />
          Idées
        </Link>
        <Link className="tab" data-active={pathname.startsWith("/tools")} href="/tools">
          <Wrench aria-hidden />
          Outils
        </Link>
        <Link className="tab" data-active={pathname.startsWith("/settings")} href="/settings">
          <Settings aria-hidden />
          Réglages
        </Link>
      </nav>
    </div>
  );
}
