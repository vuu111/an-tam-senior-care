# Tài liệu RESTful API – An Tâm Senior Care

Base URL: `http://localhost:5000/api`  
Xác thực: Header `Authorization: Bearer <JWT_TOKEN>`

## 1. Xác thực (`/auth`)
| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| POST | `/auth/register` | Đăng ký tài khoản (`family` / `caregiver`) | Public |
| POST | `/auth/login` | Đăng nhập, trả về `{ token, user }` | Public |
| GET | `/auth/me` | Lấy thông tin người dùng hiện tại | Đã đăng nhập |
| PUT | `/auth/me` | Cập nhật thông tin cá nhân | Đã đăng nhập |

## 2. Người dùng (`/users`)
| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/users?role=&q=&includeInactive=` | Danh sách người dùng / điều dưỡng | Đã đăng nhập |
| POST | `/users` | Tạo tài khoản mới | `admin` |
| PUT | `/users/:id` | Cập nhật tài khoản | `admin` |
| DELETE | `/users/:id` | Tạm khóa tài khoản | `admin` |

## 3. Hồ sơ người cao tuổi (`/seniors`)
| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/seniors?q=&status=` | Danh sách hồ sơ (tự lọc theo quyền) | Đã đăng nhập |
| GET | `/seniors/:id` | Chi tiết hồ sơ, nhật ký mới nhất, ca gần đây | Theo quyền |
| POST | `/seniors` | Tạo hồ sơ người cao tuổi | `admin` |
| PUT | `/seniors/:id` | Cập nhật hồ sơ (caregiver chỉ cập nhật `status`/`notes`) | `admin`, `caregiver` |
| DELETE | `/seniors/:id` | Xóa hồ sơ | `admin` |

## 4. Ca hỗ trợ sinh hoạt (`/shifts`)
| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/shifts?seniorId=&caregiverId=&status=&date=&from=&to=` | Danh sách ca | Theo quyền |
| GET | `/shifts/:id` | Chi tiết ca và checklist | Theo quyền |
| POST | `/shifts` | Phân ca mới kèm danh sách đầu việc | `admin` |
| PUT | `/shifts/:id` | Cập nhật toàn bộ ca | `admin` |
| PATCH | `/shifts/:id/confirm` | Người chăm sóc xác nhận nhận ca | `caregiver`, `admin` |
| PATCH | `/shifts/:id/status` | Cập nhật trạng thái ca (`in_progress`, `completed`,...) & bàn giao | `caregiver`, `admin` |
| PATCH | `/shifts/:id/tasks/:taskId` | Đánh dấu hoàn thành từng đầu việc trong checklist | `caregiver`, `admin` |
| DELETE | `/shifts/:id` | Xóa ca | `admin` |

## 5. Yêu cầu gia đình (`/requests`)
| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/requests?seniorId=&status=&priority=&category=` | Danh sách yêu cầu | Theo quyền |
| GET | `/requests/:id` | Chi tiết yêu cầu | Theo quyền |
| POST | `/requests` | Gửi yêu cầu / dặn dò mới | `family`, `admin` |
| PUT | `/requests/:id` | Sửa yêu cầu đang chờ tiếp nhận | `family`, `admin` |
| PATCH | `/requests/:id/respond` | Tiếp nhận, cập nhật tiến độ & phản hồi | `caregiver`, `admin` |
| DELETE | `/requests/:id` | Xóa yêu cầu | `family`, `admin` |

## 6. Nhật ký chăm sóc (`/logs`)
| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/logs?seniorId=&shiftId=&from=&to=&needsFollowUp=&mood=` | Danh sách nhật ký | Theo quyền |
| GET | `/logs/:id` | Chi tiết nhật ký | Theo quyền |
| POST | `/logs` | Ghi nhật ký (sinh hiệu, tâm trạng, ăn uống, thuốc, lưu ý) | `caregiver`, `admin` |
| PUT | `/logs/:id` | Cập nhật nhật ký | `caregiver`, `admin` |
| PATCH | `/logs/:id/acknowledge` | Gia đình xác nhận đã xem & gửi lời nhắn | `family`, `admin` |
| DELETE | `/logs/:id` | Xóa nhật ký | `caregiver`, `admin` |

## 7. Báo cáo tổng hợp (`/reports`)
| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/reports/overview` | KPI tổng quan, ca hôm nay, biểu đồ 7 ngày, tâm trạng | Đã đăng nhập |
| GET | `/reports/senior/:seniorId?days=14` | Báo cáo chi tiết cho gia đình (sinh hiệu TB, xu hướng, tuân thủ thuốc, hoàn thành ca) | Theo quyền |
| GET | `/reports/caregivers` | Báo cáo hiệu suất điều dưỡng | `admin` |
