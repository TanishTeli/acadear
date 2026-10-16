import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AccountPage } from "@/components/gracademics/account";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/signup")({
  validateSearch: z.object({ redirect: z.string().optional().catch(undefined) }),
  head: () => pageHead("Sign Up", "Join the ACADEAR student community."),
  component: Signup,
});
function Signup() {
  const { redirect } = Route.useSearch();
  return <AccountPage mode="signup" redirect={redirect} />;
}
