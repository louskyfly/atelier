"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Dices, Pause, Play, RotateCcw, Timer } from "lucide-react";

function useCopy() {
  const [copied, setCopied] = useState("");
  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 1600);
    } catch {
      setCopied("");
    }
  }
  return { copied, copy };
}

function CopyButton({
  label,
  value,
  copied,
  copy,
}: {
  label: string;
  value: string;
  copied: string;
  copy: (label: string, value: string) => void;
}) {
  return (
    <button type="button" className="btn btn--small" onClick={() => copy(label, value)}>
      {copied === label ? <Check aria-hidden /> : <Copy aria-hidden />}
      {copied === label ? "Copié" : "Copier"}
    </button>
  );
}

function formatClock(totalSeconds: number) {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function beep() {
  try {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    const context = new AudioCtor();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 880;
    gain.gain.value = 0.08;
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.6);
  } catch {
    // Le minuteur reste visuel si le son est bloqué.
  }
}

function TimerTool() {
  const [minutes, setMinutes] = useState(10);
  const [remaining, setRemaining] = useState(600);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      if (!endAt.current) return;
      const left = (endAt.current - Date.now()) / 1000;
      setRemaining(left);
      if (left <= 0) {
        setRunning(false);
        endAt.current = null;
        beep();
      }
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [running]);

  function setPreset(value: number) {
    setMinutes(value);
    setRemaining(value * 60);
    setRunning(false);
    endAt.current = null;
  }

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Minuteur</h2>
        <Timer aria-hidden size={17} />
      </div>
      <div className="card__body tool-body">
        <div className="tool-clock mono">{formatClock(remaining)}</div>
        <div className="chip-row">
          {[5, 10, 15, 25, 45].map((value) => (
            <button
              key={value}
              type="button"
              className="chip"
              data-on={minutes === value}
              onClick={() => setPreset(value)}
            >
              {value} min
            </button>
          ))}
        </div>
        <label className="field">
          Minutes
          <input
            className="input"
            type="number"
            min={1}
            max={240}
            value={minutes}
            onChange={(event) => setPreset(Math.max(1, Number(event.target.value) || 1))}
          />
        </label>
        <div className="button-row">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              if (running) {
                setRunning(false);
                endAt.current = null;
              } else {
                endAt.current = Date.now() + Math.max(1, remaining) * 1000;
                setRunning(true);
              }
            }}
          >
            {running ? <Pause aria-hidden /> : <Play aria-hidden />}
            {running ? "Pause" : "Démarrer"}
          </button>
          <button type="button" className="btn" onClick={() => setPreset(minutes)}>
            <RotateCcw aria-hidden />
            Remettre à zéro
          </button>
        </div>
      </div>
    </section>
  );
}

function StopwatchTool() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const startAt = useRef<number | null>(null);
  const base = useRef(0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (startAt.current) setElapsed(base.current + (Date.now() - startAt.current) / 1000);
    }, 100);
    return () => clearInterval(timer);
  }, [running]);

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Chronomètre</h2>
      </div>
      <div className="card__body tool-body">
        <div className="tool-clock mono">
          {formatClock(elapsed)}
          <small>.{String(Math.floor((elapsed % 1) * 10))}</small>
        </div>
        <div className="button-row">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              if (running) {
                base.current = elapsed;
                startAt.current = null;
                setRunning(false);
              } else {
                startAt.current = Date.now();
                setRunning(true);
              }
            }}
          >
            {running ? <Pause aria-hidden /> : <Play aria-hidden />}
            {running ? "Pause" : "Démarrer"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              base.current = 0;
              startAt.current = null;
              setElapsed(0);
              setRunning(false);
            }}
          >
            <RotateCcw aria-hidden />
            Remettre à zéro
          </button>
        </div>
      </div>
    </section>
  );
}

const CONVERSIONS = [
  { id: "km-mi", label: "Kilomètres → miles", factor: 0.621371, unit: "mi" },
  { id: "mi-km", label: "Miles → kilomètres", factor: 1.60934, unit: "km" },
  { id: "kg-lb", label: "Kilogrammes → livres", factor: 2.20462, unit: "lb" },
  { id: "m-ft", label: "Mètres → pieds", factor: 3.28084, unit: "ft" },
  { id: "go-mo", label: "Go → Mo", factor: 1024, unit: "Mo" },
] as const;

function ConverterTool() {
  const [value, setValue] = useState("10");
  const [kind, setKind] = useState<string>("km-mi");
  const [celsius, setCelsius] = useState("20");
  const conversion = CONVERSIONS.find((item) => item.id === kind) ?? CONVERSIONS[0];
  const result = (Number(value) || 0) * conversion.factor;
  const fahrenheit = (Number(celsius) || 0) * 1.8 + 32;

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Convertisseurs</h2>
      </div>
      <div className="card__body tool-body">
        <label className="field">
          Conversion
          <select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>
            {CONVERSIONS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Valeur
          <input
            className="input"
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
        <p className="tool-result mono">
          {result.toLocaleString("fr-FR", { maximumFractionDigits: 3 })} {conversion.unit}
        </p>
        <label className="field">
          Température en °C
          <input
            className="input"
            type="number"
            value={celsius}
            onChange={(e) => setCelsius(e.target.value)}
          />
        </label>
        <p className="tool-result mono">
          {fahrenheit.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} °F
        </p>
      </div>
    </section>
  );
}

