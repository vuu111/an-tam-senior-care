# An Tâm Senior Care – Hệ thống Chăm sóc Người Cao Tuổi

Đề tài **20. Senior Care – Chăm sóc người cao tuổi**: Quản lý ca hỗ trợ sinh hoạt, người phụ trách, yêu cầu gia đình và nhật ký. Người chăm sóc xác nhận công việc, cập nhật nhật ký; gia đình xem báo cáo.

Sản phẩm gồm **3 thành phần dùng chung một Backend REST API**:
1. **`backend/`**: Node.js + Express + MongoDB (Mongoose) theo mô hình **MVC**, JWT Auth & phân quyền (`admin`, `caregiver`, `family`).
2. **`web/`**: Website quản trị & gia đình xây dựng bằng **React + Vite + Recharts**.
3. **`mobile/`**: Ứng dụng di động Android xây dựng bằng **React Native (Expo)** + React Navigation.

---

## Cấu trúc thư mục

```text
C:\vũ bài thi\
├── backend/                # REST API (Node.js - Express - MongoDB MVC)
│   ├── config/db.js
│   ├── controllers/        # auth, user, senior, shift, request, log, report
│   ├── middleware/         # JWT auth, role guard, error handler
│   ├── models/             # User, Senior, CareShift, FamilyRequest, CareLog
│   ├── routes/             # RESTful endpoints
│   ├── scripts/seed.js     # Khởi tạo dữ liệu mẫu 14 ngày
│   └── server.js
├── web/                    # React + Vite Dashboard & Family Portal
├── mobile/                 # React Native (Expo) Android App
└── docs/
    ├── API_DOCS.md
    └── SeniorCare.postman_collection.json
```

---

## Tài khoản mẫu (sau khi chạy `npm run seed`)

Mật khẩu dùng chung: **`Password@123`**

| Vai trò | Email | Quyền chính |
|---|---|---|
| Quản lý điều phối (`admin`) | `admin@antam.vn` | Quản lý người cao tuổi, nhân sự, phân ca, xem toàn bộ báo cáo |
| Điều dưỡng (`caregiver`) | `mai.care@antam.vn` | Nhận ca, xác nhận checklist việc, ghi nhật ký, phản hồi yêu cầu |
| Điều dưỡng (`caregiver`) | `tuan.care@antam.vn` | Nhận ca, xác nhận checklist việc, ghi nhật ký, phản hồi yêu cầu |
| Gia đình (`family`) | `ha.family@antam.vn` | Xem báo cáo sức khỏe cụ Nguyễn Văn An, gửi yêu cầu, xác nhận nhật ký |
| Gia đình (`family`) | `huy.family@antam.vn` | Xem báo cáo cụ Trần Thị Lan & cụ Lê Hoàng Minh, gửi yêu cầu |

---

## Hướng dẫn chạy dự án

### 1. Khởi động MongoDB & Backend API (`http://localhost:5000`)
Đảm bảo dịch vụ **MongoDB** đang chạy tại `127.0.0.1:27017`.

```powershell
cd "C:\vũ bài thi\backend"
npm install
npm run seed    # Chạy 1 lần để nạp dữ liệu mẫu
npm run dev     # Chạy server tại http://localhost:5000
```

Kiểm tra nhanh: mở `http://localhost:5000/api/health`.

### 2. Chạy Website (`http://localhost:5173`)
```powershell
cd "C:\vũ bài thi\web"
npm install
npm run dev
```

### 3. Chạy ứng dụng Android React Native (Expo)
```powershell
cd "C:\vũ bài thi\mobile"
npm install --legacy-peer-deps
npx expo start
```
- **Máy ảo Android (Android Emulator)**: mặc định ứng dụng gọi `http://10.0.2.2:5000/api`.
- **Điện thoại thật (Expo Go)**: mở mục *Cấu hình địa chỉ máy chủ API* trên màn hình đăng nhập và đổi sang `http://<IP_LAN_CỦA_MÁY_TÍNH>:5000/api`.

---

## Kiểm thử REST API
Import file [`docs/SeniorCare.postman_collection.json`](docs/SeniorCare.postman_collection.json) vào Postman để test toàn bộ nhóm API:
- Auth (`/api/auth/*`)
- Người dùng (`/api/users/*`)
- Hồ sơ người cao tuổi (`/api/seniors/*`)
- Ca hỗ trợ sinh hoạt & checklist (`/api/shifts/*`)
- Yêu cầu gia đình (`/api/requests/*`)
- Nhật ký chăm sóc (`/api/logs/*`)
- Báo cáo tổng hợp (`/api/reports/*`)

Xem chi tiết endpoint tại [`docs/API_DOCS.md`](docs/API_DOCS.md).
