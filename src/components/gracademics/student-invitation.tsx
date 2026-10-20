import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AuthAction } from "./auth-action";
import { useAuth } from "@/lib/auth";
import { getInvitationTeams, sendTeamInvitation, setCollaboration } from "@/lib/team-invitations.functions";

export function StudentInvitation({ studentId, available }: { studentId: string; available: boolean }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const getTeams = useServerFn(getInvitationTeams);
  const send = useServerFn(sendTeamInvitation);
  const setAvailable = useServerFn(setCollaboration);
  const [open, setOpen] = useState(false);
  const [teamId, setTeamId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const teams = useQuery({ queryKey: ["teams", "invitable", user?.id], queryFn: () => getTeams(), enabled: open && !!user });
  if (loading) return null;
  if (user?.id === studentId) return <div className="space-y-3"><div className="flex items-center justify-between gap-4"><label htmlFor="profile-collaboration" className="text-sm font-medium">Open to collaborate</label><Switch id="profile-collaboration" checked={available} disabled={busy} onCheckedChange={async value => { setBusy(true); setMessage(""); try { await setAvailable({ data: { available: value } }); await qc.invalidateQueries({ queryKey: ["public-students"] }); await qc.invalidateQueries({ queryKey: ["my-student-profile"] }); await router.invalidate(); } catch (e) { setMessage(e instanceof Error ? e.message : "Could not save."); } finally { setBusy(false); } }} /></div>{message && <p role="alert" className="text-sm text-destructive">{message}</p>}<Button variant="outline" asChild><Link to="/teams" search={{ tab: "Teams" }}>My team invitations</Link></Button></div>;
  if (!available) return <p className="text-sm text-muted-foreground">Not accepting team invitations</p>;
  return <><AuthAction returnTo={`/students/${studentId}`} onClick={() => { setOpen(true); setTeamId(""); setMessage(""); }}><UserPlus />Invite to my team</AuthAction><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogTitle>Invite to your team</DialogTitle><DialogDescription>Choose your team for this invitation.</DialogDescription>{teams.isPending ? <p>Loading teams…</p> : teams.isError ? <p role="alert">Could not load your teams. Please try again.</p> : !teams.data?.length ? <Button asChild variant="outline"><Link to="/teams" search={{ tab: "Teams" }}>Create a team</Link></Button> : <><label className="text-sm font-medium">Team<select className="field mt-2" value={teamId} onChange={e => setTeamId(e.target.value)}><option value="">Select team</option>{teams.data.map(t => <option value={t.id} key={t.id} disabled={t.member_count >= t.max_members}>{t.name} ({t.member_count}/{t.max_members})</option>)}</select></label><Button disabled={!teamId || busy || message === "Invitation sent"} onClick={async () => { setBusy(true); setMessage(""); try { await send({ data: { teamId, studentId } }); setMessage("Invitation sent"); } catch (e) { setMessage(e instanceof Error ? e.message : "Could not send invitation."); } finally { setBusy(false); } }}>{busy ? "Sending…" : "Send invitation"}</Button></>}{message && <p role="status" className="text-sm">{message}</p>}</DialogContent></Dialog></>;
}