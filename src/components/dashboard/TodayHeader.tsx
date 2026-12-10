"use client";

import { useEffect, useState } from "react";

const DATE = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const TIME = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function TodayHeader() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hour = now?.getHours() ?? 9;
  const greeting = hour < 6 ? "Bonne nuit" : hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  return (
    <header className="page__head">
      <div>
        <div className="eyebrow" suppressHydrationWarning>
          {now ? DATE.format(now) : "\u00a0"}
        </div>
        <h1 className="page__title">{greeting}.</h1>
        <p className="page__intro">
          Ton point d’entrée quotidien. Les blocs ci-dessous n’affichent que ce
          qu’ils savent réellement : aucun service n’est connecté pour l’instant.
        </p>
      </div>
      <div className="mono hide-mobile" style={{ fontSize: 26, letterSpacing: "0.02em" }} suppressHydrationWarning>
        {now ? TIME.format(now) : "--:--:--"}
      </div>
    </header>
  );
}
