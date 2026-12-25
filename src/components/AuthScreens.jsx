import Illustration from "./Illustration.jsx";
import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { authErrorMessage, resendSignup, verifySignup } from "../lib/auth.js";
import { supabase, temporaryClient } from "../lib/supabase.js";
import { checks, validPair } from "../lib/password.js";

function PasswordInput({ label, value, onChange, busy, current = false }) {
  const id = React.useId();
  const [visible, show] = useState(false);
  return <div className="register-field">
    <label htmlFor={id}>{label}</label>
    <div className="password-control">
      <input id={id} required disabled={busy} value={value} type={visible ? "text" : "password"}
        autoComplete={current ? "current-password" : "new-password"} autoCapitalize="none"
        spellCheck={false} onChange={e => onChange(e.target.value)}/>
      <button type="button" disabled={busy} aria-label={(visible ? "ซ่อน" : "แสดง") + (label === "ยืนยันรหัสผ่าน" ? "รหัสผ่านในช่องยืนยัน" : label)}
        aria-controls={id} onClick={() => show(v => !v)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {visible ? <><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></>
            : <path d="M3 3l18 18M9 5q7-2 13 7l-3 4M6 7l-4 5q6 9 15 6M10 10a3 3 0 0 0 4 4"/>}
        </svg>
      </button>
    </div>
  </div>;
}

function PasswordFields({ registering, pair, busy, password, setPassword, confirmation, setConfirmation }) {
  const rules = checks(password);
  const count = rules.filter(([, ok]) => ok).length;
  return <>
    <PasswordInput label={pair ? "รหัสผ่านใหม่" : "รหัสผ่าน"} value={password}
      onChange={setPassword} busy={busy} current={!pair}/>
    {pair && <>
      <div className={registering ? "signup-rules" : "care-guide"}>
        ความรัดกุมตามเงื่อนไข {count}/5 <progress aria-label="ความรัดกุมตามเงื่อนไข" value={count} max="5"/>
        {rules.map(([label, ok]) => <div key={label} className={ok ? "rule-pass" : ""}><span>{ok ? "✓" : "○"}</span> {label}</div>)}
      </div>
      <PasswordInput label="ยืนยันรหัสผ่าน" value={confirmation} onChange={setConfirmation} busy={busy}/>
      {confirmation && password !== confirmation && <p className="inline-error">รหัสผ่านทั้งสองช่องไม่ตรงกัน</p>}
    </>}
  </>;
}

function Code({ value, change, busy }) {
  const inputs = useRef([]);
  function insert(index, digits) {
    if (!digits || digits.length > 6) return;
    const start = digits.length >= 6 ? 0 : Math.min(index, value.length);
    const next = (value.slice(0,start) + digits + value.slice(start + digits.length)).slice(0,6);
    change(next);
    inputs.current[Math.min(5,start + digits.length)].focus();
  }
  return <div className="otp-row">{Array.from({ length: 6 }, (_, i) =>
    <input key={i} ref={el => { inputs.current[i] = el; }} inputMode="numeric" pattern="[0-9]" disabled={busy}
      aria-label={"รหัสหลักที่ " + (i+1)} autoComplete={i ? "off" : "one-time-code"}
      value={value[i] || ""} onClick={e => e.target.select()} onFocus={e => e.target.select()}
      onPaste={e => { e.preventDefault(); insert(i,e.clipboardData.getData("text").replace(/[^0-9]/g,"")); }}
      onKeyDown={e => {
        if (e.key === "Backspace") {
          e.preventDefault();
          const pos = Math.min(i, Math.max(0,value.length-1));
          change(value.slice(0,pos));
          inputs.current[pos].focus();
        }
      }}
      onChange={e => {
        const digits = e.target.value.replace(/[^0-9]/g, "");
        if (!e.target.value) change(value.slice(0,i));
        else insert(i, digits.length === 2 ? digits.slice(-1) : digits);
      }}/>
  )}</div>;
}

const titles = {
  login: "เข้าสู่ระบบ", register: "สมัครสมาชิก", forgot: "ขอรหัสรีเซ็ต",
  signup: "ยืนยันอีเมล", recovery: "ตรวจสอบรหัส", reset: "ตั้งรหัสผ่านใหม่", change: "เปลี่ยนรหัสผ่าน",
};

export function ChangePassword() {
  return <section className="account-settings">
    <h2>การตั้งค่าบัญชี</h2>
    <details>
      <summary>
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="10" width="14" height="11" rx="3"/>
          <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>
        </svg>
        เปลี่ยนรหัสผ่าน
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m9 6 6 6-6 6"/>
        </svg>
      </summary>
      <AuthScreen change/>
    </details>
  </section>;
}

export function AuthScreen({ change = false }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(change ? "change" : "login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((deadline - now) / 1000));
  function startCooldown() {
    const sent = Date.now();
    setNow(sent);
    setDeadline(sent + 60000);
  }
  const recovery = useRef(null);
  const verify = mode === "signup" || mode === "recovery";
  const pair = ["register","reset","change"].includes(mode);
  const address = email.trim();
  const needsEmail = ["login","register","forgot"].includes(mode);
  const ready = (!needsEmail || (mode === "login" && address) || /^[^ @]+@[^ @]+[.][^ @]+$/.test(address))
    && (mode !== "register" || name.trim()) && (!pair || validPair(password, confirmation))
    && (!verify || code.length === 6) && (mode !== "login" || password);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setNow(Date.now()),1000);
    return () => clearTimeout(timer);
  }, [seconds, now]);

  function go(next, message = "") {
    setMode(next);
    setPassword("");
    setConfirmation("");
    setCode("");
    setNotice(message);
    setError("");
    if (next === "login") recovery.current = null;
  }

  async function submit(event, resend = false) {
    event.preventDefault();
    if (busy) return;
    if (mode === "register" && !validPair(password, confirmation)) {
      setError(password !== confirmation ? "รหัสผ่านทั้งสองช่องไม่ตรงกัน" : "กรุณาตั้งรหัสผ่านให้ครบทั้ง 5 เงื่อนไข");
      return;
    }
    if (resend ? Date.now() < deadline : !ready) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "login") {
        await login({ email: address, password });
      } else if (mode === "register") {
        const { confirmed } = await register({ fullName: name, email: address, password });
        if (confirmed) {
          go("login", "อีเมลนี้ยืนยันแล้ว กรุณาเข้าสู่ระบบด้วยรหัสผ่าน");
        } else {
          go("signup");
          startCooldown();
        }
      } else if (resend || mode === "forgot") {
        if (mode === "signup") await resendSignup(address);
        else {
          const { error } = await supabase.auth.resetPasswordForEmail(address);
          if (error) throw error;
        }
        go(mode === "signup" ? mode : "recovery", "ตรวจสอบรหัสล่าสุดในอีเมลและจดหมายขยะ");
        startCooldown();
      } else if (mode === "signup") {
        const signedIn = await verifySignup(address, code);
        if (!signedIn) go("login", "ยืนยันอีเมลสำเร็จ กรุณาเข้าสู่ระบบ");
        // SIGNED_IN triggers server identity and profile checks in AuthProvider.
      } else if (mode === "recovery") {
        recovery.current ??= temporaryClient("recovery");
        const { data, error } = await recovery.current.auth.verifyOtp({ type: "recovery", email: address, token: code });
        if (error) throw error;
        if (data.session) go("reset", "ตรวจสอบรหัสสำเร็จ");
        else go("forgot", "กรุณาขอรหัสใหม่");
      } else {
        const client = change ? supabase : recovery.current;
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
        if (!change) await client.auth.signOut({ scope: "local" });
        go(change ? "change" : "login", "เปลี่ยนรหัสผ่านสำเร็จ");
      }
    } catch (failure) {
      if (mode === "login" && failure.code === "email_not_confirmed") {
        go("signup", "ยังไม่ได้ยืนยันบัญชี กดส่งรหัสอีกครั้งหากไม่มีรหัส");
      } else setError(authErrorMessage(failure, verify && !resend
        ? "ตรวจสอบรหัสไม่ได้ รหัสอาจผิดหรือหมดอายุ กรุณาลองใหม่"
        : "ดำเนินการไม่สำเร็จ กรุณาตรวจสอบข้อมูลและลองใหม่"));
    } finally {
      setBusy(false);
    }
  }

  return <div className="screen-stack register-screen" data-mode={mode}>
    {!change && <div className="register-intro">
      <Illustration scene={verify ? "notification" : mode === "login" ? "welcome" : "work"}/>
      <h1>{mode === "signup" ? "ยืนยันอีเมลของคุณ" : titles[mode]}</h1>
      <p>{verify ? "กรอกรหัส 6 หลักที่ส่งไปยัง " + address[0] + "***@" + address.split("@")[1] : "ดูแลสุขภาพคอไปกับ Lalah"}</p>
    </div>}
    {notice && <p className="auth-notice" role="status">{notice}</p>}
    <form key={mode} className="register-form" onSubmit={submit} aria-busy={busy}>
      {mode === "register" && <label className="register-field">ชื่อ-นามสกุล
        <input required autoComplete="name" disabled={busy} value={name} onChange={e => setName(e.target.value)}/>
      </label>}
      {needsEmail && <label className="register-field">อีเมล
        <input required type="email" autoComplete="username" disabled={busy} value={email} onChange={e => setEmail(e.target.value)}/>
      </label>}
      {verify && <Code value={code} change={setCode} busy={busy}/>}
      {(pair || mode === "login") && <PasswordFields registering={mode === "register"} {...{pair,busy,password,setPassword,confirmation,setConfirmation}}/>}
      {error && <p className="inline-error" role="alert">{error}</p>}
      <button className="primary-action" disabled={busy || !ready}>{busy ? "กำลังดำเนินการ…" : titles[mode]}</button>
      {verify && <button type="button" className="secondary-action" disabled={busy || seconds > 0}
        onClick={e => submit(e,true)}>ส่งรหัสอีกครั้ง {seconds ? "(" + seconds + " วินาที)" : ""}</button>}
      {verify && <button type="button" className="text-link" disabled={busy}
        onClick={() => go(mode === "signup" ? "register" : "forgot")}>กลับไปแก้ไขอีเมล</button>}
      {mode === "login" && <button type="button" className="text-link" disabled={busy} onClick={() => go("forgot")}>ลืมรหัสผ่าน</button>}
      {!change && <button className="secondary-action" type="button" disabled={busy} onClick={() => go(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "สร้างบัญชีใหม่" : "กลับไปเข้าสู่ระบบ"}
      </button>}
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
