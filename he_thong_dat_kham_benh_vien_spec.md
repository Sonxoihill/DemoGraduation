# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS) & KIẾN TRÚC HỆ THỐNG
## HỆ THỐNG QUẢN LÝ ĐẶT LỊCH KHÁM VÀ ĐIỀU PHỐI BỆNH NHÂN (MINI-HIS)

---

## 1. TỔNG QUAN HỆ THỐNG (SYSTEM OVERVIEW)

### 1.1. Mục tiêu đề tài
Hệ thống được thiết kế nhằm tối ưu hóa quy trình tiếp đón, đặt lịch khám trực tuyến, điều phối hàng đợi và quản lý bệnh án điện tử tại các bệnh viện hoặc phòng khám đa khoa. Dự án giải quyết các bài toán thực tế về chống trùng lịch khám (concurrency), quản lý kho dược chặt chẽ, tự động hóa quy trình cận lâm sàng và đồng bộ dữ liệu thời gian thực giữa các phòng ban.

### 1.2. Công nghệ áp dụng (Tech Stack)
* **Frontend:** ReactJS (v18+), Redux Toolkit (Quản lý trạng thái), Tailwind CSS, Ant Design hoặc Material UI (Giao diện Admin/Dashboard), Axios, STOMP/SockJS (WebSocket client).
* **Backend:** Spring Boot (v3+), Spring Security, Spring Data JPA, Spring WebSocket.
* **Cơ sở dữ liệu:** MySQL (hoặc PostgreSQL) phiên bản 8.0+.
* **Bộ nhớ đệm & Khóa phân tán:** Redis (Tối ưu hiệu năng tải lịch và khóa vị trí/slot).
* **Xác thực:** JSON Web Token (JWT) với cơ chế Access Token & Refresh Token.
* **Tích hợp:** VNPay / MoMo API (Thanh toán), JavaMailSender (Gửi mã QR qua email).

---

## 2. PHÂN QUYỀN VÀ ĐỐI TƯỢNG SỬ DỤNG (ACTORS & RBAC)

Hệ thống áp dụng cơ chế Phân quyền dựa trên vai trò nghiêm ngặt (Role-Based Access Control - RBAC). Một người dùng hệ thống chỉ được thao tác trong phạm vi quyền hạn của mình.

| Vai trò (Role) | Ký hiệu hệ thống | Phạm vi quyền hạn chính |
| :--- | :--- | :--- |
| **Bệnh nhân** | `ROLE_PATIENT` | Đăng ký tài khoản, quản lý hồ sơ người thân, tìm kiếm thông tin, đặt lịch khám, thanh toán trực tuyến, xem lịch sử bệnh án cá nhân. |
| **Tiếp tân / Điều dưỡng** | `ROLE_RECEPTIONIST` | Xác nhận check-in tại quầy bằng QR code/SĐT, đo chỉ số sinh tồn (huyết áp, chiều cao, cân nặng), điều phối hàng đợi vào các phòng khám chuyên khoa. |
| **Bác sĩ** | `ROLE_DOCTOR` | Quản lý danh sách bệnh nhân chờ trong phòng, xem lịch sử y tế, khám bệnh, chẩn đoán (mã ICD-10), chỉ định cận lâm sàng, kê đơn thuốc điện tử. |
| **Dược sĩ / Thu ngân** | `ROLE_PHARMACIST` | Tiếp nhận đơn thuốc đã thanh toán, xuất kho dược phẩm, cập nhật tồn kho, thu phí dịch vụ phát sinh (nếu có). |
| **Quản trị viên** | `ROLE_ADMIN` | Cấu hình danh mục hệ thống (Chuyên khoa, Giá khám, Thuốc, ICD-10), quản lý nhân sự, chia ca làm việc cho bác sĩ, xem báo cáo doanh thu và hiệu suất phòng khám. |

---

## 3. ĐẶC TẢ CHI TIẾT CÁC PHÂN HỆ NGHIỆP VỤ (BUSINESS LOGIC SPECIFICATION)

