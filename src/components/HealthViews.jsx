import Illustration from "./Illustration.jsx";
import React, { useState } from "react";

export const metrics = {
  nrs: { label: "ระดับความปวด NRS", max: 10 },
  ndi: { label: "แบบประเมิน NDI", max: 50 },
};

const bangkok = "Asia/Bangkok";
const dateTime = new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "short", timeZone: bangkok });
const shortDate = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", timeZone: bangkok });

export const formatDate = (value) => dateTime.format(new Date(value));

function inPeriod(readings, days) {
  if (!days) return readings;
  const day = 86400000;
  const offset = 7 * 3600000;
  const midnight = Math.floor((Date.now() + offset) / day) * day - offset;
  return readings.filter((reading) => Date.parse(reading.createdAt) >= midnight - (days - 1) * day);
}

export function DataState({ status, onRetry, empty }) {
  if (status.loading) return <p className="health-loading" role="status">กำลังโหลดข้อมูล…</p>;
  if (status.error) return <div className="health-empty">
    <p role="alert">{status.error}</p>
    <button type="button" className="secondary-action" onClick={onRetry}>ลองใหม่</button>
  </div>;
  return <div className="health-empty"><Illustration scene="rest" className="no-data"/>{empty}</div>;
}

export function TrendChart({ label, status, days, onRetry, field = "score", limit, unit, level }) {
  const [selected, setSelected] = useState(null);
  const records = inPeriod(status.records, days).filter((row) => row[field] != null).reverse();
  const latest = records.at(-1);
  const scale = records.reduce(({ low, high }, record) => ({
    low: Math.min(low, record[field]), high: Math.max(high, record[field]),
  }), { low: 0, high: limit ?? 90 });
  const firstTime = Date.parse(records[0]?.createdAt);
  const lastTime = Date.parse(latest?.createdAt);
  const points = records.map((row, index) => {
    const fraction = limit ? (index + 0.5) / records.length : lastTime === firstTime
      ? (records.length === 1 ? 0.5 : index / (records.length - 1))
      : (Date.parse(row.createdAt) - firstTime) / (lastTime - firstTime);
    return { row, x: limit ? fraction * 300 : 12 + fraction * 276, y: 104 - (row[field] - scale.low) * 94 / (scale.high - scale.low) };
  });
  const active = points.find(({ row }) => row.id === selected)?.row ?? latest;

  return <section className="profile-summary trend-card">
    <div className="section-title-row"><h3>{label}</h3>{latest && <strong>{latest[field]} {unit}</strong>}</div>
    {!limit && <AngleInfo field={field}/>}
    {latest ? <>
      <small>{unit} · {limit ? "เรียงตามครั้งที่ประเมิน" : "ตามเวลาที่วัด"}</small>
      {level && <p className="trend-level">{latest.interpretation || level(latest[field])}</p>}
      <div className="trend-plot">
        <div className="trend-y" aria-hidden="true"><span>{scale.high}</span><span>{Number(((scale.high+scale.low)/2).toFixed(1))}</span><span>{scale.low}</span></div>
        <div className="trend-plane">
          <svg viewBox="0 0 300 114" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 10H300 M0 57H300 M0 104H300" className="trend-grid"/>
            {!limit && <polyline points={points.map(({ x, y }) => `${x},${y}`).join(" ")} className="trend-line"/>}
          </svg>
          {points.map(({ row, x, y }) => <button type="button" key={row.id}
            className={limit ? "score-bar" : "trend-point"} style={{
              ...(limit && { width: Math.min(32, 210 / records.length) / 3 + "%", height: (104-y)/1.14 + "%" }), left: `${x / 3}%`, top: `${y / 1.14}%` }}
            aria-label={`${formatDate(row.createdAt)} · ${row[field]} ${unit}`}
            aria-pressed={row.id === active.id}
            onFocus={() => setSelected(row.id)} onMouseEnter={() => setSelected(row.id)} onClick={() => setSelected(row.id)} />)}
        </div>
      </div>
      <div className="trend-x" aria-hidden="true">
        <span>{shortDate.format(firstTime)}</span>
        {firstTime !== lastTime && <span>{shortDate.format(lastTime)}</span>}
      </div>
      {records.length > 1 && <label className="trend-picker">
        เลือกผลที่จะแสดง
        <select value={records.findIndex((row) => row.id === active.id)}
          onChange={(event) => setSelected(records[Number(event.target.value)].id)}>
          {records.map((row, index) => <option key={row.id} value={index}>{formatDate(row.createdAt)} · {row[field]} {unit}</option>)}
        </select>
      </label>}
      <p className="trend-tooltip" role="status">{formatDate(active.createdAt)} · {active[field]} {unit}</p>
      {(status.loading || status.error) && <DataState status={status} onRetry={onRetry}/>}
    </> : <DataState status={status} onRetry={onRetry} empty="ยังไม่มีข้อมูลในช่วงเวลานี้" />}
  </section>;
}

