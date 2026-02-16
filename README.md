# 📝 Todo List API

REST API สำหรับจัดการ Todo List สร้างด้วย Express.js พร้อม Swagger API Documentation และ Playwright API Testing

## 📁 โครงสร้างโปรเจกต์

```
expressproject/
├── server.js              # Express server + API endpoints + Swagger config
├── package.json           # Dependencies & scripts
├── public/
│   └── index.html         # หน้าเว็บตัวอย่าง
├── tests/
│   └── api.spec.js        # Playwright API tests
├── test-results/          # ผลลัพธ์จากการทดสอบ
└── README.md              # ไฟล์นี้
```

## 🚀 การติดตั้ง (Installation)

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ติดตั้ง Playwright Browsers (สำหรับการทดสอบ)

```bash
npx playwright install
```

## ▶️ การใช้งาน (Usage)

### เริ่มต้น Server

```bash
npm start
```

Server จะเริ่มทำงานที่ `http://localhost:3000`

### เปิด Swagger API Docs

เปิดเบราว์เซอร์ไปที่: **http://localhost:3000/api-docs**

## 📌 API Endpoints

| Method | Endpoint | คำอธิบาย | Request Body | Response |
|--------|----------|---------|-------------|----------|
| `GET` | `/api/todos` | ดึง Todo ทั้งหมด | - | `Todo[]` |
| `POST` | `/api/todos` | สร้าง Todo ใหม่ | `{ "task": "string" }` | `Todo` |
| `PUT` | `/api/todos/:id` | แก้ไข Todo | `{ "task": "string" }` | `Todo` |
| `DELETE` | `/api/todos/:id` | ลบ Todo | - | `Todo` |

### Todo Schema

```json
{
  "id": 1,
  "task": "Buy milk"
}
```

### ตัวอย่างการใช้งาน (Examples)

#### ดึง Todo ทั้งหมด
```bash
curl http://localhost:3000/api/todos
```

#### สร้าง Todo ใหม่
```bash
curl -X POST http://localhost:3000/api/todos -H "Content-Type: application/json" -d "{\"task\": \"Learn Playwright\"}"
```

#### แก้ไข Todo (id = 1)
```bash
curl -X PUT http://localhost:3000/api/todos/1 -H "Content-Type: application/json" -d "{\"task\": \"Learn Playwright v2\"}"
```

#### ลบ Todo (id = 1)
```bash
curl -X DELETE http://localhost:3000/api/todos/1
```

### Error Responses

| Status Code | สถานการณ์ |
|-------------|----------|
| `400` | ไม่ส่ง `task` มาใน request body |
| `404` | ไม่พบ Todo ที่ระบุ ID |

## 🧪 การทดสอบ (Testing)

ใช้ **Playwright** สำหรับทดสอบ API โดยอัตโนมัติ

### ก่อนรัน Test ต้องเริ่ม Server ก่อน

```bash
npm start
```

### รัน Test

เปิด Terminal ใหม่แล้วรัน:

```bash
npm test
```

### รายการ Test ทั้งหมด (7 tests)

| # | Test Name | คำอธิบาย |
|---|-----------|---------|
| 1 | should list todos | ทดสอบดึง Todo ทั้งหมด (GET) ต้อง return array |
| 2 | should add a new todo | ทดสอบสร้าง Todo ใหม่ (POST) ต้อง return todo ที่สร้าง |
| 3 | should update a todo | ทดสอบแก้ไข Todo (PUT) ต้อง return todo ที่แก้ไขแล้ว |
| 4 | should delete a todo | ทดสอบลบ Todo (DELETE) ต้อง return todo ที่ลบ |
| 5 | should return 400 when task is missing | ทดสอบ POST โดยไม่ส่ง task ต้อง return status 400 |
| 6 | should return 404 when deleting non-existent todo | ทดสอบลบ Todo ที่ไม่มีอยู่ ต้อง return status 404 |
| 7 | swagger docs should be accessible | ทดสอบเข้าถึง Swagger UI ต้อง return status 200 |

## 🛠️ เทคโนโลยีที่ใช้ (Tech Stack)

| Package | Version | หน้าที่ |
|---------|---------|--------|
| **express** | ^5.2.1 | Web framework สำหรับสร้าง REST API |
| **swagger-jsdoc** | ^6.2.8 | สร้าง Swagger spec จาก JSDoc comments |
| **swagger-ui-express** | ^5.0.1 | แสดง Swagger UI สำหรับ API documentation |
| **@playwright/test** | ^1.58.2 | Testing framework สำหรับทดสอบ API |

## 📖 อธิบายการทำงานโดยละเอียด

### 1. Server (`server.js`)

- ใช้ **Express.js** เป็น web framework
- เก็บข้อมูล Todo ใน **memory** (array) — ข้อมูลจะหายเมื่อ restart server
- ใช้ `express.json()` middleware สำหรับ parse JSON request body
- ใช้ `express.static('public')` สำหรับ serve ไฟล์ static
- **Swagger** ถูก config ผ่าน `swagger-jsdoc` โดยอ่าน JSDoc comments จาก `server.js`
- Swagger UI แสดงที่ path `/api-docs`

### 2. API Endpoints

- **GET `/api/todos`**: Return array ของ todos ทั้งหมด
- **POST `/api/todos`**: รับ `{ "task": "..." }` แล้วสร้าง todo ใหม่พร้อม auto-increment ID, return status 201
- **PUT `/api/todos/:id`**: รับ ID จาก URL param และ `{ "task": "..." }` จาก body แล้วอัปเดต task, return 404 ถ้าไม่พบ
- **DELETE `/api/todos/:id`**: รับ ID จาก URL param แล้วลบ todo ออกจาก array, return 404 ถ้าไม่พบ

### 3. Swagger Documentation

- ใช้ **OpenAPI 3.0** spec
- JSDoc comments ใน `server.js` จะถูกแปลงเป็น Swagger spec อัตโนมัติ
- มี schema definition สำหรับ `Todo` object
- ทุก endpoint มี description, request/response schema, และ example

### 4. Testing (`tests/api.spec.js`)

- ใช้ **Playwright** ในโหมด API testing (ไม่ต้องเปิด browser)
- ทดสอบทั้ง **happy path** (สร้าง, อ่าน, แก้ไข, ลบ สำเร็จ)
- ทดสอบทั้ง **error cases** (400 Bad Request, 404 Not Found)
- ทดสอบว่า Swagger docs เข้าถึงได้
