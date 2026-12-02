import Dashboard from "@/components/home/Dashboard";
import Landing from "@/components/home/Landing";
import { createClient } from "@/lib/supabase/server";

export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const signedIn =
    !!user && !!user.email_confirmed_at && !!user.email?.toLowerCase().endsWith("@sjec.ac.in");

  if (!signedIn) return <Landing />;

  return <Dashboard userId={user.id} metaName={String(user.user_metadata?.full_name ?? "")} />;
}