### 3.1. Phân hệ Quản lý Tài khoản & Xác thực (Authentication Module)
* **Nghiệp vụ Đăng ký (Patient):** Người dùng nhập SĐT/Email, Hệ thống gửi mã OTP xác thực qua Email. Sau khi xác thực đúng mới cho phép tạo mật khẩu.
* **Nghiệp vụ Đăng nhập:** Sử dụng JWT. Khi đăng nhập thành công, Backend trả về `accessToken` (hạn ngắn, lưu ở memory/state) và `refreshToken` (hạn dài, lưu ở HTTP-only Cookie để chống tấn công XSS/CSRF).
* **Quản lý Hồ sơ người thân:** Một tài khoản `ROLE_PATIENT` có thể tạo tối đa 5 "Hồ sơ phụ thuộc" (Ví dụ: Bố, mẹ, con cái). Mỗi hồ sơ phụ thuộc có một `Profile_ID` riêng để lưu lịch sử bệnh án độc lập nhưng chung quyền quản lý đặt lịch.

### 3.2. Phân hệ Cấu hình Lịch làm việc & Ca khám (Schedule & Slot Concurrency)
Đây là nghiệp vụ cốt lõi chứng minh tư duy thiết kế hệ thống vững chắc.
* **Định nghĩa Ca khám (Shift):** Một ngày làm việc chia làm 2 ca: Ca sáng (08:00 - 12:00) và Ca chiều (13:30 - 17:30).
* **Cơ chế Chia Slot (Time Slot Splitting):** Hệ thống tự động chia nhỏ mỗi ca thành các block thời gian cố định (Ví dụ: 15 phút/slot -> 08:00, 08:15, 08:30...). Mỗi bác sĩ tại một phòng khám trong một slot chỉ tiếp nhận tối đa **01 bệnh nhân**.
* **Xử lý Trùng lịch (Concurrency Control):**
    * *Kịch bản:* 2 bệnh nhân cùng bấm chọn Slot 08:15 của Bác sĩ X tại cùng một giây.
    * *Giải pháp kỹ thuật bắt buộc:* Sử dụng cơ chế **Optimistic Locking** (`@Version` trong JPA) tại bảng `slots`. Khi một user update trạng thái slot thành `RESERVED` thành công, số version tăng lên 1, user thứ hai gửi lệnh cùng lúc sẽ bị lỗi `ObjectOptimisticLockingFailureException` và hệ thống sẽ báo lỗi: *"Khung giờ này vừa có người đặt, vui lòng chọn khung giờ khác"*.
    * *(Nâng cao nếu có Redis):* Sử dụng `Distributed Lock` của Redis (Redisson) để khóa tạm thời slot đó trong 5 phút khi user đang thực hiện thanh toán.

### 3.3. Quy trình Đặt lịch khám trực tuyến (Online Booking Workflow)
* **Tìm kiếm thông tin:** Bộ lọc đa điều kiện trên giao diện React (Tìm theo Chuyên khoa -> Tìm theo Bác sĩ -> Chọn Ngày khả dụng).
* **Luồng Đặt chỗ:**
    1.  Chọn hồ sơ khám (Bản thân hoặc người thân).
    2.  Chọn Slot giờ trống.
    3.  Nhập lý do khám / Triệu chứng lâm sàng sơ bộ.
    4.  Hệ thống tạo bản ghi Appointment với trạng thái `PENDING_PAYMENT` (Chờ thanh toán) và kích hoạt bộ đếm ngược 10 phút.
* **Tích hợp Thanh toán điện tử:** Tích hợp VNPay Sandbox. Nếu quá 10 phút mà hệ thống không nhận được IPN (Instant Payment Notification) từ cổng thanh toán, một tác vụ ngầm (**Spring Scheduler - `@Scheduled`**) sẽ tự động chuyển trạng thái bản ghi thành `CANCELLED` và giải phóng Slot về trạng thái `AVAILABLE`.
* **Xác nhận đặt lịch:** Khi thanh toán thành công, trạng thái chuyển thành `CONFIRMED`. Hệ thống tự động sinh một mã định danh duy nhất (UUID) và mã hóa thành **Mã QR Code**, gửi trực tiếp qua Email của bệnh nhân kèm thông tin hướng dẫn đi khám.