function PasswordTool() {
  const [length, setLength] = useState(16);
  const [password, setPassword] = useState("");
  const { copied, copy } = useCopy();

  function generate() {
    const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!@#$%&*?";
    const values = new Uint32Array(length);
    crypto.getRandomValues(values);
    setPassword([...values].map((value) => alphabet[value % alphabet.length]).join(""));
  }

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Mot de passe</h2>
      </div>
      <div className="card__body tool-body">
        <p className="tool-hint">
          Généré sur ton appareil, jamais envoyé. Ne le colle pas dans un chat.
        </p>
        <label className="field">
          Longueur : {length}
          <input
            type="range"
            min={10}
            max={32}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
          />
        </label>
        <div className="button-row">
          <button type="button" className="btn btn--primary" onClick={generate}>
            Générer
          </button>
          {password ? (
            <CopyButton label="password" value={password} copied={copied} copy={copy} />
          ) : null}
        </div>
        {password ? <p className="tool-result mono tool-break">{password}</p> : null}
      </div>
    </section>
  );
}

function TextTool() {
  const [textValue, setTextValue] = useState("");
  const words = textValue.trim() ? textValue.trim().split(/\s+/).length : 0;
  const sentences = textValue.split(/[.!?…]+/).filter((part) => part.trim()).length;

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Compteur de texte</h2>
      </div>
      <div className="card__body tool-body">
        <textarea
          className="editor-body"
          rows={6}
          value={textValue}
          placeholder="Colle ou écris ton texte…"
          aria-label="Texte à compter"
          onChange={(e) => setTextValue(e.target.value)}
        />
        <p className="tool-result">
          {words} mot(s) · {textValue.length} caractère(s) · {sentences} phrase(s)
        </p>
      </div>
    </section>
  );
}

function PromptTool() {
  const [project, setProject] = useState("un site de classe");
  const [style, setStyle] = useState("moderne, sombre, élégant");
  const [features, setFeatures] = useState("une page d'accueil, une liste, une recherche");
  const { copied, copy } = useCopy();
  const prompt = useMemo(
    () =>
      `Crée ${project} en une seule page HTML, avec le CSS et le JavaScript dans le même fichier.\n\nStyle : ${style}.\nFonctions : ${features}.\n\nLe site doit marcher sur iPad et sur ordinateur, tout doit être cliquable, et le code doit avoir des commentaires simples en français. Explique-moi ensuite comment l'ouvrir.`,
    [project, style, features],
  );

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Prompt OpenCode</h2>
      </div>
      <div className="card__body tool-body">
        <label className="field">
          Je veux créer
          <input className="input" value={project} onChange={(e) => setProject(e.target.value)} />
        </label>
        <label className="field">
          Style
          <input className="input" value={style} onChange={(e) => setStyle(e.target.value)} />
        </label>
        <label className="field">
          Fonctions
          <input
            className="input"
            value={features}
            onChange={(e) => setFeatures(e.target.value)}
          />
        </label>
        <textarea className="editor-body" rows={7} readOnly value={prompt} aria-label="Prompt généré" />
        <CopyButton label="prompt" value={prompt} copied={copied} copy={copy} />
      </div>
    </section>
  );
}

function RandomTool() {
  const [choices, setChoices] = useState("Pizza\nPâtes\nBurger\nSalade");
  const [result, setResult] = useState("");
  const [dice, setDice] = useState<number | null>(null);

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Hasard</h2>
        <Dices aria-hidden size={17} />
      </div>
      <div className="card__body tool-body">
        <label className="field">
          Choix, un par ligne
          <textarea
            className="editor-body"
            rows={5}
            value={choices}
            onChange={(e) => setChoices(e.target.value)}
          />
        </label>
        <div className="button-row">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              const list = choices.split("\n").map((item) => item.trim()).filter(Boolean);
              setResult(list.length ? list[Math.floor(Math.random() * list.length)] : "");
            }}
          >
            Choisir au hasard
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setDice(1 + Math.floor(Math.random() * 6))}
          >
            Lancer un dé
          </button>
        </div>
        {result ? <p className="tool-result">{result}</p> : null}
        {dice ? <p className="tool-result mono">Dé : {dice}</p> : null}
      </div>
    </section>
  );
}

function ColorTool() {
  const [color, setColor] = useState("#c9a379");
  const { copied, copy } = useCopy();
  const rgb = useMemo(() => {
    const value = color.replace("#", "");
    const number = parseInt(value, 16);
    return `rgb(${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255})`;
  }, [color]);

  return (
    <section className="card tool-card">
      <div className="card__head">
        <h2 className="card__title">Couleur</h2>
      </div>
      <div className="card__body tool-body">
        <label className="field">
          Choisis une couleur
          <input
            className="tool-color"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </label>
        <div className="tool-swatch" style={{ background: color }} aria-hidden />
        <p className="tool-result mono">
          {color.toUpperCase()} · {rgb}
        </p>
        <div className="button-row">
          <CopyButton label="hex" value={color.toUpperCase()} copied={copied} copy={copy} />
          <CopyButton label="rgb" value={rgb} copied={copied} copy={copy} />
        </div>
      </div>
    </section>
  );
}

/** Outils du quotidien, 100 % dans le navigateur, sans compte. */
export function ToolsView() {
  return (
    <div className="tool-grid">
      <TimerTool />
      <StopwatchTool />
      <PromptTool />
      <ConverterTool />
      <TextTool />
      <PasswordTool />
      <RandomTool />
      <ColorTool />
    </div>
  );
}
