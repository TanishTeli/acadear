import { Plus, HeartHandshake } from "lucide-react";
import { AuthAction } from "./auth-action";

export function StartupAction({ intent, returnTo }: {
  intent: "collaborate" | "share";
  returnTo: string;
}) {
  const label = intent === "share" ? "Share your idea" : "Request to collaborate";
  const Icon = intent === "share" ? Plus : HeartHandshake;
  return (
    <AuthAction
      returnTo={returnTo}
      demo={
        intent === "share"
          ? {
              title: "Idea sharing is not available yet",
              description: "The launchpad currently contains fictional examples. New startup ideas cannot be published yet.",
            }
          : {
              title: "This is a demo startup idea",
              description: "This fictional idea has no owner to receive collaboration requests. No request has been sent.",
              link: { to: "/teams", label: "Explore real student teams" },
            }
      }
    >
      <Icon />{label}
    </AuthAction>
  );
}
