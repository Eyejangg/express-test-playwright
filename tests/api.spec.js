// ============================================================
// 📝 Todo List API — สคริปต์ทดสอบ API ด้วย Playwright
// ============================================================
// ไฟล์นี้ทดสอบ API ทั้งหมดของ Todo List อย่างครอบคลุม
// ครอบคลุม: การทำ CRUD, การจัดการ Error, การตรวจสอบ Schema,
//          กรณีขอบ (Edge Cases), และ Flow แบบครบวงจร
//
// วิธีรัน:
//   1. เริ่ม server:  npm start
//   2. รัน test:     npm test
// ============================================================

const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000';
const API_URL = `${BASE_URL}/api/todos`;

// ============================================================
// 🔹 ฟังก์ชันช่วย: ตรวจสอบโครงสร้างข้อมูล Todo
// ============================================================
function ตรวจสอบโครงสร้างTodo(todo) {
    expect(todo).toHaveProperty('id');       // ต้องมี field "id"
    expect(todo).toHaveProperty('task');     // ต้องมี field "task"
    expect(typeof todo.id).toBe('number');   // id ต้องเป็นตัวเลข
    expect(typeof todo.task).toBe('string'); // task ต้องเป็นข้อความ
}

// ============================================================
// 🟢 ทดสอบ GET /api/todos — ดึงข้อมูล Todo ทั้งหมด
// ============================================================
test.describe('ดึงข้อมูล Todo ทั้งหมด (GET /api/todos)', () => {

    test('ต้อง return สถานะ 200 (สำเร็จ)', async ({ request }) => {
        const res = await request.get(API_URL);
        expect(res.status()).toBe(200);
    });

    test('ต้อง return ข้อมูลเป็น Array', async ({ request }) => {
        const res = await request.get(API_URL);
        const body = await res.json();
        expect(Array.isArray(body)).toBe(true);
    });

    test('ต้อง return Content-Type เป็น JSON', async ({ request }) => {
        const res = await request.get(API_URL);
        const contentType = res.headers()['content-type'];
        expect(contentType).toContain('application/json');
    });
});

// ============================================================
// 🟡 ทดสอบ POST /api/todos — สร้าง Todo ใหม่
// ============================================================
test.describe('สร้าง Todo ใหม่ (POST /api/todos)', () => {

    test('สร้างสำเร็จ ต้อง return สถานะ 201', async ({ request }) => {
        const res = await request.post(API_URL, {
            data: { task: 'ทดสอบ POST ' + Date.now() }
        });
        expect(res.status()).toBe(201);
    });

    test('ต้อง return ข้อมูล Todo ที่มีโครงสร้างถูกต้อง', async ({ request }) => {
        const ชื่องาน = 'ตรวจสอบโครงสร้าง ' + Date.now();
        const res = await request.post(API_URL, {
            data: { task: ชื่องาน }
        });
        const todo = await res.json();
        ตรวจสอบโครงสร้างTodo(todo);
        expect(todo.task).toBe(ชื่องาน);
    });

    test('ID ต้องเพิ่มขึ้นอัตโนมัติ (auto-increment)', async ({ request }) => {
        const res1 = await request.post(API_URL, { data: { task: 'อันแรก ' + Date.now() } });
        const res2 = await request.post(API_URL, { data: { task: 'อันที่สอง ' + Date.now() } });
        const todo1 = await res1.json();
        const todo2 = await res2.json();
        expect(todo2.id).toBeGreaterThan(todo1.id);
    });

    test('ถ้าไม่ส่ง task มา ต้อง return สถานะ 400', async ({ request }) => {
        const res = await request.post(API_URL, { data: {} });
        expect(res.status()).toBe(400);
    });

    test('ถ้าไม่ส่ง task ต้อง return ข้อความ error ที่ชัดเจน', async ({ request }) => {
        const res = await request.post(API_URL, { data: {} });
        const body = await res.json();
        expect(body).toHaveProperty('error');
        expect(body.error).toBe('Task is required');
    });

    test('ถ้าส่ง task เป็นค่าว่าง ต้อง return สถานะ 400', async ({ request }) => {
        const res = await request.post(API_URL, { data: { task: '' } });
        expect(res.status()).toBe(400);
    });
});

