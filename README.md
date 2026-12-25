# Lalah

## 1. Project Overview

**ชื่อโครงการ** การพัฒนาระบบปัญญาประดิษฐ์เพื่อการตรวจจับภาวะปวดคอจากการใช้อุปกรณ์อิเล็กทรอนิกส์ โดยใช้การวิเคราะห์มุมท่าทางคอและแบบประเมินความบกพร่องของคอ

Lalah เป็นโครงงานพัฒนาแอปพลิเคชันสำหรับ **Android เท่านั้น** ผู้ใช้สามารถทดลอง UX/UI ผ่านเบราว์เซอร์บนเครื่องพัฒนาได้ โครงการมีเป้าหมายให้ผู้ใช้ติดตามท่าทางคอควบคู่กับผลประเมินตนเอง ปัจจุบันยังไม่มีการรับภาพจากกล้องหรือวิเคราะห์ท่าทางอัตโนมัติในแอป

## 2. Project Objectives

- พัฒนาการวิเคราะห์มุมคอ (CVA) และมุมศีรษะ (HTA) จากภาพกล้อง CCTV Tapo C210 ด้วย Pose Estimation
- ติดตามความปวดด้วย Numerical Rating Scale (NRS) และความบกพร่องในการทำกิจกรรมด้วย Neck Disability Index (NDI) โดยแยกคะแนนและประวัติของแต่ละแบบประเมิน
- ให้ผู้ใช้ควบคุมการเข้าถึงข้อมูลสุขภาพของผู้เชี่ยวชาญและถอนความยินยอมได้

## 3. Main Features

| หน้าจอ | สิ่งที่พบในโค้ด |
| --- | --- |
| สมัครสมาชิกและเข้าสู่ระบบ | ฟอร์มสมัคร เข้าสู่ระบบ ออกจากระบบ และโค้ดจัดการ session |
| Dashboard | กราฟแนวโน้มคะแนนและมุมท่าทางตามช่วงเวลา |
| Monitoring | สถานะกล้องที่ยังไม่ได้เชื่อมต่อ และส่วนแสดงประวัติ CVA/HTA |
| Assessment | ประเมิน NRS และตอบคำถาม NDI พร้อมเส้นทางบันทึกแยกกัน |
| Profile | แก้ไขชื่อ น้ำหนัก ส่วนสูง ดูประวัติผลประเมิน และเปิดหน้าจัดการความยินยอม |

## 4. User Roles and Permissions

| บทบาท | ขอบเขตสิทธิ์ตามการออกแบบ | สถานะหน้าจอ |
| --- | --- | --- |
| User | จัดการข้อมูลตนเอง เลือกให้และถอนความยินยอมแก่ Expert | มีหน้ารายชื่อผู้เชี่ยวชาญ การให้และถอนสิทธิ์ยังอยู่ระหว่างเตรียมการ |
| Expert | ดูเฉพาะข้อมูลในขอบเขตที่ผู้ใช้ยินยอม และต้องหมดสิทธิ์เมื่อผู้ใช้ถอนความยินยอม | มีหน้าหลัก ส่วนรายชื่อผู้ใช้ที่ยินยอมยังอยู่ระหว่างเตรียมการ |
| Admin | ดูแลระบบตามสิทธิ์ที่กำหนด ขอบเขตการอ่านข้อมูลสุขภาพยังต้องตรวจสอบ | มีหน้าหลัก เครื่องมือจัดการยังอยู่ระหว่างเตรียมการ |

การเลือกหน้าตามบทบาทใน `App.jsx` ควบคุมการแสดงผล ส่วนสิทธิ์อ่านและเขียนข้อมูลต้องตรวจที่ฐานข้อมูลด้วย

## 5. Technology Stack