### 3.4. Quy trình Tiếp đón, Check-in & Cấp số hàng đợi (Reception & Queue Management)
* **Xác thực tại quầy:** Bệnh nhân đến viện đưa mã QR trên email hoặc đọc SĐT. Tiếp tân dùng camera quét mã QR (hoặc nhập SĐT trên giao diện React) để tìm kiếm lịch hẹn.
* **Kiểm tra trạng thái:** Hệ thống đối chiếu ngày hẹn và giờ hẹn. Nếu hợp lệ, Tiếp tân bấm nút "Xác nhận đến viện". Trạng thái lịch hẹn chuyển thành `CHECKED_IN`.
* **Nhập chỉ số sinh tồn (Vital Signs):** Tiếp tân/Điều dưỡng tiến hành đo: Chiều cao, Cân nặng, Huyết áp, Nhịp tim và nhập trực tiếp vào hệ thống thông qua giao diện Tiếp đón. Các chỉ số này liên kết trực tiếp với mã cuộc khám hiện tại.
* **Cấp số thứ tự:** Hệ thống tự động đẩy bệnh nhân vào Hàng đợi điện tử (Queue) của Phòng khám chuyên khoa tương ứng theo nguyên tắc: Ưu tiên người đến đúng slot giờ quy định.

### 3.5. Quy trình Khám bệnh, Chỉ định & Kê đơn thuốc (Doctor Dashboard Workflow)
* **Giao diện Bác sĩ:** Hiển thị danh sách bệnh nhân đang chờ (hàng đợi thời gian thực cập nhật qua **WebSocket** khi tiếp tân check-in).
* **Khám lâm sàng:** Bác sĩ click chọn bệnh nhân đầu hàng đợi, trạng thái chuyển sang `IN_PROGRESS`. Màn hình hiển thị toàn bộ Chỉ số sinh tồn (do tiếp tân nhập) và Lịch sử y tế (Các đơn thuốc, chẩn đoán cũ).
* **Chỉ định Cận lâm sàng (Lab/Imaging Orders):**
    * Nếu cần siêu âm/xét nghiệm, bác sĩ tích chọn các dịch vụ kỹ thuật. Lệnh chỉ định được gửi sang trạng thái `AWAITING_PAYMENT` (Chờ thu phí cận lâm sàng tại quầy).
    * Bệnh nhân ra quầy thanh toán phát sinh -> Phòng xét nghiệm nhận bệnh nhân -> Có kết quả -> Nhân viên xét nghiệm nhập kết quả/upload file ảnh lên hệ thống -> Hệ thống bắn thông báo Real-time về màn hình Bác sĩ ban đầu.
* **Chẩn đoán chuẩn hóa bằng mã ICD-10:** Ô nhập chẩn đoán bắt buộc là ô tìm kiếm thông minh (Autocomplete). Bác sĩ gõ tên bệnh (Ví dụ: "Viêm dạ dày"), hệ thống hiển thị danh mục chuẩn của WHO (Ví dụ: `K29 - Viêm dạ dày và tá tràng`). Không cho phép bác sĩ tự gõ text tự do không chuẩn hóa để phục vụ thống kê sau này.
* **Kê đơn thuốc điện tử (E-Prescription):**
    * Bác sĩ tìm kiếm thuốc theo tên biệt dược hoặc hoạt chất.
    * Hệ thống hiển thị số lượng tồn kho khả dụng hiện tại trong kho dược của viện. Nếu số lượng kê đơn lớn hơn số lượng tồn kho, hệ thống cảnh báo đỏ và không cho phép lưu đơn.
    * Nhập liều dùng, cách dùng (Ví dụ: "Uống 1 viên sau ăn sáng, 1 viên sau ăn tối").

### 3.6. Quy trình Dược phẩm & Xuất kho (Pharmacy & Inventory Control)
* **Bảo mật phân nhiệm (Separation of Duties):** Dược sĩ tuyệt đối không được sửa đổi biệt dược hay liều lượng thuốc trong đơn của bác sĩ.
* **Quy trình xuất thuốc:**
    1.  Dược sĩ mở phân hệ kho dược, xem danh sách đơn thuốc đã được xác nhận thanh toán thành công từ quầy thu ngân.
    2.  Hệ thống hiển thị chi tiết vị trí khay thuốc trong kho để dược sĩ dễ lấy.
    3.  Dược sĩ chuẩn bị đủ thuốc, bấm "Xác nhận phát thuốc" (`RELEASED`).
    4.  **Hành động Database:** Hệ thống thực hiện một transaction trừ trực tiếp số lượng thuốc thực tế trong bảng `medications`. Nếu phát hiện tồn kho chạm ngưỡng tối thiểu (Min Threshold), hệ thống kích hoạt cảnh báo trên màn hình Admin.

