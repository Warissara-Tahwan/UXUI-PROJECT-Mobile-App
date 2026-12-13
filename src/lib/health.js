import { supabase } from "./supabase.js";

const tables = {
  nrs: "nrs_assessments",
  ndi: "ndi_assessments",
  posture: "posture_measurements",
};



export async function savePersonalHealth(userId, weight, height, signal) {
  const { data, error } = await supabase.from("profiles")
    .update({ weight_kg: weight, height_cm: height }).eq("id", userId)
    .select("weight_kg,height_cm,bmi").abortSignal(signal).single();
  if (error) throw error;
  return data;
}

const mappings = {
  nrs: { id: "id", owner: "user_id", date: "assessed_at", score: "score" },
  ndi: { id: "id", owner: "user_id", date: "assessed_at", score: "total_score" },
  posture: { id: "id", owner: "user_id", date: "measured_at", cva: "cva", hta: "hta" },
};

function normalize(type, row, columns) {
  const reading = { id: row[columns.id], createdAt: row[columns.date] };
  if (!reading.id || !Number.isFinite(Date.parse(reading.createdAt))) throw new Error("invalid_health_record");
  if (type === "posture") {
    const angle = (value) => typeof value === "number" && Number.isFinite(value) ? value : null;
    return { ...reading, cva: angle(row[columns.cva]), hta: angle(row[columns.hta]) };
  }
  const score = row[columns.score];
  if (!Number.isInteger(score) || score < 0 || score > (type === "nrs" ? 10 : 50)) {
    throw new Error("invalid_health_record");
  }
  return { ...reading, score, ...(type === "ndi" && { interpretation: row.interpretation }) };
}

function fields(type, columns) {
  return [columns.id, columns.date, ...(type === "posture" ? [columns.cva, columns.hta] : type === "ndi" ? [columns.score, "interpretation"] : [columns.score])].join(",");
}

export async function loadHealth(type, userId, signal) {
  const columns = mappings[type];
  const records = [];
  const size = 100;
  for (let offset = 0; ; offset += size) {
    const { data, error } = await supabase.from(tables[type]).select(fields(type, columns))
      .eq(columns.owner, userId)
      .order(columns.date, { ascending: false })
      .order(columns.id, { ascending: false })
      .range(offset, offset + size - 1)
      .abortSignal(signal);
    if (error) throw error;
    records.push(...data.map((row) => normalize(type, row, columns)));
    if (data.length < size) return records;
  }
}

export async function saveNrs(userId, score, signal) {
  if (!Number.isInteger(score) || score < 0 || score > 10) throw new Error("invalid_score");
  const columns = mappings.nrs;
  const { data, error } = await supabase.from(tables.nrs)
    .insert({ user_id: userId, score }).select(fields("nrs", columns)).abortSignal(signal).single();
  if (error) throw error;
  return normalize("nrs", data, columns);
}

export async function saveNdi(answers, signal) {
  if (!Array.isArray(answers) || answers.length !== 10 ||
    !Array.from(answers).every((answer) => Number.isInteger(answer) && answer >= 0 && answer <= 5)) {
    throw new Error("invalid_answers");
  }
  const { data, error } = await supabase.rpc("save_ndi_assessment", {
    p_answers: answers,
  }).abortSignal(signal);
  if (error) throw error;
  const row = Array.isArray(data) && data.length === 1 ? data[0] : data;
  const result = normalize("ndi", row ?? {}, mappings.ndi);
  if (result.score !== answers.reduce((sum, answer) => sum + answer, 0) ||
      typeof result.interpretation !== "string" || !result.interpretation.trim()) {
    throw new Error("unexpected_saved_score");
  }
  return result;
}

export async function getExpertDirectory(signal) {
  const { data, error } = await supabase.rpc("get_expert_directory").select("id,full_name").abortSignal(signal);
  if (error) throw error;
  if (!Array.isArray(data) || !data.every((row) => typeof row.id === "string" && typeof row.full_name === "string")) {
    throw new Error("invalid_directory");
  }
  return data.map(({ id, full_name }) => ({ id, full_name }));
}

export async function updateFullName(userId, fullName, signal) {
  const { error } = await supabase.from("profiles").update({ full_name: fullName })
    .eq("id", userId).select("id").abortSignal(signal).single();
  if (error) throw error;
}

export function healthError(error) {
  if (["PGRST202", "42883"].includes(error?.code)) return "ไม่พบฟังก์ชันบันทึก NDI กรุณาให้ผู้ดูแลตรวจ RPC หรือใช้ไฟล์ save-ndi-assessment.sql";
  if (error?.code === "42501") return "บัญชีนี้ไม่มีสิทธิ์เข้าถึงหรือบันทึกข้อมูลสุขภาพ กรุณาติดต่อผู้ดูแลระบบ";
  if (["42703", "42P01", "PGRST204", "PGRST205"].includes(error?.code)) return "โครงสร้างข้อมูลสุขภาพไม่ตรงกับการตั้งค่า กรุณาติดต่อผู้ดูแลระบบ";
  if (error?.code === "PGRST116") return "ระบบยังอ่านผลที่บันทึกกลับมาเพื่อยืนยันไม่ได้ กรุณาลองใหม่";
  if (["invalid_health_record", "unexpected_saved_score"].includes(error?.message)) return "ระบบยืนยันผลไม่ได้ กรุณาตรวจประวัติก่อนบันทึกซ้ำ";
  return "เชื่อมต่อข้อมูลสุขภาพไม่สำเร็จ กรุณาลองใหม่";
}
