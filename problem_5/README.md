# Express TypeScript CRUD API với SQLite

RESTful API được xây dựng với Express.js, TypeScript và SQLite để quản lý tài nguyên (resources) với đầy đủ chức năng CRUD.

## 🚀 Tính năng

- ✅ Create (Tạo tài nguyên mới)
- ✅ Read (Xem danh sách và chi tiết tài nguyên)
- ✅ Update (Cập nhật tài nguyên)
- ✅ Delete (Xóa tài nguyên)
- ✅ Filtering (Lọc theo category, status, search)
- ✅ Input validation
- ✅ Error handling
- ✅ TypeScript type safety

## 📋 Yêu cầu

- Node.js (v16 trở lên)
- npm hoặc yarn

## 🛠️ Cài đặt

3. **Tạo file .env**
PORT=3000

## 🚀 Chạy ứng dụng
npm run dev
**File `sample-data/sample-resources.json`** chứa 12 resources mẫu bao gồm:
- 2 Technology items (Laptops)
- 2 Books
- 1 Projector (Equipment)
- 2 Meeting rooms (Facilities)
- 2 Vehicles
- 2 Furniture items
- 1 Software license

**Sử dụng:**
1. Mở file `sample-data/sample-resources.json`
2. Copy bất kỳ object nào (ví dụ):
{
"name": "Laptop Dell XPS 15",
"description": "High-performance laptop for developers with 32GB RAM and RTX 4060",
"category": "technology",
"status": "active"
}
POST lên API bằng cURL, Postman, hoặc REST Client

