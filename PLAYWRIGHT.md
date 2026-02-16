# 🎭 คู่มือ Playwright สำหรับทดสอบ API — เรียงขั้นตอน

เอกสารนี้อธิบายการใช้งาน **Playwright** สำหรับทดสอบ API ตั้งแต่เริ่มต้นจนถึงการรันทดสอบ

---

## ขั้นตอนที่ 1: Playwright คืออะไร?

**Playwright** เป็นเครื่องมือจาก Microsoft สำหรับทดสอบระบบแบบอัตโนมัติ (Automated Testing)
ปกติใช้ทดสอบหน้าเว็บ แต่ในโปรเจกต์นี้เราใช้มัน **ทดสอบ API** โดยตรง (ไม่ต้องเปิด browser)

**ข้อดี:**
- รันเร็วมาก (20 tests ใช้เวลาไม่ถึง 2 วินาที)
- เขียนง่าย อ่านง่าย
- รองรับ CI/CD (GitHub Actions, Jenkins ฯลฯ)

---

## ขั้นตอนที่ 2: การติดตั้ง

### 2.1 ติดตั้ง Package

Playwright ถูกเพิ่มใน `devDependencies` แล้ว เพียงรัน:

```bash
npm install
```

### 2.2 ติดตั้ง Browser (จำเป็นสำหรับ Playwright)

```bash
npx playwright install
```

> ⚠️ ถึงแม้เราจะทดสอบ API (ไม่ต้องเปิดหน้าเว็บ) แต่ Playwright ยังต้องการ browser binaries เพื่อทำงาน

---

## ขั้นตอนที่ 3: โครงสร้างไฟล์ที่เกี่ยวข้อง

```
expressproject/
├── playwright.config.js     ← ไฟล์ตั้งค่า Playwright
├── tests/
│   └── api.spec.js          ← ไฟล์ทดสอบ API (อยู่ที่นี่)
└── test-results/            ← ผลลัพธ์การทดสอบ (สร้างอัตโนมัติ)
```

---

## ขั้นตอนที่ 4: ทำความเข้าใจไฟล์ตั้งค่า `playwright.config.js`

ไฟล์นี้บอก Playwright ว่า:
- **testDir**: โฟลเดอร์ที่เก็บไฟล์ test → `'./tests'`
- **fullyParallel**: รันหลาย test พร้อมกัน → `true`
- **reporter**: รูปแบบรายงาน → `'html'`
- **projects**: เบราว์เซอร์ที่ใช้ → `chromium`

---

## ขั้นตอนที่ 5: ทำความเข้าใจไฟล์ทดสอบ `tests/api.spec.js`

### 5.1 โครงสร้างพื้นฐานของ Test

```javascript
// นำเข้าเครื่องมือจาก Playwright
const { test, expect } = require('@playwright/test');
```

| ตัวแปร | หน้าที่ |
|--------|--------|
| `test`   | ใช้สำหรับกำหนด test case |
| `expect` | ใช้สำหรับเขียนเงื่อนไขตรวจสอบ (assertion) |

### 5.2 การจัดกลุ่ม Test ด้วย `test.describe`

```javascript
test.describe('ชื่อกลุ่ม', () => {
    test('ชื่อ test', async ({ request }) => {
        // เขียน test ที่นี่
    });
});
```

- `test.describe()` = จัดกลุ่ม test ที่เกี่ยวข้องกัน
- `test()` = test case แต่ละอัน
- `{ request }` = ตัวส่ง HTTP request (Playwright สร้างมาให้อัตโนมัติ)

### 5.3 การส่ง HTTP Request

#### GET — ดึงข้อมูล
```javascript
const res = await request.get('http://localhost:3000/api/todos');
```

#### POST — สร้างข้อมูลใหม่
```javascript
const res = await request.post('http://localhost:3000/api/todos', {
    data: { task: 'งานใหม่' }
});
```

#### PUT — แก้ไขข้อมูล
```javascript
const res = await request.put('http://localhost:3000/api/todos/1', {
    data: { task: 'งานที่แก้ไข' }
});
```

#### DELETE — ลบข้อมูล
```javascript
const res = await request.delete('http://localhost:3000/api/todos/1');
```

### 5.4 การตรวจสอบผลลัพธ์ (Assertions)

```javascript
// ตรวจสอบ HTTP status
expect(res.status()).toBe(200);          // ต้องเป็น 200
expect(res.status()).toBe(201);          // ต้องเป็น 201 (สร้างสำเร็จ)
expect(res.status()).toBe(400);          // ต้องเป็น 400 (ข้อมูลไม่ถูกต้อง)
expect(res.status()).toBe(404);          // ต้องเป็น 404 (ไม่พบข้อมูล)

// ตรวจสอบข้อมูลใน response body
const body = await res.json();
expect(body.task).toBe('งานใหม่');       // ค่าต้องตรงกัน
expect(body.id).toBeDefined();           // ต้องมีค่า (ไม่เป็น undefined)
expect(Array.isArray(body)).toBe(true);  // ต้องเป็น Array
```

---

## ขั้นตอนที่ 6: การรัน Test

### 6.1 เริ่ม Server ก่อน

```bash
npm start
```

ต้องเห็นข้อความ:
```
Todo API listening on port 3000
Swagger docs available at http://localhost:3000/api-docs
```

