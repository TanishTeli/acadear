import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";

export function StartupAction({ intent, returnTo }: {
  intent: "collaborate" | "share";
  returnTo: string;
}) {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const label = intent === "share" ? "Share your idea" : "Request to collaborate";
  const Icon = intent === "share" ? Plus : HeartHandshake;

  if (loading) return <Button disabled><Icon />{label}</Button>;
  if (!user) return (
    <Button asChild>
      <Link to="/login" search={{ redirect: returnTo }}><Icon />{label}</Link>
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}><Icon />{label}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>{intent === "share" ? "Idea sharing is not available yet" : "This is a demo startup idea"}</DialogTitle>
          <DialogDescription>
            {intent === "share"
              ? "The launchpad currently contains fictional examples. New startup ideas cannot be published yet."
              : "This fictional idea has no owner to receive collaboration requests. No request has been sent."}
          </DialogDescription>
          {intent === "collaborate" && (
            <Button asChild><Link to="/teams">Explore real student teams</Link></Button>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}