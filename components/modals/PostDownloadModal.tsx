"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface PostDownloadModalProps {
  open: boolean;
  onClose: () => void;
}

export function PostDownloadModal({ open, onClose }: PostDownloadModalProps) {
  const router = useRouter();
  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL;

  function handleMatch() {
    if (calendlyUrl) {
      window.open(calendlyUrl, "_blank");
    }
    onClose();
    router.push("/dashboard");
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-2xl text-center">
        <DialogHeader className="items-center">
          <div className="text-4xl mb-2">🎉</div>
          <DialogTitle className="text-xl">Your Blueprint is Downloaded!</DialogTitle>
          <DialogDescription className="text-center">
            Want to post this blueprint on our platform and meet qualified candidates immediately?
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          <Button
            onClick={handleMatch}
            className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold"
          >
            Match Me with Talent →
          </Button>
          <Button
            variant="outline"
            onClick={() => { onClose(); router.push("/dashboard"); }}
            className="w-full rounded-xl"
          >
            Review Later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
