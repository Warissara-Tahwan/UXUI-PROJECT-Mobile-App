import React, { useRef, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { authErrorMessage } from "../lib/auth.js";

export function AuthScreen() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  function switchForm(next) {
    setIsRegister(next);
    setError("");
    setNotice("");
  }

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const fields = new FormData(event.currentTarget);
    const fullName = String(fields.get("fullName") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const emailInput = event.currentTarget.elements.namedItem("email");
    if (!emailInput.validity.valid) return setError("กรุณากรอกอีเมลให้ถูกต้อง");
    if (!password) return setError("กรุณากรอกรหัสผ่าน");
    if (isRegister) {
      if (!fullName) return setError("กรุณากรอกชื่อ-นามสกุล");
      if (password.length < 8) return setError("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร");
      if (password !== fields.get("confirmation")) return setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");
    }
    submitting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (isRegister) {
        const { session } = await register({ fullName, email, password });
        // With a session, AuthProvider handles SIGNED_IN and checks the profile.
        if (session) return;
        setIsRegister(false);
        setNotice("กรุณาตรวจสอบอีเมลและกดลิงก์ยืนยันบัญชี จากนั้นเข้าสู่ระบบ หากไม่พบอีเมลให้ตรวจสอบจดหมายขยะ");
      } else {
        await login({ email, password });
      }
    } catch (failure) {
      setError(authErrorMessage(failure, isRegister
        ? "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่"
        : "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่"));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <div className="screen-stack register-screen">
    <div className={`register-intro${isRegister ? "" : " login-intro"}`}>
      <span className="register-illustration" aria-hidden="true"><span>✦</span><i/><b/></span>
      <h1>{isRegister ? <>เริ่มดูแลตัวเอง<br/>ไปด้วยกัน</> : "เข้าสู่ระบบ"}</h1>
      <p>{isRegister ? <>สร้างบัญชีเพื่อเริ่มติดตาม<br/>สุขภาพคอของคุณ</> : "ติดตามสุขภาพคอของคุณต่อได้ที่ Lalah"}</p>
    </div>
    {notice && <p className="auth-notice" role="status">{notice}</p>}
    <form key={String(isRegister)} className="register-form" onSubmit={submit} aria-busy={busy} noValidate>
      {isRegister && <label className="register-field">ชื่อ-นามสกุล
        <input name="fullName" autoComplete="name" required disabled={busy} placeholder="ชื่อและนามสกุล"/>
      </label>}
      <label className="register-field">อีเมล
        <input name="email" type="email" autoComplete="username" required disabled={busy} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com"/>
      </label>
      <label className="register-field">รหัสผ่าน
        <input name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} required disabled={busy} minLength={isRegister ? 8 : undefined} placeholder={isRegister ? "อย่างน้อย 8 ตัวอักษร" : "กรอกรหัสผ่าน"}/>
      </label>
      {isRegister && <label className="register-field">ยืนยันรหัสผ่าน
        <input name="confirmation" type="password" autoComplete="new-password" required disabled={busy} placeholder="กรอกรหัสผ่านอีกครั้ง"/>
      </label>}
      {error && <p className="inline-error" role="alert">{error}</p>}
      <button className="primary-action" type="submit" disabled={busy}>
        {busy ? "กำลังดำเนินการ…" : isRegister ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}
      </button>
      <button className="secondary-action" type="button" disabled={busy} onClick={() => switchForm(!isRegister)}>
        {isRegister ? "มีบัญชีแล้ว เข้าสู่ระบบ" : "สร้างบัญชีใหม่"}
      </button>
    </form>
  </div>;
}

export function LogoutButton({ confirm = false }) {
  const { logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const dialog = useRef(null);

  async function submit() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      await logout();
    } catch (failure) {
      setError(authErrorMessage(failure, "ออกจากระบบไม่สำเร็จ กรุณาลองใหม่"));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <>
    <button className={confirm ? "profile-menu-item profile-logout" : "secondary-action"} type="button" disabled={busy}
      onClick={() => confirm ? dialog.current.showModal() : submit()}>
      {busy ? "กำลังออกจากระบบ…" : "ออกจากระบบ"}
    </button>
    {confirm ? <dialog className="logout-dialog" ref={dialog} aria-labelledby="logout-title"
      onCancel={(event) => { if (submitting.current) event.preventDefault(); }}>
      <div className="screen-stack">
        <h2 id="logout-title">ออกจากระบบหรือไม่?</h2>
        <p>คุณสามารถเข้าสู่ระบบอีกครั้งด้วยบัญชีเดิม</p>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <div className="logout-actions">
          <button className="secondary-action" type="button" disabled={busy}
            onClick={() => { setError(""); dialog.current.close(); }}>ยกเลิก</button>
          <button className="primary-action" type="button" disabled={busy} onClick={submit}>
            {busy ? "กำลังออกจากระบบ…" : "ออกจากระบบ"}
          </button>
        </div>
      </div>
    </dialog> : error && <p className="inline-error" role="alert">{error}</p>}
  </>;
}