### 6.2 เปิด Terminal ใหม่ แล้วรัน Test

```bash
npm test
```

### 6.3 ตัวอย่างผลลัพธ์ที่ควรเห็น

```
Running 20 tests using 6 workers

  ✓ ดึงข้อมูล Todo ทั้งหมด › ต้อง return สถานะ 200
  ✓ ดึงข้อมูล Todo ทั้งหมด › ต้อง return ข้อมูลเป็น Array
  ✓ ดึงข้อมูล Todo ทั้งหมด › ต้อง return Content-Type เป็น JSON
  ✓ สร้าง Todo ใหม่ › สร้างสำเร็จ ต้อง return สถานะ 201
  ✓ สร้าง Todo ใหม่ › ID ต้องเพิ่มขึ้นอัตโนมัติ
  ✓ แก้ไข Todo › แก้ไขข้อความสำเร็จ
  ✓ ลบ Todo › ลบสำเร็จ ต้อง return ข้อมูลที่ถูกลบ
  ...

  20 passed (1.8s)
```

---

## ขั้นตอนที่ 7: การดูรายงานแบบ HTML

ถ้าต้องการดูรายงานสวยๆ ในเบราว์เซอร์:

```bash
npx playwright show-report
```

จะเปิดหน้าเว็บแสดงผลลัพธ์การทดสอบทั้งหมดพร้อมรายละเอียด

---

## ขั้นตอนที่ 8: สรุปรายการ Test ทั้งหมด (20 รายการ)

### 🟢 GET — ดึงข้อมูล (3 tests)

| # | ชื่อ Test | ทดสอบอะไร |
|---|----------|----------|
| 1 | ต้อง return สถานะ 200 | เรียก API แล้วตอบกลับ 200 |
| 2 | ต้อง return ข้อมูลเป็น Array | ข้อมูลที่ได้เป็น array |
| 3 | ต้อง return Content-Type เป็น JSON | header ถูกต้อง |

### 🟡 POST — สร้างใหม่ (6 tests)

| # | ชื่อ Test | ทดสอบอะไร |
|---|----------|----------|
| 4 | สร้างสำเร็จ ต้อง return สถานะ 201 | สร้าง todo สำเร็จ |
| 5 | ต้อง return ข้อมูลที่มีโครงสร้างถูกต้อง | มี id และ task |
| 6 | ID ต้องเพิ่มขึ้นอัตโนมัติ | id ของอันใหม่มากกว่าอันก่อน |
| 7 | ถ้าไม่ส่ง task ต้อง return 400 | ส่ง body ว่าง → 400 |
| 8 | ถ้าไม่ส่ง task ต้อง return ข้อความ error | มี error message |
| 9 | ถ้าส่ง task เป็นค่าว่าง ต้อง return 400 | task = "" → 400 |

### 🔵 PUT — แก้ไข (5 tests)

| # | ชื่อ Test | ทดสอบอะไร |
|---|----------|----------|
| 10 | แก้ไขข้อความสำเร็จ | เปลี่ยน task ได้ |
| 11 | ข้อมูลที่ return ต้องมีโครงสร้างถูกต้อง | มี id และ task |
| 12 | ถ้าไม่พบ ID ต้อง return 404 | id ไม่มี → 404 |
| 13 | ถ้าไม่ส่ง task ต้อง return 400 | body ว่าง → 400 |
| 14 | หลังแก้ไขแล้ว ข้อมูลใน list ต้องเปลี่ยน | GET กลับมาเป็นค่าใหม่ |

### 🔴 DELETE — ลบ (4 tests)

| # | ชื่อ Test | ทดสอบอะไร |
|---|----------|----------|
| 15 | ลบสำเร็จ ต้อง return ข้อมูลที่ถูกลบ | return todo ที่ลบ |
| 16 | หลังลบแล้ว ข้อมูลต้องหายไป | GET ไม่เจอแล้ว |
| 17 | ถ้าไม่พบ ID ต้อง return 404 | id ไม่มี → 404 |
| 18 | ลบซ้ำ 2 ครั้ง ครั้งที่ 2 ต้อง 404 | ครั้งแรกสำเร็จ, ครั้งที่ 2 ไม่พบ |

### 📘 Swagger (1 test)

| # | ชื่อ Test | ทดสอบอะไร |
|---|----------|----------|
| 19 | Swagger UI ต้องเข้าถึงได้ | เข้า /api-docs → 200 |

### 🔄 CRUD ครบวงจร (1 test)

| # | ชื่อ Test | ทดสอบอะไร |
|---|----------|----------|
| 20 | สร้าง → อ่าน → แก้ไข → อ่าน → ลบ → อ่าน | ทดสอบทุกอย่างต่อเนื่อง |

---

## ขั้นตอนที่ 9: เคล็ดลับเพิ่มเติม

### รัน Test เฉพาะไฟล์
```bash
npx playwright test tests/api.spec.js
```

### รัน Test เฉพาะชื่อ
```bash
npx playwright test -g "สร้าง Todo ใหม่"
```

### ดู output ละเอียดขึ้น (verbose)
```bash
npx playwright test --reporter=list
```

### รัน Test แบบ Debug (เห็น log ทุกขั้นตอน)
```bash
npx playwright test --debug
```
