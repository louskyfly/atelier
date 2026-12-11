import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthNotConfigured } from "@/components/auth/AuthNotConfigured";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage() {
  if (!isSupabaseConfigured) return <AuthNotConfigured />;
  if (await currentUser()) redirect("/");
  return <AuthForm mode="login" />;
}
