import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export function TeamHub() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: "", description: "", roles: "", max: 4 });
  const [msg, setMsg] = useState("");
  const enabled = !!user;
  const open = useQuery({
    queryKey: ["teams", "open"],
    enabled,
    queryFn: async () => (await supabase.rpc("open_teams")).data ?? [],
  });
  const mine = useQuery({
    queryKey: ["teams", "mine", user?.id],
    enabled,
    queryFn: async () => {
      const { data: teams } = await supabase.from("teams").select("*").order("created_at");
      const ids = (teams ?? []).map((t) => t.id);
      const { data: members } = ids.length
        ? await supabase.from("team_members").select("*").in("team_id", ids)
        : { data: [] };
      const { data: requests } = ids.length
        ? await supabase.from("team_requests").select("*").in("team_id", ids).eq("status", "pending")
        : { data: [] };
      return (teams ?? []).map((t) => ({
        ...t,
        members: (members ?? []).filter((m) => m.team_id === t.id),
        requests: (requests ?? []).filter((r) => r.team_id === t.id && t.leader_id === user?.id),
      }));
    },
  });
  const invitations = useQuery({ queryKey: ["teams", "invitations", user?.id], enabled, queryFn: async () => { const { data, error } = await supabase.rpc("my_team_invitations"); if (error) throw new Error(error.message); return data ?? []; } });
  const refresh = () => qc.invalidateQueries({ queryKey: ["teams"] });
  const act = async (p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    setMsg(error ? error.message : "");
    refresh();
  };

  if (loading) return <p className="text-sm">Loading…</p>;
  if (!user)
    return (
      <div className="rounded-xl border p-6 text-sm">
        <Link to="/login" search={{ redirect: "/teams" }} className="font-semibold text-primary">Sign in</Link> to create a team, see open teams and request to join.
      </div>
    );

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await act(
      supabase.from("teams").insert({
        leader_id: user.id,
        name: form.name.trim().slice(0, 100),
        description: form.description.trim().slice(0, 1000),
        roles: form.roles.split(",").map((r) => r.trim()).filter(Boolean).slice(0, 10),
        max_members: Math.min(10, Math.max(2, form.max)),
      }),
    );
    setForm({ name: "", description: "", roles: "", max: 4 });
  };

  return (
    <div className="space-y-10">
      {msg && <p className="text-sm text-destructive">{msg}</p>}
      <section className="space-y-4">
        <h3 className="font-semibold">Team invitations</h3>
        {invitations.isPending ? <p className="text-sm">Loading invitations…</p> : invitations.isError ? <p role="alert" className="text-sm text-destructive">Could not load invitations.</p> : !invitations.data?.length ? <p className="text-sm text-muted-foreground">No pending invitations.</p> : <div className="grid gap-5 md:grid-cols-2">{invitations.data.map(i => <article className="student-card" key={i.id}><h4 className="break-words font-semibold">{i.team_name}</h4><p className="mt-2 text-sm text-muted-foreground">Invited by {i.inviter_name}</p><p className="mt-2 break-words text-sm">{i.description}</p><div className="mt-4 flex flex-wrap gap-2"><Button size="sm" onClick={() => act(supabase.rpc("respond_team_invitation", { _invitation_id: i.id, _accept: true }))}>Accept invitation</Button><Button size="sm" variant="outline" onClick={() => act(supabase.rpc("respond_team_invitation", { _invitation_id: i.id, _accept: false }))}>Decline invitation</Button></div></article>)}</div>}
      </section>
      <form onSubmit={create} className="grid gap-3 rounded-xl border p-5 md:grid-cols-2">
        <h3 className="font-semibold md:col-span-2">Create a team</h3>
        <input className="field" placeholder="Team name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} />
        <input className="field" placeholder="Roles needed (comma separated)" value={form.roles} onChange={(e) => setForm({ ...form, roles: e.target.value })} />
        <input className="field md:col-span-2" placeholder="What are you building?" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={1000} />
        <label className="text-xs">Max members <input type="number" min={2} max={10} className="field" value={form.max} onChange={(e) => setForm({ ...form, max: Number(e.target.value) })} /></label>
        <Button type="submit" className="self-end">Create team</Button>
      </form>

      <div>
        <h3 className="mb-3 font-semibold">My teams</h3>
        {!mine.data?.length ? (
          <p className="text-sm text-muted-foreground">You're not in a team yet.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {mine.data.map((t) => (
              <article key={t.id} className="student-card">
                <h4 className="text-lg font-semibold">{t.name}</h4>
                <p className="mt-2 text-xs text-muted-foreground">{t.description}</p>
                <p className="mt-3 text-xs font-semibold">Members ({t.members.length}/{t.max_members})</p>
                <ul className="mt-1 text-sm">
                  {t.members.map((m) => (
                    <li key={m.user_id}>{m.display_name}{m.is_leader ? " · leader" : ""}</li>
                  ))}
                </ul>
                {t.requests.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-xs font-semibold">Join requests</p>
                    {t.requests.map((r) => (
                      <div key={r.id} className="flex items-center justify-between gap-2 text-sm">
                        <span>{r.display_name || "Student"}</span>
                        <span className="space-x-2">
                          <Button size="sm" onClick={() => act(supabase.rpc("decide_team_request", { _request_id: r.id, _accept: true }))}>Accept</Button>
                          <Button size="sm" variant="outline" onClick={() => act(supabase.rpc("decide_team_request", { _request_id: r.id, _accept: false }))}>Decline</Button>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-4">
                  {t.leader_id === user.id ? (
                    <Button size="sm" variant="ghost" onClick={() => confirm("Delete this team?") && act(supabase.from("teams").delete().eq("id", t.id))}>Delete team</Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => act(supabase.from("team_members").delete().eq("team_id", t.id).eq("user_id", user.id))}>Leave team</Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-semibold">Open teams</h3>
        {!open.data?.length ? (
          <p className="text-sm text-muted-foreground">No teams yet — create the first one.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {open.data.map((t) => (
              <article className="student-card" key={t.id}>
                <Users className="text-primary" />
                <h4 className="mt-3 text-lg font-semibold">{t.name}</h4>
                <p className="mt-2 text-xs text-muted-foreground">{t.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {t.roles.map((r: string) => <span className="skill-tag" key={r}>{r}</span>)}
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{t.member_count} of {t.max_members} members</span>
                  {t.is_member ? (
                    <span className="text-xs">You're a member</span>
                  ) : t.has_pending ? (
                    <span className="text-xs">Request sent</span>
                  ) : t.member_count >= t.max_members ? (
                    <span className="text-xs">Full</span>
                  ) : (
                    <Button size="sm" onClick={() => act(supabase.from("team_requests").insert({ team_id: t.id, user_id: user.id, display_name: (user.user_metadata?.["full_name"] as string) || user.email?.split("@")[0] || "Student" }))}>Request to join</Button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
