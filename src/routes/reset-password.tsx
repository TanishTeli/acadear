import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/gracademics/account";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Set New Password", "Choose a new password for your ACADEAR account."),
  component: () => <AccountPage mode="reset" />,
});
