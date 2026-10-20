import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, GraduationCap, UserRound, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GENDERS, blankProfile, profileCompletionPath, INTERESTS, SKILLS, profileSchema, type StudentProfileInput } from "@/lib/student-profile";
import { COUNTRIES, statesOf, districtsOf } from "@/lib/location-data";
import { saveStudentProfile, getMyStudentProfile } from "@/lib/student-profile.functions";
import { Shell } from "./platform";
import { Switch } from "@/components/ui/switch";

type LoadedProfile = Awaited<ReturnType<typeof getMyStudentProfile>>;
export function StudentProfileEditor({ initial, editing = false }: { initial: LoadedProfile; redirect?: string | undefined; editing?: boolean }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<StudentProfileInput>(() => ({ ...blankProfile, ...initial.profile, display_name: initial.profile?.display_name ?? "", college: initial.profile?.college ?? "", phone: initial.phone, gender: (GENDERS as readonly string[]).includes(initial.gender) ? initial.gender as StudentProfileInput["gender"] : blankProfile.gender, is_public: initial.profile?.profile_completed ? initial.profile.is_public : true }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [skill, setSkill] = useState("");
  const save = useServerFn(saveStudentProfile);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const update = <K extends keyof StudentProfileInput>(key: K, value: StudentProfileInput[K]) => setForm(f => ({ ...f, [key]: value }));
  const field = (key: "display_name" | "college" | "course" | "branch" | "phone" | "portfolio_url", label: string, required = false, placeholder?: string) => <label className="block text-sm font-medium">{label}{!required && <span className="ml-2 text-xs font-normal text-muted-foreground">Optional</span>}<input className="field mt-2" value={form[key]} required={required} type={key === "phone" ? "tel" : key === "portfolio_url" ? "url" : "text"} maxLength={key === "phone" ? 25 : key === "college" ? 200 : key === "portfolio_url" ? 300 : key === "display_name" ? 100 : 120} placeholder={placeholder} onChange={e => update(key, e.target.value)} /></label>;
  const states = statesOf(form.country);
  const districts = districtsOf(form.region);
  const locationFields = <>
    <label className="block text-sm font-medium">Country<select className="field mt-2" required value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value, region: "", city: "" }))}><option value="">Select country</option>{COUNTRIES.map(c => <option key={c}>{c}</option>)}</select></label>
    <label className="block text-sm font-medium">State / region<select className="field mt-2" required value={form.region} disabled={!form.country} onChange={e => setForm(f => ({ ...f, region: e.target.value, city: "" }))}><option value="">{form.country ? "Select state / region" : "Choose a country first"}</option>{states.map(s => <option key={s}>{s}</option>)}</select></label>
    {districts.length > 0
      ? <label className="block text-sm font-medium">District<select className="field mt-2" required value={form.city} disabled={!form.region} onChange={e => update("city", e.target.value)}><option value="">{form.region ? "Select district" : "Choose a state first"}</option>{districts.map(d => <option key={d}>{d}</option>)}</select></label>
      : <label className="block text-sm font-medium">City / district<input className="field mt-2" required value={form.city} maxLength={100} placeholder="Your city or district" onChange={e => update("city", e.target.value)} /></label>}
  </>;
  const toggle = (key: "skills" | "interests", value: string) => {
    if (!form[key].includes(value) && form[key].length >= 20) return setError("Choose up to 20 items.");
    update(key, form[key].includes(value) ? form[key].filter(v => v !== value) : [...form[key], value]);
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError("");
    if (step < 2) { setStep(step + 1); return; }
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details."); return; }
    setBusy(true);
    try {
      const result = await save({ data: parsed.data });
      await qc.invalidateQueries({ queryKey: ["profile"] });
      await qc.invalidateQueries({ queryKey: ["public-students"] });
      await qc.invalidateQueries({ queryKey: ["my-student-profile"] });
      sessionStorage.removeItem("profile_continue");
      sessionStorage.removeItem("post_login");
      if (!editing) await navigate({ to: profileCompletionPath() });
      else if (form.is_public) await navigate({ to: "/students/$id", params: { id: result.id } });
      else { setError("Profile saved. Your profile is private."); }
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save your profile. Please retry."); }
    finally { setBusy(false); }
  };
  const steps = [{ label: "About you", icon: UserRound }, { label: "Your campus", icon: GraduationCap }, { label: "Skills & interests", icon: Sparkles }];
  return <Shell><div className="site-container py-10 md:py-14"><div className="mx-auto max-w-3xl">
    <p className="eyebrow">YOUR ACADEAR PROFILE</p><h1 className="mt-3 text-3xl font-semibold">{editing ? "Make your profile yours." : "Let's get to know you."}</h1>
    <div className="my-8 grid grid-cols-3 gap-2 border-b pb-6">{steps.map((s, i) => <div key={s.label} className={`flex min-w-0 flex-col gap-2 text-xs sm:flex-row sm:items-center ${i === step ? "font-semibold text-primary" : "text-muted-foreground"}`}><span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${i <= step ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{i < step ? <Check size={15} /> : <s.icon size={15} />}</span><span>{s.label}</span></div>)}</div>
    <form onSubmit={submit} className="space-y-7">
      {step === 0 && <><h2 className="text-xl font-semibold">Personal details</h2><div className="grid gap-5 sm:grid-cols-2">{field("display_name", "Full name", true)}<label className="block text-sm font-medium">Gender<select className="field mt-2" required value={form.gender} onChange={e => update("gender", e.target.value as StudentProfileInput["gender"])}><option value="">Select gender</option>{GENDERS.map(g => <option key={g}>{g}</option>)}</select></label>{locationFields}{field("phone", "Phone number", false, "+91 …")}</div><p className="flex items-center gap-2 text-xs text-muted-foreground"><UserRound size={14} /> Your gender, phone number and account email stay private.</p><label className="block text-sm font-medium">About you <span className="ml-2 text-xs font-normal text-muted-foreground">Optional</span><textarea className="field mt-2 min-h-28" maxLength={800} value={form.bio} onChange={e => update("bio", e.target.value)} placeholder="What are you learning or building?" /></label></>}
      {step === 1 && <><h2 className="text-xl font-semibold">Academic details</h2><div className="grid gap-5 sm:grid-cols-2"><div className="sm:col-span-2">{field("college", "College / university", true)}</div>{field("course", "Course / degree", true, "e.g. B.Tech")}{field("branch", "Branch / stream", true, "e.g. Computer Science")}<label className="block text-sm font-medium">Current year<select className="field mt-2" required value={form.study_year} onChange={e => update("study_year", e.target.value)}><option value="">Select year</option>{["1st year", "2nd year", "3rd year", "4th year", "5th year or above", "Postgraduate", "Graduated"].map(y => <option key={y}>{y}</option>)}</select></label></div></>}
      {step === 2 && <><h2 className="text-xl font-semibold">What interests you?</h2><div className="flex flex-wrap gap-2">{INTERESTS.map(v => <Button key={v} type="button" size="sm" variant={form.interests.includes(v) ? "default" : "outline"} aria-pressed={form.interests.includes(v)} onClick={() => toggle("interests", v)}>{form.interests.includes(v) && <Check size={14} />}{v}</Button>)}</div><h2 className="text-xl font-semibold">Your skills</h2><div className="flex flex-wrap gap-2">{Array.from(new Set([...SKILLS, ...form.skills])).map(v => <Button key={v} type="button" size="sm" variant={form.skills.includes(v) ? "default" : "outline"} aria-pressed={form.skills.includes(v)} onClick={() => toggle("skills", v)}>{form.skills.includes(v) && <Check size={14} />}{v}</Button>)}</div><div className="flex gap-2"><input className="field min-w-0 flex-1" aria-label="Add another skill" placeholder="Another skill…" maxLength={60} value={skill} onChange={e => setSkill(e.target.value)} /><Button type="button" variant="outline" disabled={!skill.trim()} onClick={() => { if (!form.skills.includes(skill.trim())) toggle("skills", skill.trim()); setSkill(""); }}>Add skill</Button></div>{field("portfolio_url", "Portfolio / LinkedIn / GitHub", false, "https://…")}<div className="space-y-4 border-t pt-6"><div className="flex items-center justify-between gap-4"><label htmlFor="open-collaboration" className="text-sm font-medium">Open to collaborate</label><Switch id="open-collaboration" checked={form.available} onCheckedChange={v => update("available", v)} /></div><label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={form.is_public} onChange={e => update("is_public", e.target.checked)} /><span>Make my student profile public<span className="mt-1 block text-xs leading-5 text-muted-foreground">Anyone can see your name, campus, location, skills, interests and portfolio. Phone and email are never shown.</span></span></label></div></>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex items-center justify-between border-t pt-6"><Button type="button" variant="ghost" disabled={step === 0 || busy} onClick={() => { setStep(step - 1); setError(""); }}><ArrowLeft />Back</Button><Button type="submit" disabled={busy}>{busy ? "Saving…" : step < 2 ? "Continue" : editing ? "Save profile" : "Create my profile"}<ArrowRight /></Button></div>
    </form>
  </div></div></Shell>;
}