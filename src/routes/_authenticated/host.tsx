import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader } from "@/components/gracademics/platform";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, categoryBySlug } from "@/lib/categories";
import { pageHead } from "@/lib/demo-data";
import { AiDraftPanel } from "@/components/gracademics/ai-draft-panel";

export const Route = createFileRoute("/_authenticated/host")({
  validateSearch: z.object({ type: z.string().optional().catch(undefined) }),
  head: () =>
    pageHead(
      "Host an Event",
      "Host quizzes, hackathons, workshops, internships and more on ACADEAR — free during launch.",
    ),
  component: Host,
});

const STEPS = ["Event type", "Basic details", "Schedule", "Eligibility", "Rules", "Preview"];
type Form = { [k: string]: string | undefined } & {
  category?: string;
  mode?: string;
  timezone?: string;
  participation?: string;
  is_free?: string;
  title?: string;
  summary?: string;
  description?: string;
  organizer?: string;
  contact_email?: string;
  external_link?: string;
  tags?: string;
  skills?: string;
  location?: string;
  registration_opens?: string;
  deadline?: string;
  starts_on?: string;
  ends_on?: string;
  eligibility?: string;
  level?: string;
  team_size?: string;
  rules?: string;
  prizes?: string;
  certificate_info?: string;
};

function Field({
  label,
  name,
  form,
  set,
  type = "text",
  required,
  placeholder,
  area,
}: {
  label: string;
  name: string;
  form: Form;
  set: (k: string, v: string) => void;
  type?: string;
  required?: boolean | undefined;
  placeholder?: string | undefined;
  area?: boolean;
}) {
  return (
    <div>
      <label className="form-label" htmlFor={name}>
        {label}
        {required && " *"}
      </label>
      {area ? (
        <textarea
          id={name}
          className="field min-h-28"
          value={form[name] ?? ""}
          placeholder={placeholder}
          onChange={(e) => set(name, e.target.value)}
        />
      ) : (
        <input
          id={name}
          type={type}
          className="field"
          value={form[name] ?? ""}
          placeholder={placeholder}
          onChange={(e) => set(name, e.target.value)}
        />
      )}
    </div>
  );
}

