import { redirect } from "next/navigation";
import { Shell } from "@/components/shell/Shell";
import { ensureWorkspace } from "@/lib/data/workspace";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser, supabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  if (!isSupabaseConfigured) return <Shell>{children}</Shell>;

  const user = await currentUser();
  if (!user) redirect("/login");

  const supabase = await supabaseServer();
  await ensureWorkspace(supabase, user.id);

  return (
    <Shell synced email={user.email ?? null}>
      {children}
    </Shell>
  );
}