### 3.7. Hệ thống Tương tác & Đồng bộ Thời gian thực (Real-time Notification)
Sử dụng **Spring Boot WebSocket (STOMP)** để truyền tải các sự kiện không đồng bộ:
* **Màn hình hàng đợi hành lang:** Khi bác sĩ bấm nút "Mời ca tiếp theo" (Next Patient) trên máy tính, một bản tin WebSocket được gửi lên broker `/topic/queue/{departmentId}`. ReactJS ở tivi hành lang subscribe topic này sẽ lập tức nhảy số thứ tự và tên bệnh nhân mà không cần reload trang.
* **Thông báo kết quả cận lâm sàng:** Khi phòng xét nghiệm lưu kết quả, một thông báo được gửi đến `/topic/doctor/{doctorId}`, hiển thị thông báo popup trên màn hình bác sĩ: *"Bệnh nhân Nguyễn Văn A đã có kết quả siêu âm"*.

### 3.8. Phân hệ Thống kê & Báo cáo doanh thu (Admin Analytics)
* **Báo cáo doanh thu:** Tổng hợp dòng tiền theo ngày/tháng/năm, lọc theo chuyên khoa hoặc theo từng bác sĩ để tính hiệu suất (KPI).
* **Thống kê mô hình bệnh tật:** Thống kê top 10 mã bệnh ICD-10 được chẩn đoán nhiều nhất trong tháng để dự báo tình hình dịch bệnh.
* **Quản lý kho:** Cảnh báo các loại thuốc sắp hết hạn sử dụng (Expiration Date < 3 tháng) hoặc số lượng dưới định mức tối thiểu.

---

## 4. GỢI Ý THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE RELATIONSHIP DIAGRAM - 3NF)

Dưới đây là cấu trúc các bảng dữ liệu chính được chuẩn hóa, đảm bảo tính toàn vẹn dữ liệu:

### 4.1. Bảng `users` (Quản lý tài khoản)
* `id` (BIGINT, Primary Key, Auto Increment)
* `username` (VARCHAR(50), Unique, Not Null) - Dùng SĐT hoặc mã nhân viên
* `password` (VARCHAR(255), Not Null) - Mã hóa Bcrypt
* `email` (VARCHAR(100), Unique)
* `full_name` (VARCHAR(100))
* `status` (VARCHAR(20)) - `ACTIVE`, `LOCKED`

### 4.2. Bảng `roles` & Bảng trung gian `user_roles`
* `id` (INT, Primary Key)
* `name` (VARCHAR(20)) - `ROLE_PATIENT`, `ROLE_DOCTOR`, v.v.

### 4.3. Bảng `patient_profiles` (Hồ sơ y tế của bệnh nhân/người thân)
* `id` (BIGINT, Primary Key)
* `user_id` (BIGINT, Foreign Key -> `users.id`) - Tài khoản chủ quản lý
* `full_name` (VARCHAR(100), Not Null)
* `gender` (VARCHAR(10))
* `dob` (DATE) - Ngày sinh
* `phone_number` (VARCHAR(15))
* `identity_card` (VARCHAR(20)) - CMND/CCCD nếu có

### 4.4. Bảng `doctors` (Thông tin chi tiết bác sĩ)
* `id` (BIGINT, Primary Key)
* `user_id` (BIGINT, Foreign Key -> `users.id`)
* `department_id` (INT, Foreign Key -> `departments.id`)
* `title` (VARCHAR(50)) - Thạc sĩ, Tiến sĩ, BS CK1
* `consultation_fee` (DECIMAL(10,2)) - Giá tiền một lượt khám