function Host() {
  const { type } = Route.useSearch();
  const navigate = useNavigate();
  const [step, setStep] = useState(type && categoryBySlug(type) ? 1 : 0);
  const [form, setForm] = useState<Form>({
    category: type && categoryBySlug(type) ? type : "",
    mode: "Online",
    timezone: "Asia/Kolkata",
    participation: "Individual",
    is_free: "yes",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const cat = categoryBySlug(form.category ?? "");

  const validate = (s: number): string => {
    if (s === 0 && !cat) return "Choose what you want to host.";
    if (s === 1) {
      if (!form.title?.trim() || form.title.length > 140)
        return "Add a title (up to 140 characters).";
      if (!form.summary?.trim() || form.summary.length > 280)
        return "Add a short summary (up to 280 characters).";
      if (!form.description?.trim()) return "Add a full description.";
      if (!form.organizer?.trim()) return "Add the organizer name.";
      if (form.contact_email && !z.string().email().safeParse(form.contact_email).success)
        return "Contact email looks invalid.";
      if (
        form.external_link &&
        !z.string().url().startsWith("https://").safeParse(form.external_link).success
      )
        return "Official link must start with https://";
      const missing = cat?.extra.find((f) => f.required && !form[`x_${f.key}`]?.trim());
      if (missing) return `Add ${missing.label.toLowerCase()}.`;
    }
    if (s === 2) {
      if (!form.deadline) return "Add a registration deadline.";
      if (form.deadline < new Date().toISOString().slice(0, 10))
        return "Deadline cannot be in the past.";
      if (form.registration_opens && form.registration_opens > form.deadline)
        return "Registration must open before the deadline.";
      if (form.starts_on && form.ends_on && form.ends_on < form.starts_on)
        return "End date must be after the start date.";
      if (form.mode !== "Online" && !form.location?.trim())
        return "Add a venue or city for offline/hybrid events.";
    }
    return "";
  };
  const next = () => {
    const e = validate(step);
    setError(e);
    if (!e) setStep(step + 1);
  };

  const submit = async (status: "draft" | "pending") => {
    for (let s = 0; s < 3; s++) {
      const e = validate(s);
      if (e) {
        setError(e);
        setStep(s);
        return;
      }
    }
    setBusy(true);
    setError("");
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      setBusy(false);
      setError("Please log in again.");
      return;
    }
    const details: Record<string, string> = {};
    cat!.extra.forEach((f) => {
      if (form[`x_${f.key}`]) details[f.key] = form[`x_${f.key}`]!.trim();
    });
    const list = (v?: string) =>
      (v ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 15);
    const { data, error } = await supabase
      .from("opportunities")
      .insert({
        host_id: u.user.id,
        category: cat!.slug,
        status,
        title: form.title!.trim(),
        summary: form.summary!.trim(),
        description: form.description!.trim(),
        organizer: form.organizer!.trim(),
        contact_email: form.contact_email || null,
        external_link: form.external_link || null,
        tags: list(form.tags),
        skills: list(form.skills),
        mode: form.mode ?? "Online",
        location: form.location || null,
        timezone: form.timezone ?? null,
        registration_opens: form.registration_opens || null,
        deadline: form.deadline!,
        starts_on: form.starts_on || null,
        ends_on: form.ends_on || null,
        eligibility: form.eligibility || null,
        level: form.level || null,
        participation: form.participation ?? null,
        team_size: form.team_size || null,
        rules: form.rules || null,
        prizes: form.prizes || null,
        certificate_info: form.certificate_info || null,
        is_free: form.is_free === "yes",
        details,
      })
      .select("id")
      .single();
    setBusy(false);
    if (error) {
      setError(
        error.message.includes("5 listings")
          ? "You can submit up to 5 listings per day."
          : "Could not save. Please check the details and try again.",
      );
      return;
    }
    navigate({ to: "/dashboard", search: { created: data.id } });
  };

  return (
    <Shell>
      <PageHeader
        kicker="FREE TO HOST ON ACADEAR"
        title="Host an event"
        description="No platform fee to publish during launch. Every listing is reviewed before it goes live."
      />
      <div className="site-container page-main max-w-3xl">
        <ol className="mb-8 flex flex-wrap gap-2 text-[11px]">
          {STEPS.map((s, i) => (
            <li
              key={s}
              className={`rounded-full border px-3 py-1 ${i === step ? "border-primary bg-primary text-primary-foreground" : i < step ? "border-primary text-primary" : "text-muted-foreground"}`}
            >
              {i < step && <Check className="mr-1 inline size-3" />}
              {i + 1}. {s}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => {
                  set("category", c.slug);
                  setError("");
                  setStep(1);
                }}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left text-sm transition hover:border-primary ${form.category === c.slug ? "border-primary" : ""}`}
              >
                <span className={`opportunity-logo ${c.tone}`}>
                  <c.icon size={18} />
                </span>
                {c.hostLabel}
              </button>
            ))}
          </div>
        )}

        {step === 1 && cat && (
          <div className="space-y-5">
            <AiDraftPanel form={form} set={set} category={cat.hostLabel} />
            <Field label="Title" name="title" form={form} set={set} required />
            <Field
              label="Short summary"
              name="summary"
              form={form}
              set={set}
              required
              placeholder="One or two sentences"
            />
            <Field
              label="Full description"
              name="description"
              form={form}
              set={set}
              required
              area
            />
            <Field
              label="Organizer / organization"
              name="organizer"
              form={form}
              set={set}
              required
            />
            {cat.extra.map((f) => (
              <Field
                key={f.key}
                label={f.label}
                name={`x_${f.key}`}
                form={form}
                set={set}
                required={f.required}
                placeholder={f.placeholder}
              />
            ))}
            <Field label="Topics / tags (comma separated)" name="tags" form={form} set={set} />
            <Field label="Contact email" name="contact_email" type="email" form={form} set={set} />
            <Field
              label="Official link (optional)"
              name="external_link"
              form={form}
              set={set}
              placeholder="https://"
            />
          </div>
        )}

        {step === 2 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Registration opens"
              name="registration_opens"
              type="date"
              form={form}
              set={set}
            />
            <Field
              label="Registration deadline"
              name="deadline"
              type="date"
              form={form}
              set={set}
              required
            />
            <Field label="Start date" name="starts_on" type="date" form={form} set={set} />
            <Field label="End date" name="ends_on" type="date" form={form} set={set} />
            <div>
              <label className="form-label" htmlFor="mode">
                Mode
              </label>
              <select
                id="mode"
                className="field"
                value={form.mode}
                onChange={(e) => set("mode", e.target.value)}
              >
                <option>Online</option>
                <option>Offline</option>
                <option>Hybrid</option>
              </select>
            </div>
            <Field label="Timezone" name="timezone" form={form} set={set} />
            <div className="sm:col-span-2">
              <Field
                label="Venue / city or meeting details"
                name="location"
                form={form}
                set={set}
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field
                label="Who can participate"
                name="eligibility"
                form={form}
                set={set}
                placeholder="e.g. All undergraduate students"
              />
            </div>
            <Field label="Required skills (comma separated)" name="skills" form={form} set={set} />
            <div>
              <label className="form-label" htmlFor="level">
                Level
              </label>
              <select
                id="level"
                className="field"
                value={form.level ?? ""}
                onChange={(e) => set("level", e.target.value)}
              >
                <option value="">Any</option>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
            <div>
              <label className="form-label" htmlFor="participation">
                Participation
              </label>
              <select
                id="participation"
                className="field"
                value={form.participation}
                onChange={(e) => set("participation", e.target.value)}
              >
                <option>Individual</option>
                <option>Team</option>
                <option>Individual or team</option>
              </select>
            </div>
            <Field
              label="Team size"
              name="team_size"
              form={form}
              set={set}
              placeholder="e.g. 2–4"
            />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <Field
              label="Rules, instructions and submission requirements"
              name="rules"
              form={form}
              set={set}
              area
            />
            <Field label="Prizes (only if confirmed)" name="prizes" form={form} set={set} />
            <Field
              label="Certificate availability"
              name="certificate_info"
              form={form}
              set={set}
              placeholder="e.g. Participation certificate for all who submit"
            />
            <div>
              <label className="form-label" htmlFor="is_free">
                Participation fee
              </label>
              <select
                id="is_free"
                className="field"
                value={form.is_free}
                onChange={(e) => set("is_free", e.target.value)}
              >
                <option value="yes">Free for participants</option>
                <option value="no">
                  Participants pay a fee (collected by you, not ACADEAR)
                </option>
              </select>
            </div>
          </div>
        )}

        {step === 5 && cat && (
          <div className="rounded-xl border p-6">
            <span className={`type-tag ${cat.tone}`}>{cat.singular}</span>
            <h2 className="mt-3 text-2xl font-semibold">{form.title}</h2>
            <p className="text-sm text-muted-foreground">
              {form.organizer} · {form.mode}
              {form.location ? ` · ${form.location}` : ""} · Deadline {form.deadline}
            </p>
            <p className="mt-4 text-sm">{form.summary}</p>
            <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">
              {form.description}
            </p>
            <p className="mt-5 text-xs text-muted-foreground">
              After you submit, ACADEAR reviews the listing. Editing it later sends it back for
              review.
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-5 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => {
              setError("");
              setStep(step - 1);
            }}
          >
            <ArrowLeft /> Back
          </Button>
          {step > 0 && step < 5 && (
            <Button onClick={next}>
              Next <ArrowRight />
            </Button>
          )}
          {step === 5 && (
            <div className="flex gap-3">
              <Button variant="outline" disabled={busy} onClick={() => submit("draft")}>
                Save draft
              </Button>
              <Button disabled={busy} onClick={() => submit("pending")}>
                {busy ? "Submitting…" : "Submit for review"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
