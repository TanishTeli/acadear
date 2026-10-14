import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { FilePenLine, LoaderCircle, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { certificateWriterInput, type CertificateWriterInput } from "@/lib/certificate-ai/input";
import { generateCertificateDescription } from "@/lib/certificate-ai/description.functions";

export function CertificateWriter({ onChange }: { onChange: (description: string, learner: string, course: string) => void }) {
  const [fields, setFields] = useState<CertificateWriterInput>({ learnerName: "", courseTitle: "", courseDetails: "", achievements: "" });
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const generate = useServerFn(generateCertificateDescription);
  const updateDescription = (value: string) => {
    setDescription(value);
    setCopied(false);
    onChange(value, fields.learnerName, fields.courseTitle);
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = certificateWriterInput.safeParse(fields);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your entries."); return; }
    setBusy(true); setError("");
    try {
      const result = await generate({ data: parsed.data });
      if (result.ok) updateDescription(result.description);
      else setError(result.error);
    } catch { setError("Could not reach the AI writer. Your entries have been kept."); }
    finally { setBusy(false); }
  };
  return (
    <section className="mb-9 border-b pb-9">
      <div className="section-kicker">FOR EDUCATORS</div>
      <h2 className="mb-6 text-2xl font-semibold">Personalized certificate description</h2>
      <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        {([
          ["learnerName", "Learner name", "e.g. Aarav Sharma", 100],
          ["courseTitle", "Course title", "e.g. Introduction to Web Development", 200],
          ["courseDetails", "Course details", "Topics, learning objectives, and completed activities", 3000],
          ["achievements", "Learner achievements", "Projects, demonstrated skills, and notable accomplishments", 3000],
        ] as const).map(([key, label, placeholder, max]) => (
          <div key={key}>
            <label className="form-label" htmlFor={`writer-${key}`}>{label}</label>
            {key === "courseDetails" || key === "achievements" ? (
              <textarea id={`writer-${key}`} required maxLength={max} rows={4} className="field resize-y" disabled={busy} value={fields[key]} placeholder={placeholder} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} />
            ) : (
              <input id={`writer-${key}`} required maxLength={max} className="field" disabled={busy} value={fields[key]} placeholder={placeholder} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} />
            )}
          </div>
        ))}
        <div className="sm:col-span-2">
          <Button type="submit" disabled={busy}>
            {busy ? <LoaderCircle className="animate-spin" /> : <FilePenLine />}
            {busy ? "Writing description…" : description ? "Generate again" : "Generate description"}
          </Button>
          {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        </div>
      </form>
      {description && (
        <div className="mt-6">
          <label htmlFor="writer-description" className="form-label">Certificate description</label>
          <textarea id="writer-description" rows={4} maxLength={1200} className="field" value={description} onChange={(e) => updateDescription(e.target.value)} />
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">Draft · educator review required</span>
            <Button variant="outline" size="sm" onClick={async () => {
              try { await navigator.clipboard.writeText(description); setCopied(true); }
              catch { setError("Copy is unavailable. Select the description to copy it."); }
            }}>{copied ? <Check /> : <Copy />}{copied ? "Copied" : "Copy"}</Button>
          </div>
        </div>
      )}
    </section>
  );
}