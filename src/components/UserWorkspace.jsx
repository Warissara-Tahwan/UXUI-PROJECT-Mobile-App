import Illustration from "./Illustration.jsx";
import { TrendChart } from "./HealthViews.jsx";
import React, { useEffect, useRef, useState } from "react";
import AssessmentFlow from "./AssessmentFlow.jsx";
import { ChangePassword, LogoutButton } from "./AuthScreens.jsx";
import { DataState, formatDate, History, Trends } from "./HealthViews.jsx";
import { PersonalHealthCard, PersonalHealthForm } from "./PersonalHealth.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import { getExpertDirectory, healthError, loadHealth, updateFullName } from "../lib/health.js";

const pages = [
  { id: "dashboard", label: "หน้าหลัก", icon: "home" },
  { id: "monitoring", label: "ติดตามท่าทาง", icon: "activity" },
  { id: "assessment", label: "แบบประเมิน", icon: "clipboard" },
  { id: "profile", label: "โปรไฟล์", icon: "user" },
];

const types = ["nrs", "ndi", "posture"];
const pending = { records: [], loading: true, error: "" };

function useHealth(userId) {
  const [health, setHealth] = useState({ nrs: pending, ndi: pending, posture: pending });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setHealth((previous) => Object.fromEntries(types.map((type) => [
      type, { ...previous[type], loading: true, error: "" },
    ])));
    const complete = (type, changes) => setHealth((previous) => ({
      ...previous, [type]: { ...previous[type], loading: false, ...changes },
    }));
    const timeout = setTimeout(() => {
      controller.abort();
      setHealth((previous) => Object.fromEntries(types.map((type) => [
        type, previous[type].loading ? { ...previous[type], loading: false, error: "โหลดข้อมูลนานเกินไป กรุณาลองใหม่" } : previous[type],
      ])));
    }, 15000);
    Promise.allSettled(types.map(async (type) => {
      try {
        const records = await loadHealth(type, userId, controller.signal);
        if (!controller.signal.aborted) complete(type, { records });
      } catch (failure) {
        if (!controller.signal.aborted) complete(type, { error: healthError(failure) });
      }
    })).then(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [userId, revision]);

  function remember(type, saved) {
    setHealth((previous) => ({
      ...previous,
      [type]: { ...previous[type], error: "", records: [saved, ...previous[type].records.filter((row) => row.id !== saved.id)]
        .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)) },
    }));
    refresh();
  }
  function refresh() { setRevision((value) => value + 1); }
  return { health, refresh, remember };
}

