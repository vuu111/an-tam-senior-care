# An Tâm Senior Care – Nền tảng Chăm sóc Người Cao Tuổi

**Tác giả & Người phát triển:** **Trần Huỳnh Vũ**  
**Đề tài:** 20. Senior Care – Quản lý ca hỗ trợ sinh hoạt, người phụ trách, yêu cầu gia đình và nhật ký.

---

## Liên kết Online đang hoạt động
- **Website (Render Static Site):** https://an-tam-senior-care-1.onrender.com
- **Backend REST API (Render + MongoDB Atlas):** https://an-tam-senior-care.onrender.com/api/health
- **Mã nguồn GitHub:** https://github.com/vuu111/an-tam-senior-care

---

## Thành phần hệ thống
1. **`backend/`** — Node.js + Express + MongoDB (Mongoose) theo mô hình **MVC**, JWT Auth & phân quyền RBAC (`admin`, `caregiver`, `family`).
   - Hỗ trợ tài khoản `family` tự thêm và cập nhật hồ sơ người thân.
   - Endpoint `GET /api/app/info` cung cấp thông tin phiên bản và đường dẫn tải Android APK.
2. **`web/`** — Website React + Vite + Recharts:
   - Trang giới thiệu phong cách biên tập tối giản kiểu **Squarespace**.
   - **Câu chuyện sáng lập – Trần Huỳnh Vũ** kèm hành trình phát triển dự án.
   - **3 video thực tế HD MP4** (`web/public/videos/`) + playlist tự chuyển chương + toàn màn hình.
   - **Thư viện 6 ảnh thực tế** (`web/public/images/`) có **Lightbox** xem phóng to.
   - **Khu vực tải Android APK** kèm **mã QR thật**, thông số, hướng dẫn cài đặt & nút copy link API.
   - **Chế độ Ngày / Đêm (Light / Dark Mode)** toàn hệ thống (Landing, Login, Dashboard, biểu đồ Recharts).
   - **Hiệu ứng động tinh tế** (subtle fade-up, hairline scroll progress, smooth tab & FAQ accordion).
3. **`mobile/`** — Ứng dụng Android React Native (Expo SDK 52):
   - 5 tab: Tổng quan, Ca hỗ trợ & Checklist, Nhật ký sinh hiệu, Yêu cầu gia đình, Báo cáo 14 ngày.
   - Mặc định kết nối thẳng tới `https://an-tam-senior-care.onrender.com/api`.
   - Cấu hình sẵn `eas.json` và `build-apk.ps1` để xuất file `.apk` miễn phí trên Expo Cloud.
4. **`docs/`** — Tài liệu endpoint [API_DOCS.md](docs/API_DOCS.md) và bộ kiểm thử Postman [SeniorCare.postman_collection.json](docs/SeniorCare.postman_collection.json).

---

## Tài khoản mẫu (Mật khẩu chung: `Password@123`)
| Vai trò | Email |
|---|---|
| Gia đình (`admin@antam.vn` trên Atlas — có sẵn 3 cụ, 18 nhật ký, 3 yêu cầu) | `admin@antam.vn` |
| Điều dưỡng | `mai.care@antam.vn` |
| Điều dưỡng | `tuan.care@antam.vn` |
| Gia đình | `ha.family@antam.vn` |

---

## Chạy cục bộ (Local)
```powershell
# Chạy Backend (port 5000) + Website (port 5173)
powershell -ExecutionPolicy Bypass -File "C:\vũ bài thi\start-dev.ps1"

# Chạy ứng dụng Android (Expo)
cd "C:\vũ bài thi\mobile"
npx expo start

# Xuất file cài đặt Android .APK qua Expo EAS Build
cd "C:\vũ bài thi\mobile"
powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
```
