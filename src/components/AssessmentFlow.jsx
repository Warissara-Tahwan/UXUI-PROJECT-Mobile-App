import React, { useEffect, useRef, useState } from "react";
import { formatDate, metrics } from "./HealthViews.jsx";
import { healthError, saveNdi, saveNrs } from "../lib/health.js";

export default function AssessmentFlow({ userId, questions, labels, onHome, onSaved, icon }) {
  const [step, setStep] = useState(-1);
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
        <div className="saved-check" aria-hidden="true">✓</div>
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

  if (step === -1) return <div className="screen-stack">
    <div className="screen-heading"><h1>ระดับความปวด NRS</h1><p>ขั้นตอนที่ 1 จาก 2 ประเมินความปวดคอของคุณในขณะนี้</p></div>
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
    <div className="screen-heading"><h1>แบบประเมิน NDI</h1><p>ขั้นตอนที่ 2 จาก 2 เลือกคำตอบที่ตรงกับอาการของคุณมากที่สุด</p></div>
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
        <button type="button" className="back-action" disabled={step === 0 || busy} onClick={() => moveTo(step - 1)}>ย้อนกลับ</button>
        <button type="button" className="primary-action"
          disabled={busy || answers[step] === null || (last && answeredCount !== questions.length)}
          onClick={() => last ? save("ndi") : moveTo(step + 1)}>
          {busy ? "กำลังบันทึก…" : last ? (error ? "ลองบันทึกอีกครั้ง" : "บันทึกผล NDI") : "ข้อต่อไป"}
        </button>
      </div>
    </section>
  </div>;
}
