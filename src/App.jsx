import React, { useEffect, useRef, useState } from "react";
import "./App.css";

const STORAGE_KEY = "lalah-assessments-v1";
const pages = [
  { id: "dashboard", label: "ภาพรวม" },
  { id: "monitoring", label: "ตรวจท่าทาง" },
  { id: "assessment", label: "บันทึก NDI" },
  { id: "result", label: "ผลล่าสุด" },
  { id: "history", label: "ประวัติ" },
  { id: "profile", label: "บัญชีผู้ใช้" },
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

function readRecords() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function App() {
  const [page, setPage] = useState("dashboard");
  const [records, setRecords] = useState(readRecords);
  const [notice, setNotice] = useState("");

  function saveRecord(values) {
    const record = { id: `${Date.now()}`, createdAt: new Date().toISOString(), ...values };
    const next = [record, ...records];
    setRecords(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice("บันทึกข้อมูลไว้ในเบราว์เซอร์นี้แล้ว");
    } catch {
      setNotice("บันทึกในเบราว์เซอร์ไม่ได้ กรุณาตรวจสอบพื้นที่จัดเก็บ");
    }
    setPage("result");
  }

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="#dashboard" onClick={() => setPage("dashboard")}>LALAH</a>
        <nav className="header-nav" aria-label="เมนูหลัก">
          {pages.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "nav-active" : ""}
              aria-current={page === item.id ? "page" : undefined}
              onClick={() => setPage(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {notice && <div className="notice" role="status">{notice}</div>}
      <main className="main">
        {page === "dashboard" && <Dashboard records={records} onNavigate={setPage} />}
        {page === "monitoring" && <Monitoring onSave={saveRecord} />}
        {page === "assessment" && <Assessment onSave={saveRecord} />}
        {page === "result" && <Results record={records[0]} onNavigate={setPage} />}
        {page === "history" && <History records={records} />}
        {page === "profile" && <Profile recordsCount={records.length} />}
      </main>
    </div>
  );
}

function Dashboard({ records, onNavigate }) {
  const latest = records[0];
  const latestCva = records.find((record) => record.cva !== null && record.cva !== undefined);
  const latestHta = records.find((record) => record.hta !== null && record.hta !== undefined);
  const latestNdi = records.find((record) => record.ndi !== null && record.ndi !== undefined);
  const stats = [
    { title: "การบันทึกล่าสุด", value: latest ? formatDate(latest.createdAt) : "ยังไม่มี", detail: "วันที่ทำรายการ" },
    { title: "CVA ล่าสุด", value: formatAngle(latestCva?.cva), detail: "องศา" },
    { title: "HTA ล่าสุด", value: formatAngle(latestHta?.hta), detail: "องศา" },
    { title: "NDI ล่าสุด", value: latestNdi?.ndi ?? "--", detail: "คะแนนจาก 50" },
  ];

  return (
    <>
      <div className="page-heading">
        <div className="eyebrow">LALAH</div>
        <h1>แดชบอร์ดสุขภาพคอ</h1>
        <p>บันทึกและติดตามค่าที่ประเมินด้วยตนเอง</p>
      </div>
      <section className="stats-grid" aria-label="ข้อมูลล่าสุด">
        {stats.map((item) => (
          <article className="stat-card" key={item.title}>
            <div className="stat-title">{item.title}</div>
            <strong>{item.value}</strong>
            <small>{item.detail}</small>
          </article>
        ))}
      </section>
      <section className="dashboard-grid">
        <div className="panel trend-panel">
          <h2>เริ่มต้นใช้งาน</h2>
          <p className="panel-copy">เปิดกล้องเพื่อดูภาพตัวอย่าง แล้วกรอกค่าที่วัดได้ หรือบันทึกคะแนน NDI ที่ประเมินไว้แล้ว</p>
          <div className="action-row">
            <button className="button-primary" onClick={() => onNavigate("monitoring")}>ตรวจท่าทางและบันทึกค่า</button>
            <button className="button-outline" onClick={() => onNavigate("assessment")}>บันทึกคะแนน NDI</button>
          </div>
        </div>
        <div className="panel quick-panel">
          <h2>ข้อมูลของคุณ</h2>
          <p className="panel-copy">มีรายการบันทึกแล้ว {records.length} รายการ</p>
          <button className="button-outline" onClick={() => onNavigate("history")}>ดูประวัติทั้งหมด</button>
        </div>
      </section>
      <section className="panel history-panel">
        <div className="section-heading"><h2>ประวัติล่าสุด</h2><button className="text-button" onClick={() => onNavigate("history")}>ดูทั้งหมด</button></div>
        {records.length ? <RecordTable records={records.slice(0, 5)} /> : <p className="empty-text">ยังไม่มีข้อมูล เริ่มบันทึกจากปุ่มด้านบนได้เลย</p>}
      </section>
    </>
  );
}

function Monitoring({ onSave }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState("");
  const [cameraOn, setCameraOn] = useState(false);
  const [cva, setCva] = useState("");
  const [hta, setHta] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => () => streamRef.current?.getTracks().forEach((track) => track.stop()), []);

  async function startCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("เบราว์เซอร์นี้ไม่รองรับกล้อง หรือกรุณาเปิดเว็บผ่าน HTTPS/localhost");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraOn(true);
    } catch (error) {
      setCameraError(error.name === "NotAllowedError" ? "ไม่ได้รับอนุญาตให้ใช้กล้อง กรุณาอนุญาตในตั้งค่าเบราว์เซอร์" : "เปิดกล้องไม่สำเร็จ กรุณาตรวจสอบว่ามีกล้องเชื่อมต่ออยู่");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  }

  function submit(event) {
    event.preventDefault();
    if (cva === "" && hta === "") {
      setFormError("กรอกค่า CVA หรือ HTA อย่างน้อยหนึ่งค่า");
      return;
    }
    setFormError("");
    onSave({ cva: cva === "" ? null : Number(cva), hta: hta === "" ? null : Number(hta) });
    stopCamera();
  }

  return (
    <PagePanel eyebrow="MONITORING" title="ตรวจท่าทางคอ" description="เปิดภาพจากกล้องและบันทึกค่ามุมที่คุณวัดได้">
      <div className="camera-box">
        <video ref={videoRef} autoPlay muted playsInline aria-label="ภาพตัวอย่างจากกล้อง" />
        {!cameraOn && <div className="camera-placeholder"><span aria-hidden="true">◉</span><p>ภาพจากกล้องจะแสดงที่นี่</p></div>}
      </div>
      {cameraError && <p className="form-error" role="alert">{cameraError}</p>}
      <div className="action-row camera-actions">
        {!cameraOn ? <button type="button" className="button-primary" onClick={startCamera}>เปิดกล้อง</button> : <button type="button" className="button-outline" onClick={stopCamera}>หยุดกล้อง</button>}
      </div>
      <p className="helper-text">หน้านี้แสดงภาพจากกล้องเท่านั้น ยังไม่ได้วิเคราะห์ท่าทางอัตโนมัติ กรุณากรอกค่าที่วัดจากเครื่องมือหรือวิธีประเมินของคุณ</p>
      <form className="data-form" onSubmit={submit}>
        <div className="form-grid">
          <NumberField label="CVA (องศา)" value={cva} onChange={setCva} />
          <NumberField label="HTA (องศา)" value={hta} onChange={setHta} />
        </div>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="button-primary form-submit" type="submit">บันทึกค่าที่วัดได้</button>
      </form>
    </PagePanel>
  );
}

