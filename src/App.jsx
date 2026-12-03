import React, { useState } from "react";
import "./App.css";

const pages = [
  { id: "dashboard", label: "หน้าหลัก", icon: "home" },
  { id: "monitoring", label: "ติดตาม", icon: "activity" },
  { id: "assessment", label: "แบบประเมิน", icon: "clipboard" },
  { id: "profile", label: "โปรไฟล์", icon: "user" },
];

const ndiQuestions = [
  {
    title: "ความรุนแรงของอาการปวด",
    options: [
      "ในขณะนี้ไม่มีอาการปวด",
      "ในขณะนี้มีอาการปวดเพียงเล็กน้อย",
      "ในขณะนี้มีอาการปวดปานกลาง",
      "ในขณะนี้มีอาการปวดค่อนข้างมาก",
      "ในขณะนี้มีอาการปวดมาก",
      "ในขณะนี้มีอาการปวดรุนแรงที่สุดเท่าที่จะจินตนาการได้",
    ],
  },
  {
    title: "การดูแลตนเอง (เช่น อาบน้ำ ล้างหน้า แปรงฟัน แต่งตัว)",
    options: [
      "สามารถทำเองได้ตามปกติโดยไม่ทำให้อาการปวดเพิ่มขึ้น",
      "สามารถทำเองได้ตามปกติแต่มีอาการปวดเพิ่มขึ้น",
      "การทำเองทำให้เกิดอาการปวดจึงต้องทำอย่างช้าๆ และระมัดระวัง",
      "ทำเองได้เป็นส่วนใหญ่แต่ต้องได้รับความช่วยเหลืออยู่บ้าง",
      "ต้องการความช่วยเหลือในการดูแลตนเองเกือบทั้งหมดทุกวัน",
      "ไม่สามารถแต่งตัวได้เอง อาบน้ำ/ชำระล้างร่างกายเองได้ด้วยความยากลำบากและต้องอยู่บนเตียง",
    ],
  },
  {
    title: "การยกของ",
    options: [
      "สามารถยกของหนักได้โดยไม่มีอาการปวดเพิ่มขึ้น",
      "สามารถยกของหนักได้แต่อาการปวดเพิ่มขึ้น",
      "อาการปวดทำให้ไม่สามารถยกของหนักขึ้นจากพื้นได้ แต่สามารถยกได้หากของนั้นอยู่ในที่ที่เหมาะสม เช่น บนโต๊ะ",
      "อาการปวดทำให้ไม่สามารถยกของหนักขึ้นจากพื้นได้ แต่สามารถยกได้หากของนั้นมีน้ำหนักเบาถึงปานกลางและจัดวางอยู่ในที่ที่เหมาะสม",
      "สามารถยกได้แค่ของที่มีน้ำหนักเบามากๆ",
      "ไม่สามารถยก/ถือ/หิ้ว/แบก/อุ้มหรือสะพายสิ่งของใดๆ ได้เลย",
    ],
  },
  {
    title: "การอ่าน",
    options: [
      "สามารถอ่านได้มากตามที่ต้องการโดยไม่มีอาการปวดคอ",
      "สามารถอ่านได้มากตามที่ต้องการโดยมีอาการปวดคอเพียงเล็กน้อย",
      "สามารถอ่านได้มากตามที่ต้องการโดยมีอาการปวดคอปานกลาง",
      "ไม่สามารถอ่านได้มากตามที่ต้องการเพราะมีอาการปวดคอปานกลาง",
      "แทบไม่สามารถอ่านได้เลยเพราะมีอาการปวดคอมาก",
      "ไม่สามารถอ่านได้เลย",
    ],
  },
  {
    title: "อาการปวดศีรษะ",
    options: [
      "ไม่มีอาการปวดศีรษะเลย",
      "มีอาการปวดศีรษะเล็กน้อยและนานๆ ครั้ง",
      "มีอาการปวดศีรษะปานกลางและนานๆ ครั้ง",
      "มีอาการปวดศีรษะปานกลางและบ่อยครั้ง",
      "มีอาการปวดศีรษะมากและบ่อยครั้ง",
      "มีอาการปวดศีรษะเกือบตลอดเวลา",
    ],
  },
  {
    title: "การมีสมาธิ",
    options: [
      "สามารถตั้งสมาธิได้อย่างที่ต้องการโดยไม่มีความยากลำบาก",
      "สามารถตั้งสมาธิได้อย่างที่ต้องการโดยมีความยากลำบากเพียงเล็กน้อย",
      "มีความยากลำบากปานกลางในการตั้งสมาธิเมื่อต้องการ",
      "มีความยากลำบากอย่างมากในการตั้งสมาธิเมื่อต้องการ",
      "มีความยากลำบากมากที่สุดในการตั้งสมาธิเมื่อต้องการ",
      "ไม่สามารถตั้งสมาธิได้เลย",
    ],
  },
  {
    title: "การทำงาน",
    options: [
      "สามารถทำงานได้มากตามต้องการ",
      "สามารถทำงานประจำได้เท่านั้นไม่มากไปกว่านั้น",
      "สามารถทำงานประจำได้เกือบทั้งหมดแต่ไม่มากไปกว่านั้น",
      "ไม่สามารถทำงานประจำได้เลย",
      "แทบจะทำงานอะไรไม่ได้เลย",
      "ไม่สามารถทำงานอะไรได้เลย",
    ],
  },
  {
    title: "การขับรถ",
    note: "หากท่านไม่ขับรถเป็นประจำ โปรดเลือกคำตอบที่ใกล้เคียงกับกิจกรรมที่ต้องนั่งและใช้สายตาต่อเนื่อง",
    options: [
      "สามารถทำได้โดยไม่มีอาการปวดคอ",
      "สามารถทำได้นานตามที่ต้องการโดยมีอาการปวดคอเพียงเล็กน้อย",
      "สามารถทำได้นานตามที่ต้องการโดยมีอาการปวดคอปานกลาง",
      "ไม่สามารถทำได้นานตามที่ต้องการเพราะมีอาการปวดคอปานกลาง",
      "แทบจะทำไม่ได้เลยเพราะมีอาการปวดคอมาก",
      "ไม่สามารถทำได้เลย",
    ],
  },
  {
    title: "การนอนหลับ",
    options: [
      "ไม่มีความยากลำบากในการนอนหลับ",
      "การนอนหลับถูกรบกวนเพียงเล็กน้อย (นอนไม่หลับน้อยกว่า 1 ชั่วโมง)",
      "การนอนหลับถูกรบกวนเล็กน้อย (นอนไม่หลับประมาณ 1–2 ชั่วโมง)",
      "การนอนหลับถูกรบกวนปานกลาง (นอนไม่หลับประมาณ 2–3 ชั่วโมง)",
      "การนอนหลับถูกรบกวนเป็นอย่างมาก (นอนไม่หลับประมาณ 3–5 ชั่วโมง)",
      "การนอนหลับถูกรบกวนอย่างสิ้นเชิง (นอนไม่หลับประมาณ 5–7 ชั่วโมง)",
    ],
  },
  {
    title: "กิจกรรมนันทนาการ/การพักผ่อน",
    options: [
      "สามารถทำกิจกรรมทุกอย่างได้โดยไม่มีอาการปวดคอเลย",
      "สามารถทำกิจกรรมทุกอย่างได้แต่มีอาการปวดคออยู่บ้าง",
      "สามารถทำกิจกรรมได้เป็นส่วนใหญ่แต่มีอาการปวดคออยู่บ้าง",
      "สามารถทำกิจกรรมได้เพียงบางอย่างเพราะมีอาการปวดคอ",
      "แทบจะทำกิจกรรมต่างๆ ไม่ได้เลยเพราะมีอาการปวดคอ",
      "ไม่สามารถทำกิจกรรมใดๆ ได้เลย",
    ],
  },
];

