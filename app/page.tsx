import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

export default async function LandingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const ctaHref = user ? "/intake" : "/sign-up";

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight">JD2H</span>
          <nav className="flex items-center gap-4">
            <Link href="#how-it-works" className="hidden sm:block text-sm text-muted-foreground hover:text-foreground transition-colors">
              How It Works
            </Link>
            <Link href="#services" className="hidden sm:block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Services
            </Link>
            {user ? (
              <Link href="/dashboard" className={cn(buttonVariants({ size: "sm" }))}>My Dashboard</Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/sign-in" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>Sign In</Link>
                <Link href="/sign-up" className={cn(buttonVariants({ size: "sm" }))}>Get Started</Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-24 sm:py-36 text-center relative">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
            AI-Powered Overseas Staffing
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold leading-tight tracking-tight mb-6">
            From Job Description<br />
            <span className="text-amber-400">to Hired</span> — in Days.
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Answer 15 questions about your business. We build a custom AI staffing blueprint
            and match you with elite overseas talent — ready to work 40 hours a week for you.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href={ctaHref} className={cn(buttonVariants({ size: "lg" }), "bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-2xl px-8 h-14 text-base")}>Build My JD Blueprint</Link>
            <Link href="#how-it-works" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "border-white/30 text-white hover:bg-white/10 rounded-2xl px-8 h-14 text-base")}>See How It Works</Link>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-slate-400">
            <span>✓ Free to build</span>
            <span>✓ No commitment</span>
            <span>✓ Results in 5 min</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { value: "400+", label: "Clients Placed" },
            { value: "97%", label: "Retention Rate" },
            { value: "< 14 days", label: "Avg. Time to Hire" },
            { value: "$0", label: "Cost to Build Blueprint" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-bold text-slate-900">{s.value}</div>
              <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">How JD2H Works</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">Three steps from chaos to clarity.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Answer 15 Questions",
              desc: "Our empathetic intake wizard captures your business context, pain points, desired outcomes, and logistics — no rigid forms.",
            },
            {
              step: "02",
              title: "Get Your AI Blueprint",
              desc: "Our AI synthesizes your answers into a strategic job title, gap analysis, 40-hour weekly roadmap, and success metrics.",
            },
            {
              step: "03",
              title: "Meet Matched Talent",
              desc: "Download your blueprint, then connect with pre-vetted overseas candidates who fit your exact profile — ready to start.",
            },
          ].map((item) => (
            <div key={item.step} className="bg-white rounded-2xl border p-6 sm:p-8 space-y-3 shadow-sm">
              <div className="text-4xl font-black text-amber-400/60">{item.step}</div>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">What We Help You Hire For</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Elite overseas talent across every operational discipline.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: "🗂️", title: "Operations & Admin", desc: "SOPs, inbox management, scheduling, reporting" },
              { icon: "💻", title: "Technical Support", desc: "Automation, integrations, data pipelines, QA" },
              { icon: "📊", title: "Marketing & Analytics", desc: "Campaigns, content, dashboards, tracking" },
              { icon: "🤝", title: "Client Success", desc: "Onboarding, support, retention, NPS programs" },
              { icon: "🔧", title: "Project Coordination", desc: "Cross-functional sync, documentation, delivery" },
              { icon: "📞", title: "Executive Assistance", desc: "Calendar, communications, research, travel" },
            ].map((s) => (
              <div key={s.title} className="bg-white rounded-2xl p-6 border shadow-sm flex gap-4 items-start">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <h4 className="font-semibold text-sm mb-1">{s.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-gradient-to-r from-slate-900 to-slate-800 text-white text-center">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to stop doing everything yourself?</h2>
          <p className="text-slate-300 mb-8 text-lg">Build your free staffing blueprint now. No commitment required.</p>
          <Link href={ctaHref} className={cn(buttonVariants({ size: "lg" }), "bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-2xl px-10 h-14 text-base")}>Build My JD Blueprint →</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">JD2H</span>
          <span>© {new Date().getFullYear()} JD2H. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/sign-in" className="hover:text-foreground transition-colors">Sign In</Link>
            <Link href="/sign-up" className="hover:text-foreground transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
