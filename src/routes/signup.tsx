import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/gracademics/account";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/signup")({
  head: () => pageHead("Sign Up", "Join the ACADEAR student community."),
  component: () => <AccountPage mode="signup" />,
});
