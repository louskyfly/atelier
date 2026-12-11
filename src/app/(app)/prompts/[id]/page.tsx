import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PromptEditor } from "@/components/prompts/PromptEditor";
import { supabaseServer } from "@/lib/supabase/server";
import type { PromptRecord, PromptVersion } from "@/lib/prompts";

export const metadata: Metadata = { title: "Prompt" };

export default async function PromptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await supabaseServer();

  const { data: prompt } = await supabase
    .from("prompts")
    .select("*")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!prompt) notFound();

  const [{ data: versions }, { data: apps }] = await Promise.all([
    supabase
      .from("prompt_versions")
      .select("id, body, label, created_at")
      .eq("prompt_id", id)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("apps")
      .select("id, name")
      .is("deleted_at", null)
      .order("name"),
  ]);

  return (
    <PromptEditor
      prompt={prompt as PromptRecord}
      versions={(versions ?? []) as PromptVersion[]}
      apps={(apps ?? []) as { id: string; name: string }[]}
    />
  );
}