### 4.5. Bảng `slots` (Quản lý chi tiết từng ô giờ khám)
* `id` (BIGINT, Primary Key)
* `doctor_id` (BIGINT, Foreign Key -> `doctors.id`)
* `date` (DATE, Not Null)
* `start_time` (TIME, Not Null) - Ví dụ: 08:15:00
* `end_time` (TIME, Not Null) - Ví dụ: 08:30:00
* `status` (VARCHAR(20)) - `AVAILABLE`, `RESERVED`, `LOCKED`
* `version` (INT, Not Null, Default 0) - **Phục vụ Khóa lạc quan (Optimistic Lock)**

### 4.6. Bảng `appointments` (Quản lý lịch hẹn đặt khám)
* `id` (BIGINT, Primary Key) - Hoặc String UUID
* `patient_profile_id` (BIGINT, Foreign Key -> `patient_profiles.id`)
* `slot_id` (BIGINT, Foreign Key -> `slots.id`, Unique) - Đảm bảo 1 slot chỉ có 1 lịch hẹn
* `symptoms` (TEXT) - Triệu chứng do bệnh nhân nhập
* `booking_time` (TIMESTAMP)
* `status` (VARCHAR(30)) - `PENDING_PAYMENT`, `CONFIRMED`, `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`
* `qr_code_url` (VARCHAR(255))

### 4.7. Bảng `vital_signs` (Chỉ số sinh tồn do tiếp tân đo)
* `id` (BIGINT, Primary Key)
* `appointment_id` (BIGINT, Foreign Key -> `appointments.id`)
* `weight` (DECIMAL(5,2)) - Cân nặng (kg)
* `height` (DECIMAL(5,2)) - Chiều cao (cm)
* `blood_pressure` (VARCHAR(20)) - Huyết áp (mmHg), ví dụ: "120/80"
* `pulse` (INT) - Nhịp tim (lần/phút)

### 4.8. Bảng `medical_records` (Bệnh án điện tử do bác sĩ kết luận)
* `id` (BIGINT, Primary Key)
* `appointment_id` (BIGINT, Foreign Key -> `appointments.id`)
* `icd10_code` (VARCHAR(10), Foreign Key -> `icd10_diseases.code`)
* `clinical_notes` (TEXT) - Ghi chú lâm sàng
* `diagnosis_conclusion` (TEXT) - Kết luận bệnh bằng chữ
* `created_at` (TIMESTAMP)

### 4.9. Bảng `medications` (Danh mục thuốc trong kho)
* `id` (BIGINT, Primary Key)
* `name` (VARCHAR(100), Not Null) - Tên thuốc
* `unit` (VARCHAR(20)) - Viên, Gói, Chai
* `stock_quantity` (INT, Not Null) - Số lượng tồn kho hiện tại
* `min_threshold` (INT) - Ngưỡng báo động sắp hết thuốc
* `price` (DECIMAL(10,2)) - Giá bán lẻ

### 4.10. Bảng `prescription_items` (Chi tiết đơn thuốc)
* `id` (BIGINT, Primary Key)
* `medical_record_id` (BIGINT, Foreign Key -> `medical_records.id`)
* `medication_id` (BIGINT, Foreign Key -> `medications.id`)
* `quantity` (INT, Not Null) - Tổng số lượng cấp
* `instruction` (VARCHAR(255)) - Hướng dẫn sử dụng từ bác sĩ

---

## 5. DANH SÁCH RESTFUL API ENDPOINTS GỢI Ý

Hệ thống tuân thủ chuẩn RESTful API, định dạng dữ liệu trao đổi là JSON. Tất cả API nội bộ (trừ Auth và Public) bắt buộc truyền Bearer Token ở Header.

### 5.1. Phân hệ Xác thực (Public)
* `POST /api/v1/auth/register` - Đăng ký tài khoản bệnh nhân mới.
* `POST /api/v1/auth/login` - Đăng nhập hệ thống, trả về JWT và set HttpOnly Cookie.
* `POST /api/v1/auth/refresh-token` - Gia hạn Access Token khi hết hạn.

