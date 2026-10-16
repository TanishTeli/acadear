import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { listLearners, updateLearner, deleteLearner } from "@/lib/admin-users.functions";

type Edit = { id: string; email: string; display_name: string; college: string };

export function LearnerAdmin() {
  const qc = useQueryClient();
  const list = useServerFn(listLearners);
  const update = useServerFn(updateLearner);
  const remove = useServerFn(deleteLearner);
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<Edit | null>(null);
  const [error, setError] = useState("");
  const { data, isLoading } = useQuery({ queryKey: ["admin-learners"], queryFn: () => list() });
  const rows = (data ?? []).filter((u) =>
    `${u.email} ${u.display_name} ${u.college}`.toLowerCase().includes(q.toLowerCase()),
  );
  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    try {
      await fn();
      setEdit(null);
      qc.invalidateQueries({ queryKey: ["admin-learners"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };
  return (
    <section className="mb-12">
      <h2 className="mb-1 text-xl font-semibold">Learner accounts</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Email verification is skipped, so review new sign-ups here and remove fake accounts.
      </p>
      <input
        className="field mb-4 max-w-sm"
        aria-label="Search learners"
        placeholder="Search by name, email or college…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {error && <p className="mb-3 text-sm text-destructive">{error}</p>}
      {isLoading ? (
        <p className="text-sm">Loading…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">College</th>
                <th className="p-3">Joined</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((u) =>
                edit?.id === u.id ? (
                  <tr key={u.id} className="border-t">
                    {(["display_name", "email", "college"] as const).map((k) => (
                      <td key={k} className="p-2">
                        <input
                          className="field"
                          aria-label={k}
                          value={edit[k]}
                          onChange={(e) => setEdit({ ...edit, [k]: e.target.value })}
                        />
                      </td>
                    ))}
                    <td />
                    <td className="space-x-2 whitespace-nowrap p-2">
                      <Button size="sm" onClick={() => run(() => update({ data: edit }))}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEdit(null)}>
                        Cancel
                      </Button>
                    </td>
                  </tr>
                ) : (
                  <tr key={u.id} className="border-t">
                    <td className="p-3">{u.display_name || "—"}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3">{u.college || "—"}</td>
                    <td className="p-3">{new Date(u.created_at).toLocaleDateString()}</td>
                    <td className="space-x-2 whitespace-nowrap p-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setEdit({ id: u.id, email: u.email, display_name: u.display_name ?? "", college: u.college ?? "" })
                        }
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          confirm(`Delete ${u.email}? This cannot be undone.`) &&
                          run(() => remove({ data: { id: u.id } }))
                        }
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
