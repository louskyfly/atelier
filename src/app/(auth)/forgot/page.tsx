import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthNotConfigured } from "@/components/auth/AuthNotConfigured";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPage() {
  if (!isSupabaseConfigured) return <AuthNotConfigured />;
  return <AuthForm mode="forgot" />;
}
