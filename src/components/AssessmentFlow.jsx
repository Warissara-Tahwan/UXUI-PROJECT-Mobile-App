import Illustration from "./Illustration.jsx";
import React, { useEffect, useRef, useState } from "react";
import { formatDate, metrics } from "./HealthViews.jsx";
import { healthError, saveNdi, saveNrs } from "../lib/health.js";

export default function AssessmentFlow({ userId, questions, labels, onHome, onSaved, icon }) {
  const [step, setStep] = useState(-2);
  const [score, setScore] = useState(null);
  const [answers, setAnswers] = useState(() => questions.map(() => null));
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const saving = useRef(null);
  const draft = useRef(null);
  useEffect(() => () => saving.current?.abort(), []);

  function restart(type) {
    setStep(type === "ndi" ? 0 : -1);
    setScore(null);
    setAnswers(questions.map(() => null));
    setResult(null);
    setError("");
  }

  function moveTo(nextStep) {
    setStep(nextStep);
    setError("");
    draft.current?.focus();
  }

  async function save(type) {
    if (saving.current) return;
    const controller = new AbortController();
    saving.current = controller;
    const timeout = setTimeout(() => {
      if (saving.current !== controller) return;
      saving.current = null;
      controller.abort();
      setError("ระบบยังไม่ยืนยันผล กรุณาตรวจประวัติก่อนบันทึกซ้ำ");
      setBusy(false);
    }, 15000);
    setError("");
    setBusy(true);
    try {
      const saved = type === "nrs"
        ? await saveNrs(userId, score, controller.signal)
        : await saveNdi(answers, controller.signal);
      if (controller.signal.aborted) return;
      setResult({ ...saved, type });
      onSaved(type, saved);
    } catch (failure) {
      if (!controller.signal.aborted) {
        setError(healthError(failure));
      }
    } finally {
      clearTimeout(timeout);
      if (!controller.signal.aborted) {
        saving.current = null;
        setBusy(false);
      }
    }
  }

  if (result) {
    const { type, createdAt, score: savedScore } = result;
    return <div className="screen-stack">
      <div className="screen-heading"><h1>บันทึกผลประเมินเรียบร้อยแล้ว</h1></div>
      <section className="result-card">
        <Illustration scene="saved" className="result-art"/>
        <div className="result-ring"><strong>{savedScore}</strong><span>/ {metrics[type].max}</span></div>
        <p className="result-label">{metrics[type].label}</p>
        <h2>{result.interpretation || labels[type](savedScore)}</h2>
        <p className="result-explainer">{type === "nrs" ? "คะแนนสะท้อนความปวดที่คุณรู้สึกขณะประเมิน" : "คะแนนสะท้อนผลกระทบของอาการคอต่อกิจกรรมในชีวิตประจำวัน"}</p>
        <time dateTime={createdAt}>{formatDate(createdAt)}</time>
        <div className="result-divider"/>
        <div className="result-actions">
          <button className="primary-action" type="button" onClick={() => { restart("nrs"); onHome(); }}>กลับหน้าหลัก <span>→</span></button>
          {type === "nrs" && <button className="secondary-action" type="button" onClick={() => restart("ndi")}>ทำแบบประเมิน NDI ต่อ</button>}
          <button className="secondary-action" type="button" onClick={() => restart(type)}>ทำแบบประเมินอีกครั้ง</button>
        </div>
      </section>
      <p className="prototype-note">ผลประเมินไม่ใช่การวินิจฉัยทางการแพทย์</p>
    </div>;
  }

  if (step === -2) return <div className="screen-stack">
    <h1>เลือกแบบประเมิน</h1>
    {["nrs", "ndi"].map(type => <section key={type} className="profile-summary">
      <Guide pain={type === "nrs"}/>
      <button className="primary-action" onClick={() => restart(type)}>เริ่มประเมิน {type.toUpperCase()} →</button>
    </section>)}
  </div>;

  if (step === -1) return <div className="screen-stack">
    <button className="text-link" disabled={busy} onClick={() => moveTo(-2)}>‹ เลือกแบบประเมิน</button>
    <Guide pain/>
    <section className="pain-scale-card" aria-busy={busy}>
      <div className="pain-score-display">
        <div><span>คะแนนที่เลือก</span><div className="pain-score-line"><strong>{score ?? "—"}</strong><small>/ 10</small></div></div>
        <div className={`pain-state pain-state--${score === null ? "empty" : score < 4 ? "low" : score < 7 ? "mid" : "high"}`}>
          {icon}<span>{score === null ? "รอเลือกคะแนน" : labels.nrs(score)}</span>
        </div>
      </div>
      <div className="pain-scale" role="group" aria-label="เลือกระดับความปวด 0 ถึง 10">
        {Array.from({ length: 11 }, (_, value) => <button type="button" key={value} disabled={busy}
          aria-pressed={score === value} className={`pain-number${score === value ? " selected" : ""}`}
          onClick={() => { setScore(value); setError(""); }}>{value}</button>)}
      </div>
      <div className="pain-labels"><span><b>0</b> ไม่ปวดเลย</span><span>ปวดมากที่สุด <b>10</b></span></div>
      <div className="pain-spectrum" style={{ "--pain-marker": `${(score ?? 0) * 10}%` }}><span/></div>
      {error && <p className="inline-error" role="alert">{error}</p>}
      <button type="button" className="primary-action" disabled={busy || score === null} onClick={() => save("nrs")}>
        {busy ? "กำลังบันทึก…" : error ? "ลองบันทึกอีกครั้ง" : "บันทึกผล NRS"}
      </button>
    </section>
  </div>;

  const question = questions[step];
  const answeredCount = answers.filter((answer) => answer !== null).length;
  const last = step === questions.length - 1;
  return <div className="screen-stack assessment-screen">
    {step === 0 ? <Guide/> : <h1>แบบประเมิน NDI</h1>}
    <section className="assessment-progress">
      <div className="progress-meta"><span>คำถามที่ {step + 1} จาก {questions.length}</span><strong>ตอบแล้ว {answeredCount}/{questions.length}</strong></div>
      <progress className="ndi-progress" value={answeredCount} max={questions.length} aria-label="จำนวนข้อที่ตอบแล้ว"/>
    </section>
    <section className="question-card" ref={draft} tabIndex={-1} aria-busy={busy}>
      <h2>{question.title}</h2>
      {question.note && <p className="question-note">{question.note}</p>}
      <div className="answer-list" role="group" aria-label={question.title}>
        {question.options.map((option, value) => <button key={option} type="button" disabled={busy}
          className={`answer-option${answers[step] === value ? " selected" : ""}`} aria-pressed={answers[step] === value}
          onClick={() => { setAnswers((previous) => previous.map((answer, index) => index === step ? value : answer)); setError(""); }}>
          <span className="answer-score">{value}</span><span className="answer-copy">{option}</span><span className="answer-check" aria-hidden="true">✓</span>
        </button>)}
      </div>
      {error && <p className="inline-error" role="alert">{error}</p>}
      <div className="question-actions">
        <button type="button" className="back-action" disabled={busy} onClick={() => moveTo(step ? step - 1 : -2)}>ย้อนกลับ</button>
        <button type="button" className="primary-action"
          disabled={busy || answers[step] === null || (last && answeredCount !== questions.length)}
          onClick={() => last ? save("ndi") : moveTo(step + 1)}>
          {busy ? "กำลังบันทึก…" : last ? (error ? "ลองบันทึกอีกครั้ง" : "บันทึกผล NDI") : "ข้อต่อไป"}
        </button>
      </div>
    </section>
  </div>;
}