| ส่วน | เทคโนโลยี |
| --- | --- |
| Frontend | React 18, React DOM 18, JavaScript (ES modules), CSS |
| Development / Build | Vite 6, npm |
| Android | Capacitor 8 (Core, CLI, Android), Gradle |
| Backend และ Cloud Database | Supabase Auth, PostgreSQL, Row Level Security (RLS), `@supabase/supabase-js` 2 |
| กล้องและ AI ตามแผน | CCTV Tapo C210, Pose Estimation สำหรับ CVA และ HTA |

## 6. System Architecture

```text
React UI → AuthContext / src/lib/auth.js → Supabase Auth และ profiles
         → src/lib/health.js → Supabase Data API / RPC → PostgreSQL

Vite build → dist/ → Capacitor sync → Android WebView

เส้นทางที่วางแผนไว้
Tapo C210 → Pose Estimation → CVA / HTA → posture_measurements → Monitoring
```

แอปใช้ Supabase Client เรียกบริการโดยตรง ตำแหน่งประมวลผล AI และวิธีส่งภาพจากกล้องยังต้องกำหนด

## 7. Project Structure

```text
.
├── index.html
├── package.json
├── package-lock.json
├── capacitor.config.json
├── .gitignore
├── public/images/               # รูปภาพ
├── src/
│   ├── main.jsx                 # จุดเริ่มต้น React
│   ├── App.jsx                  # เลือกหน้าตาม session และบทบาท
│   ├── App.css
│   ├── index.css
│   ├── components/              # AuthScreens, UserWorkspace, AssessmentFlow และ HealthViews
│   ├── contexts/AuthContext.jsx # สถานะบัญชีและ session
│   ├── layouts/                 # UserLayout และ AdminLayout
│   └── lib/
│       ├── supabase.js          # สร้าง Supabase Client
│       ├── auth.js              # บัญชีและโปรไฟล์
│       └── health.js            # ข้อมูลสุขภาพและผลประเมิน
├── supabase/review/             # คำแนะนำและ SQL สำหรับตรวจสอบ
├── android/                     # โปรเจกต์ Android และ Gradle Wrapper
└── dist/                        # ผลลัพธ์จาก npm run build
```

ในเครื่องพัฒนามีพื้นที่ `src/pages/user/` และ `src/pages/admin/` ที่ยังว่าง โค้ดหน้าจอหลักอยู่ใน `App.jsx` และ `components/`

## 8. Database and Security

**สถานะบน Supabase อยู่ระหว่างตรวจสอบ** ทีมรายงานว่าสร้างตารางและแก้ Policy ซ้ำใน `profiles` แล้ว ไฟล์ในโปรเจกต์ระบุสิ่งที่แอปคาดว่าจะเรียกใช้ แต่ยังยืนยัน schema, RPC และ Policies ที่ใช้งานจริงไม่ได้

| ข้อมูล | ตารางหรือฟังก์ชันที่โค้ดอ้างถึง |
| --- | --- |
| โปรไฟล์ | `profiles` สำหรับชื่อ บทบาท น้ำหนัก ส่วนสูง และ BMI |
| NRS | บันทึก `user_id` และ `score` ลง `nrs_assessments` |
| NDI | ส่งคำตอบผ่าน RPC `save_ndi_assessment` โดยร่าง SQL แยกผลรวมใน `ndi_assessments` และคำตอบรายข้อใน `ndi_answers` |
| ท่าทาง | อ่าน `measured_at`, `cva` และ `hta` จาก `posture_measurements` |
| ผู้เชี่ยวชาญ | เรียก RPC `get_expert_directory` เพื่อแสดงรหัสและชื่อ |

### การตรวจสิทธิ์

