"use client";

import { useEffect, useState } from "react";
import { CloudSun, MapPin, Search } from "lucide-react";

type Place = { name: string; latitude: number; longitude: number; country?: string };
type Weather = {
  temperature: number;
  code: number;
  min: number;
  max: number;
  wind: number;
};

const STORAGE_KEY = "lumen-weather-place";

const LABELS: Record<number, string> = {
  0: "Ciel dégagé",
  1: "Plutôt dégagé",
  2: "Partiellement nuageux",
  3: "Couvert",
  45: "Brouillard",
  48: "Brouillard givrant",
  51: "Bruine légère",
  53: "Bruine",
  55: "Bruine forte",
  61: "Pluie légère",
  63: "Pluie",
  65: "Pluie forte",
  71: "Neige légère",
  73: "Neige",
  75: "Neige forte",
  80: "Averses légères",
  81: "Averses",
  82: "Averses fortes",
  95: "Orage",
  96: "Orage avec grêle",
  99: "Orage avec forte grêle",
};

async function fetchWeather(place: Place): Promise<Weather> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}` +
    `&longitude=${place.longitude}` +
    `&current=temperature_2m,weather_code,wind_speed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Météo indisponible");
  const data = await response.json();
  return {
    temperature: data.current.temperature_2m,
    code: data.current.weather_code,
    wind: data.current.wind_speed_10m,
    min: data.daily.temperature_2m_min[0],
    max: data.daily.temperature_2m_max[0],
  };
}

/** Météo Open-Meteo : gratuite, sans clé, sans compte. Ville gardée sur l'appareil. */
export function WeatherWidget() {
  const [place, setPlace] = useState<Place | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load(next: Place) {
    setBusy(true);
    setError(null);
    try {
      setWeather(await fetchWeather(next));
      setPlace(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setError("Météo indisponible pour le moment, réessaie dans un instant.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) void load(JSON.parse(saved) as Place);
      } catch {
        // Pas de ville enregistrée : on attend le choix de lou.
      }
    });
  }, []);

  async function searchCity() {
    const name = query.trim();
    if (!name) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=fr&format=json`,
      );
      const data = await response.json();
      const found = data.results?.[0];
      if (!found) {
        setError("Ville introuvable, vérifie l'orthographe.");
        return;
      }
      await load({
        name: found.name,
        latitude: found.latitude,
        longitude: found.longitude,
        country: found.country,
      });
      setQuery("");
    } catch {
      setError("Recherche impossible pour le moment.");
    } finally {
      setBusy(false);
    }
  }

  function useLocation() {
    if (!navigator.geolocation) {
      setError("La localisation n'est pas disponible sur cet appareil.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        void load({
          name: "Ma position",
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      () => {
        setBusy(false);
        setError("Localisation refusée : tape le nom de ta ville à la place.");
      },
      { timeout: 8000 },
    );
  }

  return (
    <section className="card widget widget--third">
      <div className="card__head">
        <h2 className="card__title">Météo</h2>
        <span className="badge">{place ? place.name : "Open-Meteo"}</span>
      </div>
      <div className="widget__body">
        {weather && place ? (
          <>
            <div className="stat-row">
              <span className="stat-value">{Math.round(weather.temperature)}°</span>
              <span className="stat-label">
                {LABELS[weather.code] ?? "Météo du jour"}
                <br />
                {Math.round(weather.min)}° à {Math.round(weather.max)}° · vent{" "}
                {Math.round(weather.wind)} km/h
              </span>
            </div>
          </>
        ) : (
          <div className="widget__empty">
            <CloudSun size={20} strokeWidth={1.5} aria-hidden />
            <strong>Choisis ta ville une fois.</strong>
            <span>Prévisions Open-Meteo, gratuites et sans compte.</span>
          </div>
        )}
        <div className="weather-search">
          <label className="search">
            <Search aria-hidden />
            <input
              value={query}
              placeholder="Ta ville…"
              aria-label="Ta ville"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void searchCity();
              }}
            />
          </label>
          <button type="button" className="btn btn--small" disabled={busy} onClick={searchCity}>
            OK
          </button>
          <button
            type="button"
            className="btn btn--small"
            disabled={busy}
            onClick={useLocation}
            aria-label="Utiliser ma position"
          >
            <MapPin aria-hidden />
          </button>
        </div>
        {error ? <span className="settings-note">{error}</span> : null}
      </div>
    </section>
  );
}