function Guide({ pain }) {
  return <div className="care-guide">
    <Illustration scene={pain ? "activity" : "checklist"}/>
    <h2>{pain ? "Numerical Rating Scale (NRS)" : "Neck Disability Index (NDI)"}</h2>
    <p>{pain ? "มาตรวัดระดับความรุนแรงของอาการปวด โดยให้ผู้ใช้งานประเมินความรู้สึกปวดของตนเองเป็นคะแนนตั้งแต่ 0–10 เพื่อใช้ติดตามการเปลี่ยนแปลงของอาการปวดในแต่ละช่วงเวลา" : "แบบประเมินความบกพร่องในการดำเนินชีวิตที่เกี่ยวข้องกับอาการปวดคอ ประกอบด้วยคำถาม 10 ข้อ ครอบคลุมผลกระทบของอาการปวดคอต่อการทำกิจกรรมต่าง ๆ ในชีวิตประจำวัน เช่น การดูแลตนเอง การอ่านหนังสือ การทำงาน และการนอนหลับ"}</p>
    <details><summary>ⓘ วิธีอ่านคะแนน</summary>
      {pain ? <p>0 หมายถึง ไม่มีอาการปวด<br/>10 หมายถึง ปวดรุนแรงที่สุดเท่าที่จินตนาการได้</p> :
        <p>10 ข้อ ข้อละ 0–5 คะแนน รวมเต็ม 50 คะแนนเมื่อประเมินครบทุกข้อ คะแนนที่สูงขึ้นสะท้อนถึงความบกพร่องที่เกี่ยวข้องกับอาการปวดคอมากขึ้น</p>}
    </details>
    <strong>{pain ? "เลือกระดับคะแนนที่ตรงกับความรุนแรงของอาการปวดที่คุณรู้สึกในขณะนี้มากที่สุด" : "เลือกคำตอบที่ตรงกับอาการและความสามารถในการทำกิจกรรมของคุณมากที่สุดในแต่ละข้อ"}</strong>
    <small>ใช้ประเมินและติดตามอาการเบื้องต้น ไม่ใช่การวินิจฉัยโรค</small>
  </div>;
}