export default function UserWorkspace({ profile, questions, labels, Icon }) {
  const [page, setPage] = useState("dashboard");
  const [historyOrigin, setHistoryOrigin] = useState("profile");
  const [userName, setUserName] = useState(profile.full_name?.trim() || "ผู้ใช้งาน Lalah");
  const { health, refresh, remember } = useHealth(profile.id);
  const { refreshProfile } = useAuth();
  const personal = {
    data: profile.healthUnavailable ? null : profile,
    enabled: !profile.healthUnavailable,
  };
  const onboardingKey = `lalah:health-setup:${profile.id}`;
  const [healthSetupDone, setHealthSetupDone] = useState(() => {
    try { return localStorage.getItem(onboardingKey) === "done"; } catch { return false; }
  });
  const [profileNotice, setProfileNotice] = useState("");
  const onboarding = page === "dashboard" && !healthSetupDone && personal.data && (
    personal.data.weight_kg == null || personal.data.height_cm == null
  );

  function finishHealthSetup() {
    setHealthSetupDone(true);
    try { localStorage.setItem(onboardingKey, "done"); } catch { /* Storage may be unavailable. */ }
  }

  function acceptHealth(initialSetup) {
    refreshProfile();
    finishHealthSetup();
    setProfileNotice("บันทึกข้อมูลสุขภาพเรียบร้อยแล้ว");
    if (!initialSetup) navigate("profile");
  }

  function navigate(next) {
    if (next === page) return;
    if (next === "history") setHistoryOrigin(page);
    if (next === "dashboard" || next === "history" || next === "monitoring") refresh();
    setPage(next);
    if (next !== "profile") setProfileNotice("");
    window.scrollTo(0, 0);
  }

  const activePage = page === "history" ? historyOrigin : ["consent", "edit", "edit-health"].includes(page) ? "profile" : page;
  return <div className="app app-shell">
    <header className="app-topbar">
      <a className="app-brand" href="#home" onClick={(event) => { event.preventDefault(); navigate("dashboard"); }} aria-label="Lalah หน้าหลัก">
        <span className="brand-mark">L</span><span>Lalah</span>
      </a>
    </header>
    <main className="app-main">
      {onboarding ? <PersonalHealthForm userId={profile.id} data={personal.data} onboarding
        onSaved={() => acceptHealth(true)} onBack={finishHealthSetup}/> : <>
      {profileNotice && <p className="auth-notice" role="status">{profileNotice}</p>}
      {page === "dashboard" && <Dashboard name={userName} health={health} personal={personal} labels={labels} onRetry={refresh} navigate={navigate} start={() => navigate("assessment")} Icon={Icon}/>}
      {page === "monitoring" && <Monitoring status={health.posture} onRetry={refresh} Icon={Icon}/>}
      <div hidden={page !== "assessment"}>
        <AssessmentFlow userId={profile.id} questions={questions} labels={labels}
          onSaved={remember} onHome={() => navigate("dashboard")} icon={<Icon name="heart"/>}/>
      </div>
      {page === "profile" && <Profile name={userName} health={health} personal={personal} navigate={navigate} Icon={Icon}/>}
      {page === "edit-health" && <PersonalHealthForm userId={profile.id} data={personal.data}
        onBack={() => navigate("profile")} onSaved={() => acceptHealth(false)}/>}
      {page === "edit" && <EditProfile userId={profile.id} name={userName} onBack={() => navigate("profile")}
        onSaved={(name) => { setUserName(name); navigate("profile"); }}/>}
      {page === "history" && <div className="screen-stack">
        <History health={health} labels={labels} onRetry={refresh}/>
        <button className="secondary-action" type="button" onClick={() => navigate(historyOrigin)}>
          {historyOrigin === "dashboard" ? "กลับหน้าหลัก" : "กลับไปโปรไฟล์"}
        </button>
      </div>}
      {page === "consent" && <div className="screen-stack">
        <div className="screen-heading"><h1>จัดการความยินยอม</h1><p>กำหนดว่าใครเข้าถึงข้อมูลสุขภาพของคุณได้</p></div>
        <section className="profile-summary">การให้และถอนความยินยอมผ่านแอปอยู่ระหว่างเตรียมการ</section>
        <ExpertDirectory />
        <button className="secondary-action" type="button" onClick={() => navigate("profile")}>กลับไปโปรไฟล์</button>
      </div>}
      </>}
    </main>
    {!onboarding && <nav className="bottom-nav" aria-label="เมนูหลัก">
      {pages.map(({ id, label, icon }) => <button key={id} type="button"
        className={`bottom-nav__item${activePage === id ? " is-active" : ""}`}
        aria-current={activePage === id ? "page" : undefined} onClick={() => navigate(id)}>
        <Icon name={icon}/><span>{label}</span>
      </button>)}
    </nav>}
  </div>;
}

