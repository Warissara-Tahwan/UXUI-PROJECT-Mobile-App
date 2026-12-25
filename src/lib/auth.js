import { supabase, temporaryClient } from "./supabase.js";

export async function registerUser({ fullName, email, password }) {
  const client = temporaryClient("signup");
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim() } },
  });
  if (error) throw error;
  // Never promote a signup response to the application's signed-in session.
  if (data.session) await client.auth.signOut({ scope: "local" });
  if (!data.user?.id) throw new Error("Missing signup user");
  if (data.user.email_confirmed_at || data.session?.user?.email_confirmed_at) {
    return { confirmed: true };
  }
  if (data.user.identities?.length === 0) {
    throw Object.assign(new Error("User already registered"), { code: "user_already_exists" });
  }
  return { confirmed: false };
}

export async function resendSignup(email) {
  const { error } = await supabase.auth.resend({ type: "signup", email });
  if (error) throw error;
}

export async function verifySignup(email, token) {
  if (!/^[0-9]{6}$/.test(token)) throw new Error("Invalid PIN format");
  const { data, error } = await supabase.auth.verifyOtp({ type: "email", email, token });
  if (error) throw error;
  if (!data.session) return false;
  await requireConfirmed(data.session);
  return true;
}

async function requireConfirmed(session) {
  if (!session?.user?.email_confirmed_at) {
    if (session) await logoutUser();
    throw Object.assign(new Error("Email not confirmed"), { code: "email_not_confirmed" });
  }
}

export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  if (!data.session) throw new Error("Missing session");
  await requireConfirmed(data.session);
  return data;
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (data.session && !data.session.user?.email_confirmed_at) {
    await logoutUser();
    return null;
  }
  return data.session;
}

export async function getUserProfile(userId, signal) {
  // Validate the server identity before reading a profile or mounting health views.
  const { data: identity, error: identityError } = await supabase.auth.getUser();
  if (identityError) throw identityError;
  if (!identity.user?.email_confirmed_at || identity.user.id !== userId) {
    throw new Error("Unverified or changed account");
  }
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
    case "otp_expired":
      return "รหัสไม่ถูกต้องหรือหมดอายุ กรุณาตรวจสอบรหัสล่าสุดหรือขอรหัสใหม่";
    case "unexpected_failure":
      return "ระบบขัดข้อง กรุณาลองใหม่ หากยังไม่ได้รับอีเมลให้ติดต่อผู้ดูแลระบบ";
    case "reauthentication_needed":
      return "กรุณาออกจากระบบแล้วเข้าสู่ระบบใหม่ก่อนเปลี่ยนรหัสผ่าน";
    case "same_password":
      return "กรุณาใช้รหัสผ่านที่ต่างจากรหัสเดิม";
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
