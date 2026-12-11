import { redirect } from "next/navigation";
import { Shell } from "@/components/shell/Shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { currentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  if (isSupabaseConfigured && !(await currentUser())) {
    redirect("/login");
  }

  return <Shell>{children}</Shell>;
}