function Dashboard({ name, health, personal, labels, onRetry, navigate, start, Icon }) {
  const nrs = health.nrs.records[0];
  const ndi = health.ndi.records[0];
  return <div className="screen-stack">
    <div className="welcome-row"><div><h1>สวัสดี {name} <span className="wave" aria-hidden="true">✦</span></h1><p>วันนี้คอของคุณรู้สึกเป็นอย่างไรบ้าง</p></div><div className="avatar-chip" aria-hidden="true">{Array.from(name)[0]}</div></div>
    <section className="hero-card"><div className="hero-orb hero-orb--one"/><div className="hero-orb hero-orb--two"/>
      <div className="hero-content"><h2>เริ่มต้นจาก<br/>การใส่ใจตัวเอง</h2><p>เช็กระดับความปวดและติดตามอาการของคุณ</p>
        <button className="hero-button" type="button" onClick={start}>เริ่มประเมิน <span>→</span></button></div>
      <Illustration scene="work" className="dashboard-art"/>
    </section>
    <div className="section-title-row"><h2>สุขภาพล่าสุด</h2></div>
    <section className="checkin-grid">
      {[["nrs", nrs, "ระดับความปวด NRS", 10, "pain-icon", "heart"], ["ndi", ndi, "แบบประเมิน NDI", 50, "ndi-icon", "clipboard"]].map(
        ([type, result, title, max, style, icon]) => <article key={type} className="checkin-card">
          <span className={`checkin-icon ${style}`}><Icon name={icon}/></span><span className="checkin-label">{title}</span>
          <strong>{result ? `${result.score} / ${max}` : health[type].loading ? "กำลังโหลด…" : health[type].error ? "โหลดข้อมูลไม่ได้" : "ยังไม่มีข้อมูล"}</strong>
          {result && <><small>{result.interpretation || labels[type](result.score)}</small><time dateTime={result.createdAt}>{formatDate(result.createdAt)}</time></>}
        </article>)}
    </section>
    <PersonalHealthCard health={personal} onOpen={() => navigate("profile")}/>
    <button type="button" className="monitor-promo" onClick={() => navigate("monitoring")}>
      <span className="monitor-promo-icon"><Icon name="activity"/></span>
      <span className="monitor-promo-copy"><strong>ติดตามท่าทางคอ</strong>
        <span className="posture-overview"><AngleValue status={health.posture} field="cva"/> · <AngleValue status={health.posture} field="hta"/></span></span>
      <span className="promo-chevron" aria-hidden="true">›</span>
    </button>
    <Trends health={health} onRetry={onRetry} labels={labels}/>
    <History health={health} labels={labels} onRetry={onRetry} limit={3} onOpen={() => navigate("history")}/>
  </div>;
}

function AngleValue({ field, status }) {
  const value = status.records.find((row) => row[field] != null)?.[field];
  return <>{field.toUpperCase()} {value == null ? (status.loading ? "กำลังโหลด" : status.error ? "โหลดไม่ได้" : "ยังไม่มีข้อมูล") : `${value}°`}</>;
}

function Monitoring({ status, onRetry, Icon }) {
  const readings = status.records.filter((row) => row.cva != null || row.hta != null);
  return <div className="screen-stack">
    <div className="screen-heading"><h1>ติดตามท่าทางคอ</h1><p>สถานะกล้องและประวัติการวัดมุม</p></div>
    <section className="camera-preview">
      <div className="camera-grid"/><div className="camera-status"><span className="status-dot"/>ยังไม่เชื่อมต่อกล้อง</div>
      <Illustration scene="desk" className="desk-art"/><div className="camera-caption"><span>Tapo C210</span><span>ยังไม่มีภาพจากกล้อง</span></div>
    </section>
    <div className="connection-card"><span className="connection-icon"><Icon name="activity"/></span>
      <div><strong>กล้อง Tapo C210</strong><p>การรับภาพและวิเคราะห์ท่าทางอัตโนมัติอยู่ระหว่างเตรียมการ</p></div>
    </div>
    <section className="angle-card"><div className="section-title-row"><h2>มุมที่วัดล่าสุด</h2></div>
      <div className="angle-values">
        <div><strong><AngleValue field="cva" status={status}/></strong><p>ท่าทางศีรษะยื่นไปด้านหน้า</p></div><div className="angle-divider"/>
        <div><strong><AngleValue field="hta" status={status}/></strong><p>มุมเอียงของศีรษะ</p></div>
      </div>
    </section>
    {["cva","hta"].map(field => <TrendChart key={field} field={field} label={"แนวโน้ม " + field.toUpperCase()} status={status} unit="°" onRetry={onRetry}/>)}
    <section className="profile-summary health-history">
      <div className="section-title-row"><h2>ประวัติการติดตามล่าสุด</h2></div>
      {readings.slice(0, 10).map(({ id, createdAt, cva, hta }) => <article key={id}>
        <time dateTime={createdAt}>{formatDate(createdAt)}</time>
        <span>{[cva == null ? null : `CVA ${cva}°`, hta == null ? null : `HTA ${hta}°`].filter(Boolean).join(" · ")}</span>
      </article>)}
      {(!readings.length || status.loading || status.error) && <DataState status={status} onRetry={onRetry} empty="ยังไม่มีข้อมูลการวัดท่าทาง"/>}
    </section>
  </div>;
}