function Assessment({ onSave }) {
  const [answers, setAnswers] = useState(Array(ndiQuestions.length).fill(null));
  const [error, setError] = useState("");
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const totalScore = answers.reduce((sum, answer) => sum + (answer ?? 0), 0);

  function chooseAnswer(questionIndex, score) {
    setAnswers((current) => current.map((answer, index) => index === questionIndex ? score : answer));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    if (answeredCount !== ndiQuestions.length) {
      setError(`กรุณาตอบให้ครบทุกข้อ (ตอบแล้ว ${answeredCount} จาก ${ndiQuestions.length} ข้อ)`);
      return;
    }
    onSave({ ndi: totalScore, ndiAnswers: answers });
  }

  return (
    <PagePanel eyebrow="NDI" title="แบบประเมินความบกพร่องของคอ (NDI)" description="เลือกคำตอบที่ตรงกับอาการของท่านมากที่สุดในขณะนี้ ข้อละ 1 คำตอบ">
      <form className="ndi-form" onSubmit={submit}>
        <div className="ndi-progress" aria-live="polite">
          <div><strong>ตอบแล้ว {answeredCount} / {ndiQuestions.length} ข้อ</strong><span>คะแนนขณะนี้ {totalScore} / 50</span></div>
          <div className="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax={ndiQuestions.length} aria-valuenow={answeredCount}>
            <div className="progress-fill" style={{ width: `${answeredCount / ndiQuestions.length * 100}%` }} />
          </div>
        </div>

        {ndiQuestions.map((question, questionIndex) => (
          <fieldset className="ndi-question" key={question.title}>
            <legend>ข้อที่ {questionIndex + 1} {question.title}</legend>
            {question.note && <p className="ndi-note">หมายเหตุ: {question.note}</p>}
            <div className="ndi-options">
              {question.options.map((option, score) => (
                <label className={`ndi-option${answers[questionIndex] === score ? " selected" : ""}`} key={option}>
                  <input
                    type="radio"
                    name={`ndi-question-${questionIndex}`}
                    value={score}
                    checked={answers[questionIndex] === score}
                    onChange={() => chooseAnswer(questionIndex, score)}
                  />
                  <span className="ndi-score">{score}</span>
                  <span className="ndi-option-text">{option}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <section className="ndi-result" aria-live="polite">
          <div><span>คะแนนรวม</span><strong>{totalScore} / 50</strong></div>
          <p>{answeredCount === ndiQuestions.length ? getNdiInterpretation(totalScore) : "ตอบคำถามให้ครบเพื่อดูผลแปลคะแนน"}</p>
          <small>เกณฑ์แปลผล: 0–4 ไม่มีความบกพร่อง · 5–14 เล็กน้อย · 15–24 ปานกลาง · 25–34 มาก · 35–50 รุนแรง</small>
        </section>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button-primary form-submit" type="submit">บันทึกผลแบบประเมิน</button>
      </form>
    </PagePanel>
  );
}

function Results({ record, onNavigate }) {
  return (
    <PagePanel eyebrow="RESULT" title="ผลการบันทึกล่าสุด" description="ค่าที่บันทึกไว้ล่าสุดในเบราว์เซอร์นี้">
      {!record ? <><p className="empty-text">ยังไม่มีข้อมูลที่บันทึก</p><button className="button-primary form-submit" onClick={() => onNavigate("monitoring")}>เริ่มบันทึกข้อมูล</button></> : <>
        <RecordTable records={[record]} />
        {record.ndi !== null && record.ndi !== undefined && <div className="ndi-result saved-ndi-result"><div><span>คะแนน NDI</span><strong>{record.ndi} / 50</strong></div><p>{getNdiInterpretation(record.ndi)}</p><small>แปลผลตามเกณฑ์คะแนนรวมที่ระบุในแบบประเมิน</small></div>}
      </>}
    </PagePanel>
  );
}

function History({ records }) {
  return <PagePanel eyebrow="HISTORY" title="ประวัติการบันทึก" description="ข้อมูลจัดเก็บไว้ในเบราว์เซอร์และอุปกรณ์นี้เท่านั้น">{records.length ? <RecordTable records={records} /> : <p className="empty-text">ยังไม่มีข้อมูล เริ่มบันทึกจากเมนูตรวจท่าทางหรือบันทึก NDI</p>}</PagePanel>;
}

function Profile({ recordsCount }) {
  return <PagePanel eyebrow="PROFILE" title="บัญชีผู้ใช้" description="การใช้งานปัจจุบันไม่ต้องลงชื่อเข้าใช้"><div className="profile-card"><strong>โหมดใช้งานในเครื่อง</strong><p>ข้อมูลบันทึก {recordsCount} รายการอยู่ใน local storage ของเบราว์เซอร์นี้ ไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์</p></div></PagePanel>;
}

function PagePanel({ eyebrow, title, description, children }) {
  return <section className="page-content panel"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="page-description">{description}</p><div className="page-body">{children}</div></section>;
}

function NumberField({ label, value, onChange, min = "0", max = "180" }) {
  return <label className="field"><span>{label}</span><input type="number" inputMode="decimal" min={min} max={max} step="any" value={value} onChange={(event) => onChange(event.target.value)} placeholder="กรอกตัวเลข" /></label>;
}

function RecordTable({ records }) {
  return <div className="table-wrap"><table className="record-table"><thead><tr><th>วันที่ / เวลา</th><th>CVA</th><th>HTA</th><th>NDI</th></tr></thead><tbody>{records.map((record) => <tr key={record.id}><td>{formatDate(record.createdAt, true)}</td><td>{formatAngle(record.cva)}</td><td>{formatAngle(record.hta)}</td><td>{record.ndi ?? "--"}</td></tr>)}</tbody></table></div>;
}

function formatDate(value, includeTime = false) {
  if (!value) return "--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return new Intl.DateTimeFormat("th-TH", includeTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }).format(date);
}

function formatAngle(value) {
  return value === null || value === undefined || value === "" ? "--" : `${value}°`;
}

export default App;