export function Trends({ health, onRetry, labels }) {
  const [days, setDays] = useState(30);
  return <section className="screen-stack">
    <div className="section-title-row"><h2>แนวโน้มสุขภาพ</h2></div>
    <div className="period-options" role="group" aria-label="ช่วงเวลาของกราฟ">
      {[[7, "7 วัน"], [30, "30 วัน"], [0, "ทั้งหมด"]].map(([value, label]) =>
        <button key={value} type="button" aria-pressed={days === value} onClick={() => setDays(value)}>{label}</button>)}
    </div>
    {Object.entries(metrics).map(([type, metric]) => <TrendChart key={type} label={metric.label}
      status={health[type]} days={days} limit={metric.max} unit="คะแนน" level={labels[type]} onRetry={onRetry}/>)}
    <TrendChart label="มุมคอ CVA" status={health.posture} days={days} field="cva" unit="°" onRetry={onRetry}/>
    <TrendChart label="มุมศีรษะ HTA" status={health.posture} days={days} field="hta" unit="°" onRetry={onRetry}/>
  </section>;
}

export function History({ health, labels, onRetry, limit, onOpen }) {
  const history = Object.keys(metrics).flatMap((type) => health[type].records.map((record) => ({ ...record, type })))
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt));
  const statuses = [health.nrs, health.ndi];
  const status = { loading: statuses.some((item) => item.loading), error: statuses.find((item) => item.error)?.error };
  return <section className="profile-summary health-history">
    <div className="section-title-row"><h2>{limit ? "การประเมินล่าสุด" : "ประวัติแบบประเมิน"}</h2></div>
    {history.slice(0, limit ?? history.length).map(({ type, id, score, createdAt, interpretation }) => <article key={`${type}-${id}`}>
      <div><strong>{metrics[type].label}</strong><time dateTime={createdAt}>{formatDate(createdAt)}</time></div>
      <div><strong>{score} / {metrics[type].max}</strong><span>{interpretation || labels[type](score)}</span></div>
    </article>)}
    {(!history.length || status.loading || status.error) && <DataState status={status} onRetry={onRetry} empty="ผลประเมินที่บันทึกแล้วจะปรากฏที่นี่" />}
    {onOpen && <button type="button" className="secondary-action" onClick={onOpen}>ดูประวัติทั้งหมด ›</button>}
  </section>;
}

function AngleInfo({ field }) {
  const cva = field === "cva";
  return <details className="care-guide angle-info">
    <summary><span aria-hidden="true">ⓘ </span>
      {cva ? "มุมกะโหลกศีรษะและกระดูกสันหลังส่วนคอ" : "มุมเอียงของศีรษะ"}
      <span>{cva ? "Craniovertebral Angle (CVA)" : "Head Tilt Angle (HTA)"} · องศา (°)</span>
    </summary>
    <p>{cva
      ? "วัดระหว่างเส้นแนวนอนผ่านกระดูกสันหลังส่วนคอข้อที่ 7 (C7) กับเส้นจาก C7 ไปยังปุ่มกระดูกอ่อนหน้ารูหู (Tragus) โดยทั่วไปค่า CVA ที่ลดลงสัมพันธ์กับศีรษะที่ยื่นไปข้างหน้ามากขึ้น"
      : "แสดงการเอียงของศีรษะเทียบกับแนวอ้างอิงตามวิธีวัด ใช้ประกอบการวิเคราะห์ท่าทางศีรษะและคอขณะใช้อุปกรณ์อิเล็กทรอนิกส์ จุดวัดและแนวอ้างอิงของโครงการยังรอการยืนยัน"}</p>
    <small>ค่ามุมเพียงอย่างเดียวใช้วินิจฉัยโรคไม่ได้</small>
  </details>;
}
