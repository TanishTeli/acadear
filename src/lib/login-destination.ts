import { supabase } from "@/integrations/supabase/client";
import { continuationPath } from "./student-profile";

export function studentLoginDestination(completed: boolean, requested?: string | null) {
  return completed ? continuationPath(requested) : "/profile-setup";
}

// Signup markers are hints about where to return, never proof of a new account.
export async function resolveStudentLogin(userId: string, requested?: string | null) {
  const { data, error } = await supabase.from("profiles")
    .select("profile_completed").eq("id", userId).maybeSingle();
  if (error) throw new Error("Your student details could not be checked. Please try again.");
  const destination = studentLoginDestination(data?.profile_completed === true, requested);
  sessionStorage.removeItem("profile_continue");
  sessionStorage.removeItem("post_login");
  return destination;
}