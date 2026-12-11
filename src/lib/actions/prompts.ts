"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PROMPT_CATEGORIES } from "@/lib/prompts";
import { supabaseServer } from "@/lib/supabase/server";

const promptInput = z.object({
  title: z.string().trim().min(1, "Le titre est obligatoire.").max(200),
  description: z.string().max(2000).default(""),
  body: z.string().default(""),
  category: z.enum(PROMPT_CATEGORIES).default("Divers"),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  projectAppId: z.string().uuid().nullable().default(null),
});

async function client() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Session expirée. Reconnecte-toi.");
  return { supabase, user };
}

export async function createPrompt() {
  const { supabase, user } = await client();
  const { data, error } = await supabase
    .from("prompts")
    .insert({ user_id: user.id, title: "Nouveau prompt", body: "" })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/prompts");
  return data.id as string;
}

export async function savePrompt(id: string, input: z.input<typeof promptInput>) {
  const parsed = promptInput.parse(input);
  const { supabase, user } = await client();

  const { data: current, error: readError } = await supabase
    .from("prompts")
    .select("body, updated_at")
    .eq("id", id)
    .single();

  if (readError) throw new Error(readError.message);

  const { error } = await supabase
    .from("prompts")
    .update({
      title: parsed.title,
      description: parsed.description,
      body: parsed.body,
      category: parsed.category,
      tags: parsed.tags,
      project_app_id: parsed.projectAppId,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  if (current && current.body !== parsed.body && parsed.body.trim()) {
    const { data: last } = await supabase
      .from("prompt_versions")
      .select("created_at")
      .eq("prompt_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const lastAt = last ? new Date(last.created_at).getTime() : 0;
    if (Date.now() - lastAt > 5 * 60 * 1000) {
      await supabase.from("prompt_versions").insert({
        prompt_id: id,
        user_id: user.id,
        body: current.body,
        label: "Version automatique",
      });
    }
  }

  revalidatePath("/prompts");
  revalidatePath(`/prompts/${id}`);
  return { savedAt: new Date().toISOString() };
}

export async function saveVersion(id: string, label: string) {
  const { supabase, user } = await client();
  const { data: prompt, error } = await supabase
    .from("prompts")
    .select("body")
    .eq("id", id)
    .single();

  if (error || !prompt) throw new Error(error?.message ?? "Prompt introuvable.");

  const { error: insertError } = await supabase.from("prompt_versions").insert({
    prompt_id: id,
    user_id: user.id,
    body: prompt.body,
    label: label.trim() || null,
  });

  if (insertError) throw new Error(insertError.message);
  revalidatePath(`/prompts/${id}`);
}

export async function restoreVersion(promptId: string, versionId: string) {
  const { supabase } = await client();
  const { data: version, error } = await supabase
    .from("prompt_versions")
    .select("body")
    .eq("id", versionId)
    .single();

  if (error || !version) throw new Error("Version introuvable.");

  const { error: updateError } = await supabase
    .from("prompts")
    .update({ body: version.body })
    .eq("id", promptId);

  if (updateError) throw new Error(updateError.message);
  revalidatePath(`/prompts/${promptId}`);
}

export async function duplicatePrompt(id: string) {
  const { supabase, user } = await client();
  const { data: prompt, error } = await supabase
    .from("prompts")
    .select("title, description, body, category, tags, project_app_id")
    .eq("id", id)
    .single();

  if (error || !prompt) throw new Error("Prompt introuvable.");

  const { data, error: insertError } = await supabase
    .from("prompts")
    .insert({ ...prompt, user_id: user.id, title: `${prompt.title} (copie)` })
    .select("id")
    .single();

  if (insertError) throw new Error(insertError.message);
  revalidatePath("/prompts");
  return data.id as string;
}

export async function togglePromptFavorite(id: string, favorite: boolean) {
  const { supabase } = await client();
  const { error } = await supabase
    .from("prompts")
    .update({ favorite })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/prompts");
}

export async function deletePrompt(id: string) {
  const { supabase } = await client();
  const { error } = await supabase
    .from("prompts")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/prompts");
}
