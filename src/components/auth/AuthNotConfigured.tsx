export function AuthNotConfigured() {
  return (
    <div className="auth-card">
      <h1 className="auth-title">Comptes non configurés.</h1>
      <p className="auth-intro">
        La plateforme fonctionne pour l’instant en mode local. Pour activer la
        connexion et la synchronisation, il manque le projet Supabase.
      </p>
      <ol className="auth-steps">
        <li>Créer un projet sur supabase.com (gratuit).</li>
        <li>Exécuter le fichier SQL fourni dans l’éditeur SQL.</li>
        <li>
          Renseigner <code>NEXT_PUBLIC_SUPABASE_URL</code> et{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
        </li>
      </ol>
      <a className="btn btn--primary" href="/" style={{ marginTop: 8 }}>
        Revenir à la plateforme
      </a>
    </div>
  );
}
