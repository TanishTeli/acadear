import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { profileSchema, publicProfileColumns } from "./student-profile";

export const getMyStudentProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [profile, contact] = await Promise.all([
    context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
    context.supabase.from("student_contacts").select("phone,gender").eq("user_id", context.userId).maybeSingle(),
  ]);
  if (profile.error || contact.error) throw new Error("Your profile could not be loaded. Please retry.");
  return { profile: profile.data, phone: contact.data?.phone ?? "", gender: contact.data?.gender ?? "" };
});
export const saveStudentProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => profileSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { phone, ...profile } = data;
    const { error } = await context.supabase.rpc("save_student_profile", { _profile: profile, _phone: phone });
    if (error) throw new Error("Your profile could not be saved. Please retry.");
    return { id: context.userId };
  });
export const getPublicStudents = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid().optional() }).parse(input))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) throw new Error("Student profiles are temporarily unavailable.");
    const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } } });
    let query = client.from("profiles").select(publicProfileColumns).eq("profile_completed", true).eq("is_public", true).order("created_at", { ascending: false }).limit(200);
    if (data.id) query = query.eq("id", data.id);
    const { data: profiles, error } = await query;
    if (error) throw new Error("Student profiles could not be loaded.");
    return profiles ?? [];
  });