function getNdiInterpretation(score) {
  if (score <= 4) return "ไม่มีความบกพร่องของคอ";
  if (score <= 14) return "ความบกพร่องของคอระดับเล็กน้อย";
  if (score <= 24) return "ความบกพร่องของคอระดับปานกลาง";
  if (score <= 34) return "ความบกพร่องของคอระดับมาก";
  return "ความบกพร่องของคอระดับรุนแรง";
}

function App() {
  const [page, setPage] = useState("register");
  const [userName, setUserName] = useState("");
  const [nrsScore, setNrsScore] = useState(null);
  const [nrsResult, setNrsResult] = useState(null);
  const [answers, setAnswers] = useState(Array(ndiQuestions.length).fill(null));
  const [questionStep, setQuestionStep] = useState(-1);
  const [ndiResult, setNdiResult] = useState(null);
  function startAssessment() {
    setAnswers(Array(ndiQuestions.length).fill(null));
    setQuestionStep(-1);
    setNrsScore(null);
    setNrsResult(null);
    setNdiResult(null);
    setPage("assessment");
  }

  return (
    <div className="app app-shell">
      <header className="app-topbar">
        <a className="app-brand" href="#home" onClick={(event) => { event.preventDefault(); if (userName) setPage("dashboard"); }} aria-label="Lalah หน้าหลัก">
          <span className="brand-mark">L</span><span>Lalah</span>
        </a>
        <div className="demo-badge"><span /> โหมดทดลอง</div>
      </header>

      <main className="app-main" key={page}>
        {page === "register" && <RegisterPage onRegister={(name) => { setUserName(name); setPage("dashboard"); }} />}
        {page === "dashboard" && <Dashboard userName={userName} nrsResult={nrsResult} ndiResult={ndiResult} onNavigate={setPage} onStartAssessment={startAssessment} />}
        {page === "monitoring" && <MonitoringPage />}
        {page === "assessment" && <AssessmentPage score={nrsScore} setScore={setNrsScore} saveNrs={(score) => setNrsResult({ score, createdAt: new Date().toISOString() })} answers={answers} setAnswers={setAnswers} step={questionStep} setStep={setQuestionStep} result={ndiResult} nrsResult={nrsResult} onFinish={(score) => setNdiResult({ score, createdAt: new Date().toISOString() })} onRestart={() => { setAnswers(Array(ndiQuestions.length).fill(null)); setQuestionStep(-1); setNrsScore(null); setNrsResult(null); setNdiResult(null); }} onHome={() => setPage("dashboard")} />}
        {page === "profile" && <ProfilePage userName={userName} nrsResult={nrsResult} ndiResult={ndiResult} />}
        {page === "expert" && <ExpertPage onBack={() => setPage("profile")} />}
      </main>

      {userName && <nav className="bottom-nav" aria-label="เมนูหลัก">
        {pages.map((item) => (
          <button key={item.id} className={`bottom-nav__item${page === item.id || (page === "expert" && item.id === "profile") ? " is-active" : ""}`} aria-current={page === item.id ? "page" : undefined} onClick={() => setPage(item.id)}>
            <NavIcon name={item.icon} /><span>{item.label}</span>
          </button>
        ))}
      </nav>}
    </div>
  );
}

