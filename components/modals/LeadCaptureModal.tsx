"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface LeadCaptureModalProps {
  open: boolean;
  blueprintId: string;
  prefillName?: string;
  prefillEmail?: string;
  onSuccess: () => void;
}

export function LeadCaptureModal({ open, blueprintId, prefillName, prefillEmail, onSuccess }: LeadCaptureModalProps) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: prefillName ?? "",
    email: prefillEmail ?? "",
    companyName: "",
    phone: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/leads/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, blueprintId }),
    });
    setLoading(false);
    if (res.ok) {
      onSuccess();
    } else {
      toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md rounded-2xl" >
        <DialogHeader>
          <DialogTitle className="text-xl">Unlock Your Blueprint</DialogTitle>
          <DialogDescription>
            Enter your details to download your personalized staffing blueprint and get matched with talent.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
                placeholder="Alex Johnson"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="companyName">Company</Label>
              <Input
                id="companyName"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
                placeholder="Acme Inc."
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="leadEmail">Business Email</Label>
            <Input
              id="leadEmail"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              placeholder="alex@company.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
            />
          </div>
          <Button
            type="submit"
            className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold"
            disabled={loading}
          >
            {loading ? "Saving…" : "Unlock & Download Blueprint"}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            No spam. Our team will reach out within 1 business day.
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