// ============================================================
// 🔵 ทดสอบ PUT /api/todos/:id — แก้ไข Todo
// ============================================================
test.describe('แก้ไข Todo (PUT /api/todos/:id)', () => {

    test('แก้ไขข้อความสำเร็จ', async ({ request }) => {
        // ขั้นตอนที่ 1: สร้าง todo ก่อน
        const createRes = await request.post(API_URL, {
            data: { task: 'ก่อนแก้ไข' }
        });
        const created = await createRes.json();

        // ขั้นตอนที่ 2: ส่งคำขอแก้ไข
        const updateRes = await request.put(`${API_URL}/${created.id}`, {
            data: { task: 'หลังแก้ไข' }
        });
        expect(updateRes.status()).toBe(200);

        // ขั้นตอนที่ 3: ตรวจสอบผลลัพธ์
        const updated = await updateRes.json();
        expect(updated.id).toBe(created.id);     // ID ต้องเหมือนเดิม
        expect(updated.task).toBe('หลังแก้ไข');   // ข้อความต้องเปลี่ยน
    });

    test('ข้อมูลที่ return กลับมาต้องมีโครงสร้างถูกต้อง', async ({ request }) => {
        const createRes = await request.post(API_URL, {
            data: { task: 'ตรวจสอบโครงสร้างหลังแก้ไข' }
        });
        const created = await createRes.json();

        const updateRes = await request.put(`${API_URL}/${created.id}`, {
            data: { task: 'แก้ไขแล้ว' }
        });
        const updated = await updateRes.json();
        ตรวจสอบโครงสร้างTodo(updated);
    });

    test('ถ้าระบุ ID ที่ไม่มีอยู่ ต้อง return สถานะ 404', async ({ request }) => {
        const res = await request.put(`${API_URL}/99999`, {
            data: { task: 'ไม่มี todo นี้' }
        });
        expect(res.status()).toBe(404);
        const body = await res.json();
        expect(body.error).toBe('Todo not found');
    });

    test('ถ้าไม่ส่ง task มาตอนแก้ไข ต้อง return สถานะ 400', async ({ request }) => {
        // สร้าง todo ก่อน
        const createRes = await request.post(API_URL, {
            data: { task: 'จะแก้ไขโดยไม่ส่ง task' }
        });
        const created = await createRes.json();

        // ส่งคำขอแก้ไขโดยไม่มี task
        const updateRes = await request.put(`${API_URL}/${created.id}`, {
            data: {}
        });
        expect(updateRes.status()).toBe(400);
    });

    test('หลังแก้ไขแล้ว ข้อมูลใน list ต้องเปลี่ยนตาม', async ({ request }) => {
        // สร้าง
        const createRes = await request.post(API_URL, {
            data: { task: 'ก่อนอัปเดต' }
        });
        const created = await createRes.json();

        // แก้ไข
        await request.put(`${API_URL}/${created.id}`, {
            data: { task: 'อัปเดตแล้ว!' }
        });

        // ดึง list มาตรวจสอบว่าข้อมูลเปลี่ยนจริง
        const listRes = await request.get(API_URL);
        const todos = await listRes.json();
        const found = todos.find(t => t.id === created.id);
        expect(found).toBeDefined();
        expect(found.task).toBe('อัปเดตแล้ว!');
    });
});

// ============================================================
// 🔴 ทดสอบ DELETE /api/todos/:id — ลบ Todo
// ============================================================
test.describe('ลบ Todo (DELETE /api/todos/:id)', () => {

    test('ลบสำเร็จ ต้อง return ข้อมูลที่ถูกลบกลับมา', async ({ request }) => {
        // สร้าง todo ก่อน
        const createRes = await request.post(API_URL, {
            data: { task: 'จะถูกลบ' }
        });
        const created = await createRes.json();

        // ลบ
        const deleteRes = await request.delete(`${API_URL}/${created.id}`);
        expect(deleteRes.status()).toBe(200);

        // ตรวจสอบว่า return ข้อมูลที่ถูกลบ
        const deleted = await deleteRes.json();
        expect(deleted.id).toBe(created.id);
        expect(deleted.task).toBe('จะถูกลบ');
    });

    test('หลังลบแล้ว ข้อมูลต้องหายไปจาก list', async ({ request }) => {
        // สร้าง
        const createRes = await request.post(API_URL, {
            data: { task: 'หายไปหลังลบ' }
        });
        const created = await createRes.json();

        // ลบ
        await request.delete(`${API_URL}/${created.id}`);

        // ดึง list มาตรวจ — ต้องไม่เจอ
        const listRes = await request.get(API_URL);
        const todos = await listRes.json();
        const found = todos.find(t => t.id === created.id);
        expect(found).toBeUndefined();
    });

    test('ถ้าระบุ ID ที่ไม่มีอยู่ ต้อง return สถานะ 404', async ({ request }) => {
        const res = await request.delete(`${API_URL}/99999`);
        expect(res.status()).toBe(404);
        const body = await res.json();
        expect(body.error).toBe('Todo not found');
    });

    test('ถ้าลบ todo เดิมซ้ำ 2 ครั้ง ครั้งที่ 2 ต้อง return 404', async ({ request }) => {
        // สร้าง
        const createRes = await request.post(API_URL, {
            data: { task: 'ลบซ้ำ 2 ครั้ง' }
        });
        const created = await createRes.json();

        // ลบครั้งที่ 1 — ต้องสำเร็จ
        const firstDelete = await request.delete(`${API_URL}/${created.id}`);
        expect(firstDelete.status()).toBe(200);

        // ลบครั้งที่ 2 — ต้อง 404 เพราะหายไปแล้ว
        const secondDelete = await request.delete(`${API_URL}/${created.id}`);
        expect(secondDelete.status()).toBe(404);
    });
});

