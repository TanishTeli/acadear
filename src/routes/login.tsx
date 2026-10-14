import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AccountPage } from "@/components/gracademics/account";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/login")({
  validateSearch: z.object({ redirect: z.string().optional().catch(undefined) }),
  head: () => pageHead("Log In", "Access your ACADEAR student account."),
  component: Login,
});
function Login() {
  const { redirect } = Route.useSearch();
  return <AccountPage mode="login" redirect={redirect} />;
}