- ตรวจ RLS และสิทธิ์ของ RPC ให้ผู้ใช้เข้าถึงข้อมูลตนเอง แก้ไขได้เฉพาะฟิลด์ที่อนุญาต และเปลี่ยนบทบาทตนเองไม่ได้
- ทดสอบการอ่านข้ามบัญชีผ่าน API ทั้งก่อนให้ความยินยอม ระหว่างมีสิทธิ์ และหลังถอนสิทธิ์ รวมถึงน้ำหนัก ส่วนสูง และ BMI
- อ่าน [คู่มือตรวจฐานข้อมูล](supabase/review/README.md) ก่อนใช้ `inspect-health-schema.sql` ตรวจ metadata ส่วน `add-personal-health.sql` และ `save-ndi-assessment.sql` เป็นร่างสำหรับกรณีที่ตรวจพบว่ายังขาดเท่านั้น

## 9. Prerequisites

- Node.js 22 ขึ้นไปตามข้อกำหนดของ Capacitor CLI ที่ติดตั้ง และ npm
- โปรเจกต์ Supabase พร้อม URL และคีย์สำหรับ Client
- สำหรับ Android ใช้ Android Studio, JDK 21 และ Android SDK Platform 36 พร้อมอุปกรณ์หรือ Emulator ระดับ API 24 ขึ้นไป

## 10. Installation and Setup

เปิด PowerShell ที่โฟลเดอร์โปรเจกต์แล้วติดตั้ง dependencies

```powershell
cd D:\UXUI-PROJECT-Mobile-App
npm install
```

ตั้งค่าไฟล์ `.env.local` ตามหัวข้อถัดไปก่อนเปิดแอป การติดตั้งด้วย npm ไม่ได้สร้างตารางหรือกำหนด RLS บน Supabase

## 11. Environment Variables

สร้างหรือตรวจสอบ `.env.local` ที่ระดับเดียวกับ `package.json` โดยแทนที่ Placeholder ทั้งสองค่าด้วยค่าของโปรเจกต์ที่ใช้พัฒนา

```dotenv
VITE_SUPABASE_URL=<SUPABASE_PROJECT_URL>
VITE_SUPABASE_ANON_KEY=<SUPABASE_ANON_KEY>
```

หากขาดค่าใดค่าหนึ่ง `src/lib/supabase.js` จะหยุดทำงาน ให้เริ่ม Vite ใหม่หลังแก้ค่า

> ค่า `VITE_*` จะรวมอยู่ในไฟล์ฝั่ง Client ห้ามใส่ service role key, secret key หรือรหัสผ่านฐานข้อมูลในค่าเหล่านี้ ไฟล์ `.gitignore` ยกเว้น `.env` และ `.env.*` จาก Git โดยอนุญาตให้ติดตาม `.env.example` ได้

## 12. Running the Development Server

```powershell
npm run dev
```

เปิด URL ที่ Vite แสดงในบรรทัด `Local` ของ Terminal หากต้องการตรวจผลหลัง build ให้รันตามลำดับ

```powershell
npm run build
npm run preview
```

คำสั่ง preview ใช้ดูเว็บจาก `dist/` ในเครื่อง

## 13. Android Development and Build

มี Android Platform ในโปรเจกต์แล้ว โดย `capacitor.config.json` กำหนด `appName` เป็น `Lalah`, `appId` เป็น `com.lalah.app` และ `webDir` เป็น `dist` ส่วน Android กำหนด min SDK 24 และ compile/target SDK 36

จากโฟลเดอร์หลัก ให้สร้างเว็บและซิงก์ไฟล์ก่อนเปิด Android Studio

```powershell
npm run build
npx cap sync android
npx cap open android
```

เลือกอุปกรณ์หรือ Emulator แล้วกด Run ใน Android Studio เมื่อแก้ Frontend ให้ build และ sync ใหม่ หากต้องการทดลองสร้าง Debug APK หลัง sync ให้รันจากโฟลเดอร์หลัก

```powershell
cd android
.\gradlew.bat assembleDebug
cd ..
```

หากสำเร็จ ให้ตรวจไฟล์ใน `android/app/build/outputs/apk/debug/` ขั้นตอนสร้างและติดตั้ง APK ยังรอการทดสอบ

## 14. Current Development Status