function RegisterPage({ onRegister }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    if (password !== confirmation) { setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน"); return; }
    setError("");
    onRegister(name.trim());
  }
  return <div className="screen-stack register-screen"><div className="register-intro"><span className="register-illustration"><span>✦</span><i/><b/></span><span className="eyebrow">WELCOME TO LALAH</span><h1>เริ่มดูแลตัวเอง<br/>ไปด้วยกัน</h1><p>สร้างบัญชีเพื่อเริ่มติดตาม<br/>สุขภาพคอของคุณ</p></div><form className="register-form" onSubmit={submit}><label className="register-field"><span>ชื่อที่ใช้แสดง</span><input autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="ชื่อของคุณ"/></label><label className="register-field"><span>อีเมล</span><input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com"/></label><label className="register-field"><span>รหัสผ่าน</span><input autoComplete="new-password" type="password" minLength="8" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="อย่างน้อย 8 ตัวอักษร"/></label><label className="register-field"><span>ยืนยันรหัสผ่าน</span><input autoComplete="new-password" type="password" minLength="8" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="กรอกรหัสผ่านอีกครั้ง"/></label>{error && <p className="inline-error" role="alert">{error}</p>}<button className="primary-action" type="submit">สมัครบัญชีทดลอง <span>→</span></button><p className="register-disclaimer">ใช้สำหรับทดลองหน้าสมัครสมาชิกเท่านั้น</p></form></div>;
}

