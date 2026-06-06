import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { sessionId, questionId, value } = await request.json();

  if (!sessionId || !questionId) {
    return NextResponse.json({ error: "Missing params" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Fetch current answers, merge, update
  const { data: current } = await supabase
    .from("intake_sessions")
    .select("answers")
    .eq("id", sessionId)
    .eq("user_id", user.id)
    .single();

  const merged = { ...(current?.answers ?? {}), [questionId]: value };
  await supabase
    .from("intake_sessions")
    .update({ answers: merged })
    .eq("id", sessionId)
    .eq("user_id", user.id);

  return NextResponse.json({ ok: true });
}