ทีมรายงานว่าเปิดระบบผ่าน localhost ได้แล้ว การตรวจครั้งนี้อ้างอิงไฟล์ในโปรเจกต์ ยังไม่ได้รันระบบซ้ำ

### ทำแล้วและตรวจพบหลักฐานในไฟล์

- [x] วางโครง React + Vite พร้อมสคริปต์สำหรับ localhost, build และ preview
- [x] สร้าง UI สมัครสมาชิก Dashboard, Monitoring, Assessment และ Profile
- [x] แยก UI และโค้ดส่งผล NRS กับ NDI
- [x] ติดตั้ง Supabase Client และกำหนดตัวแปรเชื่อมต่อในเครื่อง
- [x] เพิ่ม Android Platform และกำหนดค่า Capacitor

### กำลังพัฒนาหรือรอตรวจสอบ

- [ ] ทดสอบสมัคร เข้าสู่ระบบ คืนค่า session และออกจากระบบกับ Supabase จริง
- [ ] ตรวจการบันทึกและโหลดผล NRS, NDI คำตอบรายข้อ และข้อมูลโปรไฟล์หลังเปิดแอปใหม่
- [ ] ยืนยันตาราง RPC และ RLS รวมถึงผลแก้ Policy ซ้ำใน `profiles`
- [ ] พัฒนา Expert Consent และ Access Control ให้ครอบคลุมการให้และถอนสิทธิ์
- [ ] ตรวจการสร้าง APK และการทำงานบน Android

### ยังไม่พบการเริ่มพัฒนาส่วนทำงานจริงในโค้ดชุดนี้

- [ ] รับภาพจาก CCTV Tapo C210
- [ ] ประมวลผล Pose Estimation คำนวณ CVA/HTA และบันทึกผลอัตโนมัติ

## 15. Development Roadmap

ลำดับงานที่เสนอสำหรับการทดสอบระบบ

1. ตรวจ schema และสิทธิ์ด้วยบัญชีทดสอบต่างบทบาท จากนั้นทดสอบ Auth และการบันทึกข้อมูลแยกรายผู้ใช้
2. เชื่อมหน้าจอจัดการความยินยอมกับฐานข้อมูล ทดสอบการถอนสิทธิ์ และพัฒนาหน้า Expert กับ Admin
3. เชื่อมกล้องและระบบ AI ตรวจความถูกต้องของมุมที่คำนวณก่อนนำไปแสดงในประวัติ
4. ทดสอบขั้นตอนทั้งหมดบน Android และตรวจการติดตั้ง APK บนอุปกรณ์จริง

## 16. Known Issues and Limitations

- หน้า Monitoring แสดงประวัติได้ตามข้อมูลที่เรียกจากฐานข้อมูล ส่วนภาพสดและผลวิเคราะห์จากกล้องยังไม่พร้อมใช้งาน
- หากการเชื่อมต่อขาดระหว่างบันทึก NRS หรือ NDI ให้ตรวจประวัติก่อนส่งซ้ำ เพราะคำขอปัจจุบันไม่มีรหัสป้องกันการบันทึกซ้ำ
- ไฟล์ใน `supabase/review/` ไม่ครอบคลุมการสร้างฐานข้อมูลทั้งระบบ การติดตั้งใหม่ต้องตรวจความพร้อมของ Supabase แยกต่างหาก
- `package.json` ยังไม่มีสคริปต์ `test` จึงต้องตรวจขั้นตอนใช้งานและสิทธิ์เข้าถึงเพิ่มเติม

## 17. Assessment UI และ Data Visualization

เลือกทำแบบประเมินแยกกันได้ ภาพ SVG อยู่ใน src/assets และแสดงคำแนะนำผ่าน React ใช้ประเมินเบื้องต้นเท่านั้น

