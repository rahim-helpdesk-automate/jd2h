import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SignOutButton } from "@/components/layout/SignOutButton";

const JOURNEY_STAGES = [
  { key: "intake", label: "Intake Complete" },
  { key: "blueprint", label: "Blueprint Generated" },
  { key: "sourcing", label: "Sourcing Talent" },
  { key: "matched", label: "Talent Matched" },
];

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, company_name")
    .eq("id", user.id)
    .single();

  const { data: blueprints } = await supabase
    .from("blueprints")
    .select("id, content, downloaded_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const firstName = profile?.full_name?.split(" ")[0] ?? "there";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-amber-50">
      {/* Top nav */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">JD2H</Link>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-muted-foreground">{user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back, {firstName}!</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {profile?.company_name ? `${profile.company_name} · ` : ""}
              {blueprints?.length ?? 0} blueprint{blueprints?.length !== 1 ? "s" : ""} generated
            </p>
          </div>
          <Link href="/intake" className={cn(buttonVariants(), "rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold")}>+ New Blueprint</Link>
        </div>

        {/* Journey Tracker */}
        <Card className="rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Your Staffing Journey</CardTitle>
            <CardDescription>Track where you are in the full-service placement process.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {JOURNEY_STAGES.map((stage, i) => {
                const active = i === 0 || (i === 1 && (blueprints?.length ?? 0) > 0);
                return (
                  <div key={stage.key} className="flex items-center gap-2 shrink-0">
                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      active ? "bg-amber-100 border-amber-300 text-amber-800" : "bg-white border-slate-200 text-slate-400"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-amber-500" : "bg-slate-300"}`} />
                      {stage.label}
                    </div>
                    {i < JOURNEY_STAGES.length - 1 && (
                      <span className="text-slate-300 text-xs">→</span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Blueprints */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Blueprints</h2>
          {!blueprints || blueprints.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed p-12 text-center">
              <div className="text-4xl mb-3">📋</div>
              <h3 className="font-semibold text-slate-700 mb-1">No blueprints yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Answer 15 questions and get your personalized staffing blueprint in minutes.</p>
              <Link href="/intake" className={cn(buttonVariants(), "rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold")}>Build My First Blueprint</Link>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {blueprints.map((bp) => (
                <Link key={bp.id} href={`/blueprint/${bp.id}`}>
                  <Card className="rounded-2xl hover:shadow-md transition-shadow cursor-pointer h-full">
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900 text-sm leading-snug">
                          {bp.content?.strategic_title ?? "Blueprint"}
                        </h3>
                        <Badge variant={bp.downloaded_at ? "default" : "secondary"} className="text-xs shrink-0">
                          {bp.downloaded_at ? "Unlocked" : "Preview"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {bp.content?.gap_analysis ?? ""}
                      </p>
                      <div className="text-xs text-muted-foreground pt-1">
                        {new Date(bp.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