function Dashboard({ userName, nrsResult, ndiResult, onNavigate, onStartAssessment }) {
  return <div className="screen-stack">
    <div className="welcome-row"><div><span className="eyebrow">LALAH · NECK CARE</span><h1>สวัสดี {userName || ""} <span className="wave">✦</span></h1><p>วันนี้คอของคุณรู้สึกเป็นอย่างไรบ้าง</p></div><div className="avatar-chip">{userName?.[0] || "ล"}</div></div>
    <section className="hero-card"><div className="hero-orb hero-orb--one"/><div className="hero-orb hero-orb--two"/><div className="hero-content"><span className="hero-kicker"><span className="live-dot"/> ดูแลสุขภาพคอในทุกวัน</span><h2>เริ่มต้นจาก<br/>การใส่ใจตัวเอง</h2><p>ใช้เวลาเพียงไม่กี่นาที<br/>เพื่อติดตามอาการของคุณ</p><button className="hero-button" onClick={onStartAssessment}>เริ่มประเมิน <span>→</span></button></div><div className="hero-art" aria-hidden="true"><div className="hero-ring"/><div className="hero-person"><span className="person-head"/><span className="person-neck"/><span className="person-body"/><span className="person-arm"/></div><span className="sparkle sparkle-one">✳</span><span className="sparkle sparkle-two">✦</span></div></section>
    <div className="section-title-row"><div><span className="eyebrow">YOUR CHECK-IN</span><h2>เช็กอินวันนี้</h2></div></div>
    <section className="checkin-grid">
      <button className="checkin-card" onClick={onStartAssessment}><span className="checkin-icon pain-icon"><NavIcon name="heart"/></span><span className="checkin-label">ระดับความปวด NRS</span><strong>{nrsResult ? `${nrsResult.score} / 10` : "เริ่มเช็กอิน"}</strong><small>{nrsResult ? painLabel(nrsResult.score) : "ขั้นตอนแรกของการประเมิน"}</small><span className="card-arrow">↗</span></button>
      <button className="checkin-card" onClick={onStartAssessment}><span className="checkin-icon ndi-icon"><NavIcon name="clipboard"/></span><span className="checkin-label">แบบประเมิน NDI</span><strong>{ndiResult ? `${ndiResult.score} / 50` : "10 คำถาม"}</strong><small>{ndiResult ? getNdiInterpretation(ndiResult.score) : "เริ่มจาก NRS แล้วทำต่อ"}</small><span className="card-arrow">↗</span></button>
    </section>
    <button className="monitor-promo" onClick={() => onNavigate("monitoring")}><span className="monitor-promo-icon"><NavIcon name="activity"/></span><span className="monitor-promo-copy"><strong>ติดตามท่าทางคอ</strong><p>ดูสถานะการเชื่อมต่อกล้อง</p></span><span className="promo-chevron">›</span><span className="coming-soon">เร็ว ๆ นี้</span></button>
  </div>;
}

