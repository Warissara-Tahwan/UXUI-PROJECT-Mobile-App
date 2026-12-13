import { supabase } from "./supabase.js";

export async function registerUser({ fullName, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim() } },
  });
  if (error) throw error;
  // With confirmation enabled, Supabase can return a user without identities
  // for an existing account instead of returning an Auth error.
  if (!data.session && data.user?.identities?.length === 0) {
    throw Object.assign(new Error("User already registered"), { code: "user_already_exists" });
  }
  return data;
}

export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  if (!data.session) throw new Error("Missing session");
  return data;
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getUserProfile(userId, signal) {
  const base = "id, full_name, role";
  const read = (fields) => supabase
    .from("profiles")
    .select(fields)
    .eq("id", userId)
    .abortSignal(signal)
    .maybeSingle();
  const { data, error } = await read(base + ", weight_kg, height_cm, bmi");
  if (["42703", "42501", "PGRST204"].includes(error?.code)) {
    const fallback = await read(base);
    if (fallback.error) throw fallback.error;
    return fallback.data && { ...fallback.data, healthUnavailable: true };
  }
  if (error) throw error;
  return data;
}

export function authErrorMessage(error, fallback) {
  switch (error?.code) {
    case "invalid_credentials":
      return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
    case "email_not_confirmed":
      return "กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ";
    case "email_address_invalid":
      return "กรุณาตรวจสอบรูปแบบอีเมล";
    case "weak_password":
      return "รหัสผ่านไม่ผ่านข้อกำหนด กรุณาใช้รหัสผ่านที่รัดกุมขึ้น";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "มีการส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่";
    case "signup_disabled":
      return "ระบบยังไม่เปิดรับสมัครสมาชิก";
    case "user_already_exists":
    case "email_exists":
      return "อีเมลนี้มีบัญชีอยู่แล้ว กรุณาเข้าสู่ระบบด้วยอีเมลเดิม";
    default:
      return fallback;
  }
}
