import React, { useEffect, useRef, useState } from "react";
import { savePersonalHealth } from "../lib/health.js";

function readPositive(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const number = Number(trimmed);
  return /^\d*\.?\d+$/.test(trimmed) && Number.isFinite(number) && number > 0 ? number : NaN;
}

export function PersonalHealthCard({ health, onOpen, profile = false }) {
  const data = health.data;
  const hasData = data && (data.weight_kg != null || data.height_cm != null);
  return <section className="profile-summary personal-health">
    <div className="section-title-row"><h2>ข้อมูลสุขภาพส่วนตัว</h2></div>
    {health.loading ? <p className="health-loading" role="status">กำลังโหลดข้อมูลสุขภาพ…</p>
      : health.error ? <>
        <p className="inline-error" role="alert">{health.error}</p>
        <button type="button" className="secondary-action" onClick={health.retry}>ลองใหม่</button>
      </> : !health.enabled ? <p className="health-empty">ยังไม่เปิดใช้ข้อมูลสุขภาพส่วนตัว</p>
      : <>
        {hasData ? <dl className="personal-health-values">
          <div><dt>น้ำหนัก</dt><dd>{data.weight_kg == null ? "—" : `${data.weight_kg} กก.`}</dd></div>
          <div><dt>ส่วนสูง</dt><dd>{data.height_cm == null ? "—" : `${data.height_cm} ซม.`}</dd></div>
          {data.weight_kg != null && data.height_cm != null && data.bmi != null &&
            <div><dt>BMI</dt><dd>{Number(data.bmi).toFixed(2)}</dd></div>}
        </dl> : <p className="health-empty">ยังไม่ได้เพิ่มข้อมูลสุขภาพ</p>}
        <button className="profile-menu-item" type="button" onClick={onOpen}>
          <strong>{profile ? "แก้ไขข้อมูลสุขภาพ" : hasData ? "ดูข้อมูลในโปรไฟล์" : "เพิ่มข้อมูลสุขภาพ"}</strong>
          <span aria-hidden="true">›</span>
        </button>
      </>}
  </section>;
}

export function PersonalHealthForm({ userId, data, onboarding, onSaved, onBack }) {
  const [weight, setWeight] = useState(String(data?.weight_kg ?? ""));
  const [height, setHeight] = useState(String(data?.height_cm ?? ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const saving = useRef(null);
  useEffect(() => () => saving.current?.abort(), []);
  const kg = readPositive(weight);
  const cm = readPositive(height);
  const invalid = Number.isNaN(kg) || Number.isNaN(cm);
  const bmi = !invalid && kg && cm ? kg / (cm / 100) ** 2 : null;
  const unusual = !invalid && ((kg != null && (kg < 10 || kg > 350)) || (cm != null && (cm < 50 || cm > 250)));

  async function submit(event) {
    event.preventDefault();
    if (saving.current) return;
    if (invalid || (bmi !== null && !Number.isFinite(bmi))) return setError("กรุณากรอกตัวเลขมากกว่า 0 หรือล้างช่องที่ยังไม่ต้องการระบุ");
    if (kg > 1000 || cm > 300) return setError("น้ำหนักต้องไม่เกิน 1,000 กิโลกรัม และส่วนสูงต้องไม่เกิน 300 เซนติเมตร กรุณาตรวจสอบหน่วย");
    if (onboarding && kg === null && cm === null) return setError("กรอกข้อมูลอย่างน้อยหนึ่งช่อง หรือเลือกข้ามไปก่อน");
    const controller = new AbortController();
    saving.current = controller;
    setBusy(true);
    setError("");
    const timeout = setTimeout(() => {
      if (controller.signal.aborted) return;
      controller.abort();
      saving.current = null;
      setBusy(false);
      setError("ระบบยังไม่ยืนยันการบันทึก กรุณาลองใหม่");
    }, 15000);
    try {
      const saved = await savePersonalHealth(userId, kg, cm, controller.signal);
      if (!controller.signal.aborted) onSaved(saved);
    } catch {
      if (!controller.signal.aborted) setError("บันทึกข้อมูลสุขภาพไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      clearTimeout(timeout);
      if (!controller.signal.aborted) {
        saving.current = null;
        setBusy(false);
      }
    }
  }

  return <div className="screen-stack">
    <div className="screen-heading"><h1>{onboarding ? "ข้อมูลสุขภาพของคุณ" : "แก้ไขข้อมูลสุขภาพ"}</h1>
      <p>เก็บน้ำหนักและส่วนสูงไว้ติดตามข้อมูลของคุณ คำนวณ BMI เมื่อกรอกครบทั้งสองช่อง</p>
    </div>
    <form className="profile-summary personal-health" onSubmit={submit} aria-busy={busy}>
      <label className="register-field">น้ำหนัก (กิโลกรัม)
        <input inputMode="decimal" value={weight} disabled={busy} onChange={(event) => setWeight(event.target.value)} />
      </label>
      <label className="register-field">ส่วนสูง (เซนติเมตร)
        <input inputMode="decimal" value={height} disabled={busy} onChange={(event) => setHeight(event.target.value)} />
      </label>
      <p className="health-empty" aria-live="polite">
        {bmi !== null && Number.isFinite(bmi) ? `BMI โดยประมาณ ${bmi.toFixed(2)}` : "กรอกน้ำหนักและส่วนสูงให้ครบเพื่อดูผลคำนวณ"}
      </p>
      {unusual && <p className="health-empty" role="status">ค่าที่กรอกต่างจากช่วงทั่วไป กรุณาตรวจสอบว่าใช้น้ำหนักเป็นกิโลกรัมและส่วนสูงเป็นเซนติเมตร</p>}
      {error && <p className="inline-error" role="alert">{error}</p>}
      <button type="submit" className="primary-action" disabled={busy}>
        {busy ? "กำลังบันทึก…" : onboarding ? "บันทึกและดำเนินการต่อ" : "บันทึกข้อมูลสุขภาพ"}
      </button>
      <button type="button" className="secondary-action" disabled={busy} onClick={onBack}>{onboarding ? "ข้ามไปก่อน" : "ยกเลิก"}</button>
    </form>
  </div>;
}
