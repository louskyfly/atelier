import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthNotConfigured } from "@/components/auth/AuthNotConfigured";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function ResetPage() {
  if (!isSupabaseConfigured) return <AuthNotConfigured />;
  return <AuthForm mode="reset" />;
}