function MonitoringPage() {
  return <div className="screen-stack"><div className="screen-heading"><span className="eyebrow">POSTURE MONITOR</span><h1>ติดตามท่าทางคอ</h1><p>พื้นที่แสดงภาพจากกล้อง Tapo C210</p></div><section className="camera-preview"><div className="camera-grid"/><div className="camera-status"><span className="status-dot"/> ยังไม่เชื่อมต่อกล้อง</div><div className="camera-lens"><span/></div><div className="camera-caption"><span>LIVE PREVIEW</span><span>-- : -- : --</span></div></section><div className="connection-card"><span className="connection-icon"><NavIcon name="activity"/></span><div><strong>รอการเชื่อมต่อ</strong><p>หน้าจอนี้เป็นตัวอย่างการออกแบบ<br/>ภาพจากกล้องจะแสดงเมื่อเชื่อมต่อระบบ</p></div></div><section className="angle-card"><div className="section-title-row"><div><span className="eyebrow">POSTURE DATA</span><h2>ผลวิเคราะห์ท่าทาง</h2></div><span className="pending-pill">รอข้อมูล</span></div><div className="angle-values"><div><span>CVA</span><strong>--<small>°</small></strong><p>องศาคอ</p></div><div className="angle-divider"/><div><span>HTA</span><strong>--<small>°</small></strong><p>องศาศีรษะ</p></div></div></section><p className="prototype-note"><span>ⓘ</span> การวิเคราะห์อัตโนมัติจะพร้อมเมื่อเชื่อมต่อกล้องและ AI backend</p></div>;
}

function PainPage({ score, result, onChoose, onSave, onContinue }) {
  const [error, setError] = useState("");
  function save() { if (score === null) { setError("เลือกระดับความปวดก่อนดำเนินการต่อ"); return; } setError(""); onSave(score); onContinue(); }
  return <div className="screen-stack"><div className="screen-heading"><span className="eyebrow">STEP 1 OF 2 · NRS</span><h1>ระดับความปวด</h1><p>ประเมินความปวดคอของคุณในขณะนี้</p></div><section className="pain-scale-card"><div className="pain-score-display"><div><span>ระดับความปวดของคุณ</span><div className="pain-score-line"><strong>{score === null ? "—" : score}</strong><small>/ 10</small></div></div><div className={`pain-state pain-state--${score === null ? "empty" : score < 4 ? "low" : score < 7 ? "mid" : "high"}`}><NavIcon name="heart"/><span>{score === null ? "รอเลือกคะแนน" : painLabel(score)}</span></div></div><div className="pain-scale" role="group" aria-label="เลือกระดับความปวด 0 ถึง 10">{Array.from({ length: 11 }, (_, value) => <button type="button" key={value} aria-pressed={score === value} className={`pain-number${score === value ? " selected" : ""}`} onClick={() => { onChoose(value); setError(""); }}>{value}</button>)}</div><div className="pain-labels"><span><b>0</b> ไม่ปวดเลย</span><span>ปวดมากที่สุด <b>10</b></span></div><div className="pain-spectrum" style={{ "--pain-marker": `${score === null ? 0 : score * 10}%` }}><span/></div><p className="pain-hint">{score === null ? "แตะตัวเลขที่ตรงกับความรู้สึกของคุณ" : `คุณเลือก ${score} คะแนน · ${painLabel(score)}`}</p><button className="primary-action" onClick={save}>ยืนยันคะแนนและไปต่อ <span>→</span></button>{error && <p className="inline-error" role="alert">{error}</p>}{result && <div className="saved-state" role="status"><span>✓</span><div><strong>เลือกคะแนน NRS แล้ว</strong><p>ขั้นตอนถัดไปคือแบบประเมิน NDI</p></div></div>}</section><p className="prototype-note"><span>ⓘ</span> NRS เป็นขั้นตอนแรก คะแนนจะแสดงพร้อมผล NDI หลังตอบครบ</p></div>;
}

