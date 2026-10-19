import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // Use the locally stored session: a slow network user-check must not bounce a signed-in learner to login.
    const { data } = await supabase.auth.getSession();
    if (!data.session?.user) throw redirect({ to: "/login", search: { redirect: location.href } });
  },
  component: () => <Outlet />,
});