### 5.2. Phân hệ Dành cho Bệnh nhân (Patient Portal)
* `GET /api/v1/departments` - Lấy danh sách các chuyên khoa y tế.
* `GET /api/v1/doctors?departmentId={id}` - Lấy danh sách bác sĩ thuộc chuyên khoa.
* `GET /api/v1/slots?doctorId={id}&date={yyyy-mm-dd}` - Tìm các slot giờ còn trống.
* `POST /api/v1/appointments/book` - Tạo yêu cầu đặt lịch khám (Gửi kèm `profileId`, `slotId`).
* `GET /api/v1/patient/appointments` - Xem lịch sử đặt khám cá nhân.

### 5.3. Phân hệ Dành cho Tiếp tân (Receptionist Portal)
* `POST /api/v1/reception/check-in` - Quét mã QR/Tra cứu SĐT để xác nhận bệnh nhân đến viện.
* `POST /api/v1/reception/vital-signs` - Lưu thông tin chỉ số sinh tồn của bệnh nhân.

### 5.4. Phân hệ Dành cho Bác sĩ (Doctor Portal)
* `GET /api/v1/doctor/queue` - Lấy danh sách hàng đợi bệnh nhân đang chờ tại phòng khám (Real-time).
* `POST /api/v1/doctor/examination/start` - Bấm khám bệnh nhân (Chuyển trạng thái sang `IN_PROGRESS`).
* `GET /api/v1/icd10/search?keyword={text}` - Tìm kiếm thông minh mã bệnh ICD-10.
* `POST /api/v1/doctor/prescription/save` - Lưu kết quả khám bệnh và đơn thuốc điện tử.

### 5.5. Phân hệ Dành cho Quản trị viên (Admin Portal)
* `POST /api/v1/admin/schedules/generate` - Tự động sinh hàng loạt các Slot trống cho bác sĩ dựa trên cấu hình ca trực tuần mới.
* `GET /api/v1/admin/analytics/revenue?startDate={date}&endDate={date}` - Lấy dữ liệu thống kê doanh thu vẽ biểu đồ.

---

## 6. HƯỚNG DẪN TRIỂN KHAI VÀ PHÁT TRIỂN (DEVELOPMENT GUIDE)

### Bước 1: Thiết lập Database & Viết Entity (Backend)
1. Tạo database MySQL, cấu hình file `application.yml` trong Spring Boot kết nối JPA.
2. Định nghĩa các Model Class ứng với các bảng trên. Đừng quên thêm thuộc tính `@Version private Integer version;` vào class `Slot` để kích hoạt khóa lạc quan tự động của Hibernate.

### Bước 2: Xây dựng tầng Bảo mật & API cơ bản
1. Cấu hình Spring Security lọc JWT. Chia rõ các AntMatchers: `/api/v1/admin/**` có quyền `hasRole('ADMIN')`, `/api/v1/doctor/**` có quyền `hasRole('DOCTOR')`.
2. Hoàn thành các API CRUD cơ bản (Danh mục thuốc, danh mục chuyên khoa, tài khoản người dùng) để làm sạch dữ liệu mồi.

### Bước 3: Hiện thực hóa Nghiệp vụ Đặt lịch & WebSocket
1. Viết API đặt lịch, sử dụng cơ chế `@Transactional` để đảm bảo khi xảy ra lỗi trong quá trình trừ slot/tạo appointment thì toàn bộ luồng dữ liệu sẽ được rollback.
2. Cấu hình `WebSocketMessageBrokerConfigurer`, định nghĩa endpoint kết nối `/ws`. Khi bác sĩ gọi số hoặc tiếp tân check-in, dùng `SimpMessagingTemplate` bắn bản tin về client.

### Bước 4: Xây dựng Giao diện ReactJS (Frontend)
1. Thiết lập router phân tách rõ ràng 3 phân vùng giao diện lớn: **Client Page** (Giao diện đặt lịch cho bệnh nhân), **Clinic Dashboard** (Màn hình gọi số của bác sĩ và quầy tiếp tân), **Admin Portal** (Biểu đồ, quản lý kho dược, phân ca trực).
2. Tích hợp thư viện biểu đồ như `Recharts` hoặc `Chart.js` vào trang Admin để hiển thị báo cáo một cách trực quan, chuyên nghiệp phục vụ việc chấm điểm đồ án tốt nghiệp.
