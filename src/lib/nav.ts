import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Grid2x2,
  House,
  Lightbulb,
  NotebookPen,
  Settings,
  Sparkles,
  Wrench,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  soon?: boolean;
};

export const NAV_MAIN: NavItem[] = [
  { href: "/", label: "Accueil", icon: House },
  { href: "/apps", label: "Applications", icon: Grid2x2 },
];

export const NAV_WORK: NavItem[] = [
  { href: "/tools", label: "Outils", icon: Wrench },
  { href: "/prompts", label: "Prompts", icon: Sparkles },
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/notebooks", label: "Carnets", icon: BookOpen },
  { href: "/ideas", label: "Inspirations", icon: Lightbulb },
];

export const NAV_FOOT: NavItem[] = [
  { href: "/settings", label: "Réglages", icon: Settings },
];

/** Sections déjà livrées, avec leur intitulé dans la barre supérieure. */
export const SECTION_TITLES: Record<string, string> = {
  "/": "Tableau de bord",
  "/apps": "Catalogue d’applications",
  "/prompts": "Bibliothèque de prompts",
  "/notes": "Notes rapides",
  "/tools": "Outils",
  "/notebooks": "Carnets",
  "/ideas": "Inspirations",
  "/settings": "Réglages",
};
