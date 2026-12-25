import React from "react";
import sheet from "../assets/illustrations/lalah-posture-care.png";

// Native coordinates on the supplied 1672 × 941 sheet. Keep labels and diagrams outside the viewport.
const scenes = {
  welcome: [762, 162, 510, 209, "หญิงสาวยืดตัวข้างแมวสีขาว"],
  work: [1312, 50, 168, 166, "แมวสีขาวกำลังใช้แล็ปท็อป"],
  rest: [1484, 83, 182, 145, "แมวสีขาวนอนพัก"],
  desk: [1306, 387, 362, 145, "โต๊ะทำงาน เก้าอี้ และต้นไม้"],
  checklist: [1575, 563, 76, 96, "แบบประเมินบนกระดานจดบันทึก"],
  notification: [1311, 566, 72, 85, "กระดิ่งแจ้งเตือน"],
  saved: [1484, 564, 80, 89, "ปฏิทินพร้อมเครื่องหมายยืนยัน"],
  activity: [1536, 295, 122, 79, "ดัมเบลสำหรับออกกำลังกาย"],
};

export default function Illustration({ scene, className = "" }) {
  const [x, y, width, height, label] = scenes[scene];
  return <svg className={"scene " + className} role="img" aria-label={label}
    viewBox={[x, y, width, height].join(" ")} width={width} height={height} overflow="hidden">
    <image href={sheet} width="1672" height="941"/>
  </svg>;
}