- Numerical Rating Scale (NRS) วัดความปวดขณะประเมิน 0–10 คะแนน
- Neck Disability Index (NDI) วัดผลกระทบต่อกิจวัตร 10 ข้อ ข้อละ 0–5 รวม 0–50 คะแนนดิบ ใช้คำถามและการบันทึกเดิม
- Dashboard แยกกราฟแท่งตามครั้งของแต่ละแบบ เลือกช่วง 7 วัน 30 วัน หรือทั้งหมดที่โหลดมา แตะกราฟหรือเลือกรายการเพื่อดูวันเวลาไทยและค่า รวมถึงกรณีแท่งซ้อนชิดกัน
- Dashboard และ Monitoring แสดงกราฟเส้นตามเวลาของ Craniovertebral Angle (CVA) และ Head Tilt Angle (HTA) หน่วยองศา จาก posture_measurements เท่านั้น
- CVA อธิบายแนว C7–Tragus เทียบแนวนอน ส่วน HTA อธิบายการเอียงหรือก้มเงยโดยทั่วไป ต้องให้ทีมวัดยืนยันจุดอ้างอิง ทิศทาง และสูตรจริงก่อนใช้ตีความ ยังไม่มีข้อมูลจำแนกระยะเวลาท่าถูกหรือผิดสำหรับกราฟสัดส่วน

## 18. Email Verification และ Password Security

ทดสอบด้วย `node --test tests/auth-flow.test.mjs` โดยใช้ SDK จริงและจำลอง HTTP ไม่มีการส่งอีเมลหรือเขียนฐานข้อมูล

ใช้ supabase-js 2.120.0 สมัครด้วย signUp ส่งเฉพาะ full_name ใน metadata จากนั้น verifyOtp แบบ email สำหรับ PIN สมัคร 6 หลัก หรือ resend แบบ signup หลัง 60 วินาที ผู้ใช้ที่ปิดหน้าจอไปแล้วให้เข้าสู่ระบบเพื่อกลับไปยืนยัน หาก Supabase แจ้ง email_not_confirmed แอปจะแสดงหน้ากรอกรหัสอีกครั้ง

แอปรับ session ที่มี email_confirmed_at เท่านั้น ตรวจ getUser กับเซิร์ฟเวอร์ก่อนอ่านโปรไฟล์และตรวจบทบาท หาก signUp คืนบัญชียืนยันแล้ว แอปจะให้เข้าสู่ระบบใหม่ การสมัครและการกู้บัญชีใช้ client ชั่วคราวในหน่วยความจำ การรีเซ็ตใช้ resetPasswordForEmail แล้ว verifyOtp แบบ recovery และ updateUser จากนั้นเข้าสู่ระบบใหม่ เปลี่ยนรหัสผ่านในโปรไฟล์หรือหน้าหลักเจ้าหน้าที่ได้ หากต้องยืนยันตัวตนซ้ำให้ออกจากระบบแล้วเข้าใหม่

### ตั้งค่า Supabase Dashboard ในโปรเจกต์เดิมก่อนเปิดรับสมัคร