// ============================================================
// 📘 ทดสอบเอกสาร Swagger
// ============================================================
test.describe('เอกสาร Swagger API', () => {

    test('Swagger UI ต้องเข้าถึงได้ที่ /api-docs', async ({ request }) => {
        const res = await request.get(`${BASE_URL}/api-docs/`);
        expect(res.status()).toBe(200);
        const html = await res.text();
        expect(html).toContain('swagger');
    });
});

// ============================================================
// 🔄 ทดสอบ Flow ครบวงจร (End-to-End CRUD)
// สร้าง → อ่าน → แก้ไข → อ่าน → ลบ → อ่าน
// ============================================================
test.describe('ทดสอบ CRUD ครบวงจร', () => {

    test('สร้าง → อ่าน → แก้ไข → อ่าน → ลบ → อ่าน', async ({ request }) => {
        // ───────────────────────────────────────
        // ขั้นที่ 1: สร้าง Todo ใหม่
        // ───────────────────────────────────────
        const createRes = await request.post(API_URL, {
            data: { task: 'งาน E2E' }
        });
        expect(createRes.status()).toBe(201);
        const created = await createRes.json();
        ตรวจสอบโครงสร้างTodo(created);
        expect(created.task).toBe('งาน E2E');
        const todoId = created.id;

        // ───────────────────────────────────────
        // ขั้นที่ 2: ตรวจสอบว่ามีอยู่ใน list
        // ───────────────────────────────────────
        const readRes1 = await request.get(API_URL);
        const list1 = await readRes1.json();
        const found1 = list1.find(t => t.id === todoId);
        expect(found1).toBeDefined();
        expect(found1.task).toBe('งาน E2E');

        // ───────────────────────────────────────
        // ขั้นที่ 3: แก้ไขข้อความ
        // ───────────────────────────────────────
        const updateRes = await request.put(`${API_URL}/${todoId}`, {
            data: { task: 'งาน E2E (แก้ไขแล้ว)' }
        });
        expect(updateRes.status()).toBe(200);
        const updated = await updateRes.json();
        expect(updated.task).toBe('งาน E2E (แก้ไขแล้ว)');
        expect(updated.id).toBe(todoId);

        // ───────────────────────────────────────
        // ขั้นที่ 4: ตรวจสอบว่าข้อมูลอัปเดตแล้ว
        // ───────────────────────────────────────
        const readRes2 = await request.get(API_URL);
        const list2 = await readRes2.json();
        const found2 = list2.find(t => t.id === todoId);
        expect(found2.task).toBe('งาน E2E (แก้ไขแล้ว)');

        // ───────────────────────────────────────
        // ขั้นที่ 5: ลบข้อมูล
        // ───────────────────────────────────────
        const deleteRes = await request.delete(`${API_URL}/${todoId}`);
        expect(deleteRes.status()).toBe(200);

        // ───────────────────────────────────────
        // ขั้นที่ 6: ตรวจสอบว่าข้อมูลหายไปแล้ว
        // ───────────────────────────────────────
        const readRes3 = await request.get(API_URL);
        const list3 = await readRes3.json();
        const found3 = list3.find(t => t.id === todoId);
        expect(found3).toBeUndefined();
    });
});
