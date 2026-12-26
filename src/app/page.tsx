import { CadenceWorkspace } from "@/components/CadenceWorkspace";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabaseReady = isSupabaseConfigured();
  let initialUserEmail: string | null = null;

  if (supabaseReady) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      initialUserEmail = user?.email ?? null;
    } catch {
      initialUserEmail = null;
    }
  }

  return (
    <CadenceWorkspace
      initialUserEmail={initialUserEmail}
      supabaseReady={supabaseReady}
    />
  );
}
