export const PROMPT_CATEGORIES = [
  "Développement web",
  "Applications",
  "Jeux vidéo",
  "Intelligence artificielle",
  "Design",
  "Automatisations",
  "Divers",
] as const;

export type PromptCategory = (typeof PROMPT_CATEGORIES)[number];

export type PromptRecord = {
  id: string;
  title: string;
  description: string;
  body: string;
  category: string;
  tags: string[];
  project_app_id: string | null;
  favorite: boolean;
  created_at: string;
  updated_at: string;
};

export type PromptVersion = {
  id: string;
  body: string;
  label: string | null;
  created_at: string;
};

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