1. Authentication → Sign In / Providers → เปิด Allow new users to sign up และ **Confirm email** เปิด Email provider แล้ว Save หากปิด Confirm email ระบบอาจยืนยันบัญชีอัตโนมัติ แม้แอปปฏิเสธ session ตอนสมัครก็ป้องกันการ login ภายหลังไม่ได้
2. ใน Email provider ตั้ง Minimum password length เป็น 10 และ Password requirements เป็นตัวพิมพ์เล็ก พิมพ์ใหญ่ ตัวเลข และสัญลักษณ์ครบทั้งสี่กลุ่ม ตั้ง Email OTP Length เป็น 6 และ Email OTP Expiration 600 วินาที แล้ว Save ตรวจผลด้วยการทดสอบกับ Auth จริง ช่องยืนยันตรงกันตรวจในแอปเท่านั้น ยังไม่ทราบแผนของโครงการ ฟีเจอร์ตรวจรหัสผ่านรั่วต้องใช้ [Pro ขึ้นไป](https://supabase.com/docs/guides/auth/password-security)
3. Authentication → Emails → Templates → Confirm signup ตั้งหัวข้อ “ยืนยันอีเมล Lalah” และ Reset password ตั้งหัวข้อ “รีเซ็ตรหัสผ่าน Lalah” ลบลิงก์ยืนยันเดิมออก ใช้ [เทมเพลตสมัครสมาชิก](supabase/templates/confirm-signup.html) ใน Confirm signup และ HTML ด้านล่างใน Reset passwordแล้ว Save ทีละรายการ ดู [Email templates](https://supabase.com/docs/guides/auth/auth-email-templates)

```html
<p>รหัสยืนยันของคุณสำหรับ Lalah</p>
<h2>{{ .Token }}</h2>
<p>อย่าเปิดเผยรหัสนี้ หากคุณไม่ได้ส่งคำขอ โปรดละเว้นอีเมลนี้</p>
```

4. Authentication → Emails → SMTP Settings → Enable Custom SMTP ใส่ Sender email จากโดเมนที่ยืนยันแล้ว Sender name เป็น Lalah ใส่ Host, Port, Username และ Password ตามผู้ให้บริการ กำหนด Minimum interval 60 วินาที บันทึกและตรวจ SPF/DKIM ตามผู้ให้บริการ เก็บข้อมูลลับใน Dashboard เท่านั้น [SMTP เริ่มต้น](https://supabase.com/docs/guides/auth/auth-smtp) จำกัดผู้รับในทีมและขณะจัดทำเอกสารจำกัด 2 ฉบับต่อชั่วโมง
5. Authentication → Rate Limits ตรวจโควตาส่งอีเมลและตรวจ OTP ให้เหมาะกับจำนวนผู้ใช้ ตรวจ [ช่วงรอส่งซ้ำ](https://supabase.com/docs/guides/auth/rate-limits) ให้ตรงกับ UI แล้วทดสอบกล่องรับจริงและ Authentication → Logs
6. ตรวจ trigger สร้าง profiles ใน Database ให้ใช้ id จาก auth.users เป็นคีย์ไม่ซ้ำ กำหนด role เป็น user เสมอโดยไม่เชื่อ role จาก metadata ตรวจสิทธิ์ระดับคอลัมน์และ RLS ว่าผู้ใช้แก้ role เองไม่ได้ และ Expert อ่านข้อมูลได้เฉพาะเมื่อมี consent ตรวจว่าหลังยืนยันมีเพียงหนึ่งโปรไฟล์ แอปไม่ insert โปรไฟล์และไม่มี migration ใหม่

## 19. Team Development Setup และสถานะล่าสุด

ทำตามข้อ 9–13 ใช้ npm ci กับ lockfile เดิม ตั้งค่า .env.local ตามข้อ 11 แล้ว npm run dev และ npm run build ก่อนส่งงาน ตรวจตัวแปรเดียวกันใน Vercel และทดสอบ npx cap sync android กับ Android Studio บนเครื่องพัฒนา

ตรวจ build, เงื่อนไขรหัสผ่าน และ HTML ของกราฟกับรายการประเมินแล้ว ยังไม่ได้ตรวจหน้าเว็บแบบโต้ตอบหรืออุปกรณ์จริง ก่อนเผยแพร่ให้ทดสอบ OTP ถูก ผิด หมดอายุ ส่งซ้ำ การกู้บัญชี เปลี่ยนรหัสผ่าน บัญชีเดิม ทั้งสามบทบาท RLS และการถอน consent กับระบบจริง รวมทั้งตรวจผลบันทึก NRS และ NDI แยกกัน ตรวจ public Auth settings ผ่าน development และ production ในเครื่องแล้ว เปิด Email และการสมัคร ปิด autoconfirm ยังไม่ได้ยืนยันเทมเพลตใน Dashboard หรือการส่งอีเมลจริง

## 20. Last Updated

25 ธันวาคม 2569 (2026-12-25)
