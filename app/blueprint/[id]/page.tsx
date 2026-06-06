import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { BlueprintView } from "@/components/blueprint/BlueprintView";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function BlueprintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?redirect=/blueprint/${id}`);

  const { data: blueprint } = await supabase
    .from("blueprints")
    .select("id, content, downloaded_at, created_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!blueprint) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const isUnlocked = !!blueprint.downloaded_at;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50">
      {/* Top nav */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm print:hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/dashboard" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1")}>← Dashboard</Link>
          <span className="text-sm font-semibold">JD2H Blueprint</span>
          <Link href="/intake" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>New Blueprint</Link>
        </div>
      </header>

      <BlueprintView
        blueprintId={blueprint.id}
        content={blueprint.content}
        userName={profile?.full_name ?? undefined}
        userEmail={user.email}
        isUnlocked={isUnlocked}
      />
    </div>
  );
}
