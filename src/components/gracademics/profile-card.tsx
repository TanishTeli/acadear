import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Link } from "@tanstack/react-router";

/** Learner's registration profile, reused for one-click registration. */
export function ProfileCard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [f, setF] = useState({ display_name: "", college: "" });
  const [saved, setSaved] = useState("");
  const { data } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      return (await supabase.from("profiles").select("display_name, college").eq("id", user.id).maybeSingle()).data;
    },
  });
  useEffect(() => {
    if (data) setF({ display_name: data.display_name ?? "", college: data.college ?? "" });
  }, [data]);
  if (!user) return null;
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, display_name: f.display_name.trim().slice(0, 100), college: f.college.trim().slice(0, 200) || null });
    setSaved(error ? error.message : "Profile saved");
    qc.invalidateQueries({ queryKey: ["profile"] });
  };
  return (
    <form onSubmit={save} className="mb-6 grid items-end gap-3 rounded-xl border p-4 md:grid-cols-[1fr_1fr_auto]">
      <p className="text-xs text-muted-foreground md:col-span-3">
        Your registration profile — used for one-click registration to events.
      </p>
      <label className="text-xs">
        Name
        <input className="field mt-1" value={f.display_name} onChange={(e) => setF({ ...f, display_name: e.target.value })} required maxLength={100} />
      </label>
      <label className="text-xs">
        College
        <input className="field mt-1" value={f.college} onChange={(e) => setF({ ...f, college: e.target.value })} maxLength={200} />
      </label>
      <Button type="submit">Save profile</Button>
      <Link to="/my-profile" className="text-link md:col-span-3">Edit skills, interests and student profile →</Link>
      {saved && <p className="text-xs text-muted-foreground md:col-span-3">{saved}</p>}
    </form>
  );
}
