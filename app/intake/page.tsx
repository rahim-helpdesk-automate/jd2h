import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { IntakeWizard } from "@/components/intake/IntakeWizard";

export default async function IntakePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in?redirect=/intake");

  // Create a new session
  const { data: session, error } = await supabase
    .from("intake_sessions")
    .insert({ user_id: user.id })
    .select("id")
    .single();

  if (error || !session) {
    return <div className="p-8 text-center text-red-500">Failed to start session. Please try again.</div>;
  }

  return <IntakeWizard initialSessionId={session.id} />;
}
