import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/gracademics/account";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/forgot-password")({
  head: () => pageHead("Reset Password", "Request a reset for your ACADEAR password."),
  component: () => <AccountPage mode="forgot" />,
});