function AssessmentPage({ score, setScore, saveNrs, answers, setAnswers, step, setStep, result, nrsResult, onFinish, onRestart, onHome }) {
  const [error, setError] = useState("");
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const totalScore = answers.reduce((sum, answer) => sum + (answer ?? 0), 0);
  const question = ndiQuestions[step];
  function next() { if (answers[step] === null) { setError("เลือกคำตอบที่ใกล้เคียงกับคุณที่สุด"); return; } setError(""); if (step === ndiQuestions.length - 1) { onFinish(totalScore); setStep(ndiQuestions.length); } else setStep(step + 1); }
  if (step < 0) return <PainPage score={score} result={nrsResult} onChoose={setScore} onSave={saveNrs} onContinue={() => setStep(0)} />;
  if (result || step >= ndiQuestions.length) return <div className="screen-stack"><div className="screen-heading"><span className="eyebrow">ASSESSMENT COMPLETE</span><h1>ผลการประเมิน</h1><p>สรุปผลการประเมินของคุณ</p></div><section className="result-card"><div className="result-ring"><strong>{result?.score ?? totalScore}</strong><span>/ 50</span></div><span className="result-label">คะแนน NDI</span><h2>{getNdiInterpretation(result?.score ?? totalScore)}</h2><div className="combined-result"><div><span className="summary-dot dot-nrs"/><small>ระดับความปวด NRS</small><strong>{nrsResult ? `${nrsResult.score} / 10` : "ยังไม่ได้ประเมิน"}</strong></div><div><span className="summary-dot dot-ndi"/><small>แบบประเมิน NDI</small><strong>{result?.score ?? totalScore} / 50</strong></div></div><p className="result-explainer">คะแนน NRS และ NDI แสดงแยกกัน ไม่รวมเป็นคะแนนเดียว</p><div className="result-divider"/><div className="result-actions"><button className="primary-action" onClick={onHome}>กลับหน้าหลัก <span>→</span></button><button className="secondary-action" onClick={onRestart}>ทำแบบประเมินอีกครั้ง</button></div></section><p className="prototype-note"><span>ⓘ</span> ผลนี้เป็นตัวอย่างจากการทดลองใช้งาน ไม่ใช่การวินิจฉัยทางการแพทย์</p></div>;
  return <div className="screen-stack assessment-screen"><div className="screen-heading"><span className="eyebrow">NECK DISABILITY INDEX</span><h1>แบบประเมิน NDI</h1><p>เลือกคำตอบที่ตรงกับอาการของคุณมากที่สุด</p></div><section className="assessment-progress"><div className="progress-meta"><span>คำถามที่ {step + 1} <i>จาก {ndiQuestions.length}</i></span><strong>{answeredCount * 10}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${answeredCount / ndiQuestions.length * 100}%` }}/></div></section><section className="question-card"><span className="question-index">คำถาม {String(step + 1).padStart(2, "0")}</span><h2>{question.title}</h2>{question.note && <p className="question-note">{question.note}</p>}<div className="answer-list" role="group" aria-label={question.title}>{question.options.map((option, score) => <button type="button" aria-pressed={answers[step] === score} className={`answer-option${answers[step] === score ? " selected" : ""}`} key={option} onClick={() => { setAnswers((current) => current.map((answer, index) => index === step ? score : answer)); setError(""); }}><span className="answer-score">{score}</span><span className="answer-copy">{option}</span><span className="answer-check">✓</span></button>)}</div>{error && <p className="inline-error" role="alert">{error}</p>}<div className="question-actions"><button className="back-action" disabled={step === 0} onClick={() => { setError(""); setStep(step - 1); }}>ย้อนกลับ</button><button className="primary-action" onClick={next}>{step === ndiQuestions.length - 1 ? "ดูผลประเมิน" : "ข้อต่อไป"}<span>→</span></button></div></section><p className="prototype-note"><span>ⓘ</span> คะแนนสะสมจะยังไม่แสดงจนกว่าจะทำแบบประเมินครบ</p></div>;
}

function ProfilePage({ userName, nrsResult, ndiResult }) {
  return <div className="screen-stack">
    <div className="screen-heading"><span className="eyebrow">YOUR SPACE</span><h1>โปรไฟล์</h1><p>พื้นที่ส่วนตัวสำหรับติดตามสุขภาพของคุณ</p></div>
    <section className="profile-hero"><div className="profile-avatar">{userName?.[0] || "ล"}</div><div><strong>{userName || "ผู้ใช้งาน Lalah"}</strong><p>สมาชิก Lalah · โหมดทดลอง</p></div><span className="role-badge role-badge--user">ผู้ใช้</span></section>
    <section className="profile-summary"><div className="section-title-row"><div><span className="eyebrow">THIS SESSION</span><h2>ผลทดลองล่าสุด</h2></div></div><div className="summary-line"><span><i className="summary-dot dot-nrs"/>ระดับความปวด NRS</span><strong>{nrsResult ? `${nrsResult.score} / 10` : "ยังไม่ได้ประเมิน"}</strong></div><div className="summary-line"><span><i className="summary-dot dot-ndi"/>แบบประเมิน NDI</span><strong>{ndiResult ? `${ndiResult.score} / 50` : "ยังไม่ได้ประเมิน"}</strong></div></section>
  </div>;
}

function ExpertPage({ onBack }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  return <div className="screen-stack expert-screen"><div className="expert-heading-row"><div><span className="eyebrow">CARE TEAM · PREVIEW</span><h1>ติดตามผู้ป่วย</h1><p>ภาพรวมผู้ป่วยในความดูแล</p></div><button className="expert-back" onClick={onBack} aria-label="กลับไปโปรไฟล์">×</button></div><div className="expert-preview-banner"><span>PREVIEW</span> ตัวอย่างหน้าสำหรับผู้เชี่ยวชาญ</div><section className="expert-stats"><article><span>ผู้ป่วยทั้งหมด</span><strong>0</strong><small>ในความดูแล</small></article><article><span>ต้องติดตาม</span><strong>0</strong><small>รอข้อมูลประเมิน</small></article></section><label className="patient-search"><NavIcon name="search"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ค้นหาชื่อผู้ป่วย"/><span>⌕</span></label><div className="patient-filters"><button className={filter === "all" ? "selected" : ""} onClick={() => setFilter("all")}>ผู้ป่วยทั้งหมด <b>0</b></button><button className={filter === "followup" ? "selected" : ""} onClick={() => setFilter("followup")}>ต้องติดตาม <b>0</b></button></div><section className="patient-empty"><div className="empty-people"><span/><span/><span/><b>0</b></div><h2>{search ? "ไม่พบรายชื่อผู้ป่วย" : "ยังไม่มีผู้ป่วยในความดูแล"}</h2><p>เมื่อระบบกำหนดรายชื่อผู้ป่วยให้บัญชีผู้เชี่ยวชาญ<br/>รายการและผลประเมินจะแสดงในหน้านี้</p></section><p className="prototype-note"><span>ⓘ</span> หน้านี้เป็นตัวอย่าง UX/UI ยังไม่มีรายชื่อหรือข้อมูลผู้ป่วยจริง</p></div>;
}

function NavIcon({ name }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4"/></>,
    heart: <><path d="M20.8 8.7c0 5.2-8.8 10.2-8.8 10.2S3.2 13.9 3.2 8.7a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6M8.5 10h7M8.5 14h7M8.5 18h4"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    users: <><circle cx="9" cy="8" r="3.2"/><path d="M2.7 20a6.3 6.3 0 0 1 12.6 0M16 5.1a3.2 3.2 0 0 1 0 6.2M17.6 14.1a5.3 5.3 0 0 1 3.7 5"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.2 4.2"/></>,
  };
  return <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function painLabel(score) { if (score === 0) return "ไม่ปวดเลย"; if (score <= 3) return "ปวดเล็กน้อย"; if (score <= 6) return "ปวดปานกลาง"; if (score <= 9) return "ปวดมาก"; return "ปวดมากที่สุด"; }

export default App;