function Profile({ name, health, personal, navigate, Icon }) {
  return <div className="screen-stack">
    <div className="screen-heading"><h1>โปรไฟล์</h1><p>จัดการบัญชีและข้อมูลของคุณ</p></div>
    <section className="profile-hero"><div className="profile-avatar" aria-hidden="true">{Array.from(name)[0]}</div><div><strong>{name}</strong><p>สมาชิก Lalah</p></div><span className="role-badge role-badge--user">ผู้ใช้</span></section>
    <PersonalHealthCard health={personal} profile onOpen={() => navigate("edit-health")}/>
    <section className="profile-summary">
      <div className="section-title-row"><h2>ผลประเมินล่าสุด</h2></div>
      {[["nrs", "ระดับความปวด NRS", 10], ["ndi", "แบบประเมิน NDI", 50]].map(([type, label, max]) =>
        <div key={type} className="summary-line"><span><i className={`summary-dot dot-${type}`}/>{label}</span>
          <strong>{health[type].records[0] ? `${health[type].records[0].score} / ${max}` : health[type].loading ? "กำลังโหลด…" : health[type].error ? "โหลดข้อมูลไม่ได้" : "ยังไม่มีข้อมูล"}</strong></div>)}
    </section>
    <div className="profile-menu">
      {[["edit", "แก้ไขข้อมูลส่วนตัว", "user"], ["history", "ประวัติแบบประเมิน", "clipboard"], ["consent", "จัดการความยินยอม", "users"]]
        .map(([page, title, icon]) => <button key={page} className="profile-menu-item" type="button" onClick={() => navigate(page)}>
          <Icon name={icon}/><strong>{title}</strong><span aria-hidden="true">›</span>
        </button>)}
      <ChangePassword/>
    <LogoutButton confirm/>
    </div>
  </div>;
}

function ExpertDirectory() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState({ records: [], loading: true, error: "" });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setStatus({ records: [], loading: true, error: "" });
    getExpertDirectory(controller.signal).then((records) => {
      if (!controller.signal.aborted) setStatus({ records, loading: false, error: "" });
    }).catch(() => {
      if (!controller.signal.aborted) setStatus({ records: [], loading: false, error: "โหลดรายชื่อผู้เชี่ยวชาญไม่สำเร็จ" });
    });
    return () => controller.abort();
  }, [revision]);
  const found = status.records.filter(({ full_name }) => full_name.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="profile-summary">
    <div className="section-title-row"><h2>ค้นหาผู้เชี่ยวชาญ</h2></div>
    <label className="register-field">ชื่อผู้เชี่ยวชาญ
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
    </label>
    {found.length ? <ul>{found.map(({ id, full_name }) => <li key={id}>{full_name}</li>)}</ul>
      : <DataState status={status} empty="ไม่พบผู้เชี่ยวชาญ" onRetry={() => setRevision((value) => value + 1)}/>}
  </section>;
}

function EditProfile({ userId, name, onBack, onSaved }) {
  const [value, setValue] = useState(name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const saving = useRef(null);
  useEffect(() => () => saving.current?.abort(), []);
  async function submit(event) {
    event.preventDefault();
    if (saving.current) return;
    if (!value.trim()) return setError("กรุณากรอกชื่อ-นามสกุล");
    const controller = new AbortController();
    saving.current = controller;
    const timeout = setTimeout(() => {
      if (saving.current !== controller) return;
      saving.current = null;
      controller.abort();
      setError("ระบบยังไม่ยืนยันการบันทึกชื่อ กรุณาลองใหม่");
      setBusy(false);
    }, 15000);
    setBusy(true);
    setError("");
    try {
      await updateFullName(userId, value.trim(), controller.signal);
      if (!controller.signal.aborted) onSaved(value.trim());
    } catch {
      if (!controller.signal.aborted) setError("บันทึกชื่อไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      clearTimeout(timeout);
      if (!controller.signal.aborted) {
        saving.current = null;
        setBusy(false);
      }
    }
  }
  return <div className="screen-stack">
    <div className="screen-heading"><h1>แก้ไขข้อมูลส่วนตัว</h1></div>
    <form className="profile-summary" onSubmit={submit} aria-busy={busy}>
      <label className="register-field">ชื่อ-นามสกุล
        <input autoComplete="name" value={value} onChange={(event) => setValue(event.target.value)} disabled={busy} required/>
      </label>
      {error && <p className="inline-error" role="alert">{error}</p>}
      <button className="primary-action" type="submit" disabled={busy}>{busy ? "กำลังบันทึก…" : "บันทึก"}</button>
      <button className="secondary-action" type="button" disabled={busy} onClick={onBack}>ยกเลิก</button>
    </form>
  </div>;
}
