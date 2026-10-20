import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getInvitationTeams = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.rpc("open_teams");
  if (error) throw new Error("Could not load your teams.");
  const { data: owned, error: ownedError } = await context.supabase.from("teams").select("id").eq("leader_id", context.userId);
  if (ownedError) throw new Error("Could not load your teams.");
  return (data ?? []).filter(t => owned?.some(o => o.id === t.id));
});
export const sendTeamInvitation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ teamId: z.string().uuid(), studentId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc("send_team_invitation", { _team_id: data.teamId, _invitee_id: data.studentId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
export const setCollaboration = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ available: z.boolean() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: saved, error } = await context.supabase.from("profiles").update({ available: data.available }).eq("id", context.userId).select("available").single();
    if (error) throw new Error("Could not save your collaboration setting.");
    return saved;
  });