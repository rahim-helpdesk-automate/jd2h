import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY ?? "placeholder");
  const { fullName, email, companyName, phone, blueprintId } = await request.json();

  if (!email || !blueprintId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = await createClient();

  // Save lead
  await supabase.from("leads").insert({
    email,
    full_name: fullName,
    company_name: companyName,
    phone,
    blueprint_id: blueprintId,
  });

  // Mark blueprint downloaded
  await supabase.from("blueprints").update({ downloaded_at: new Date().toISOString() }).eq("id", blueprintId);

  // Send confirmation email to client
  if (process.env.RESEND_FROM_EMAIL) {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: email,
      subject: "Your JD2H Staffing Blueprint is Ready",
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:32px">
          <h1 style="font-size:24px;font-weight:700;margin-bottom:8px">Your Blueprint is Ready, ${fullName?.split(" ")[0] ?? "there"}!</h1>
          <p style="color:#555;margin-bottom:24px">Thank you for using JD2H. Your personalized Overseas Growth Blueprint has been generated and is ready for download.</p>
          <p style="color:#555">Our team will review your profile and reach out within 1 business day to discuss your talent match options.</p>
          <p style="color:#888;font-size:13px;margin-top:32px">— The JD2H Team</p>
        </div>
      `,
    }).catch(() => {});

    // Alert agency
    if (process.env.AGENCY_ALERT_EMAIL) {
      await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL,
        to: process.env.AGENCY_ALERT_EMAIL,
        subject: `New JD2H Lead: ${companyName ?? email}`,
        html: `<pre>${JSON.stringify({ fullName, email, companyName, phone, blueprintId }, null, 2)}</pre>`,
      }).catch(() => {});
    }
  }

  return NextResponse.json({ ok: true });
}
