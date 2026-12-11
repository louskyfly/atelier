"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export type AuthMode = "login" | "signup" | "forgot" | "reset";

const COPY: Record<AuthMode, { title: string; intro: string; action: string }> = {
  login: {
    title: "Se connecter",
    intro: "Retrouve tes applications, tes prompts et tes carnets sur tous tes appareils.",
    action: "Entrer",
  },
  signup: {
    title: "Créer un compte",
    intro: "Un seul compte pour l’iPad, l’ordinateur et le téléphone.",
    action: "Créer mon compte",
  },
  forgot: {
    title: "Mot de passe oublié",
    intro: "Indique ton adresse : un lien de réinitialisation te sera envoyé.",
    action: "Envoyer le lien",
  },
  reset: {
    title: "Nouveau mot de passe",
    intro: "Choisis un mot de passe d’au moins 8 caractères.",
    action: "Enregistrer",
  },
};

function frenchError(message: string) {
  const noEmail =
    "Cette adresse ne peut pas recevoir d’e-mail de ce projet Supabase : le service d’envoi intégré ne livre qu’aux adresses de l’équipe. Désactive « Confirm email » dans Supabase, ou configure un SMTP.";
  const map: Array<[string, string]> = [
    ["Invalid login credentials", "E-mail ou mot de passe incorrect."],
    ["Email not confirmed", "Confirme d’abord ton adresse depuis l’e-mail reçu."],
    ["User already registered", "Un compte existe déjà avec cette adresse."],
    ["Password should be at least", "Le mot de passe doit contenir au moins 8 caractères."],
    ["Email address not authorized", noEmail],
    ["email_address_not_authorized", noEmail],
    ["email rate limit exceeded", "Limite d’envoi atteinte (2 e-mails par heure avec le service intégré de Supabase). Réessaie plus tard, ou désactive « Confirm email »."],
    ["For security purposes, you can only request this after", "Patiente quelques secondes avant de redemander un e-mail."],
    ["Signups not allowed", "Les inscriptions sont désactivées dans ce projet Supabase."],
    ["Unable to validate email address", "Adresse e-mail invalide."],
  ];
  const found = map.find(([needle]) => message.includes(needle));
  return found ? found[1] : message;
}

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const copy = COPY[mode];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    const supabase = supabaseBrowser();

    try {
      if (mode === "reset") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        router.replace("/");
        router.refresh();
        return;
      }

      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset`,
        });
        if (error) throw error;
        setSent(true);
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName.trim() || undefined },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setSent(true);
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      router.replace("/");
      router.refresh();
    } catch (caught) {
      setError(frenchError((caught as Error).message));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="auth-card">
        <h1 className="auth-title">{mode === "forgot" ? "Lien envoyé." : "Vérifie ta boîte."}</h1>
        <p className="auth-intro">
          {mode === "forgot"
            ? "Si un compte existe pour cette adresse, un lien de réinitialisation vient d’être envoyé. Pense à regarder les indésirables."
            : `Un e-mail de confirmation a été envoyé à ${email}. Ouvre-le pour activer ton compte.`}
        </p>
        <Link className="btn btn--primary" href="/login" style={{ marginTop: 8 }}>
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form className="auth-card" onSubmit={onSubmit}>
      <h1 className="auth-title">{copy.title}</h1>
      <p className="auth-intro">{copy.intro}</p>

      {mode === "signup" ? (
        <label className="field">
          <span>Prénom ou pseudo</span>
          <input
            type="text"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            autoComplete="nickname"
          />
        </label>
      ) : null}

      {mode !== "reset" ? (
        <label className="field">
          <span>Adresse e-mail</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </label>
      ) : null}

      {mode !== "forgot" ? (
        <label className="field">
          <span>{mode === "reset" ? "Nouveau mot de passe" : "Mot de passe"}</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={8}
            required
          />
        </label>
      ) : null}

      {error ? <p className="auth-error">{error}</p> : null}

      <button className="btn btn--primary auth-submit" type="submit" disabled={busy}>
        {busy ? "Un instant…" : copy.action}
      </button>

      <div className="auth-links">
        {mode === "login" ? (
          <>
            <Link href="/forgot">Mot de passe oublié</Link>
            <Link href="/signup">Créer un compte</Link>
          </>
        ) : (
          <Link href="/login">Revenir à la connexion</Link>
        )}
      </div>
    </form>
  );
}
