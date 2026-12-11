import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-shell">
      <div className="auth-wrap">
        <Link className="auth-brand" href="/">
          <strong>Atelier</strong>
          <span>personnel</span>
        </Link>
        {children}
        <p className="auth-legal">
          Les données sont hébergées sur ton propre projet Supabase. Aucun mot de
          passe n’est stocké en clair.
        </p>
      </div>
    </div>
  );
}
