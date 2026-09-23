package com.example.demograduation.controller;

import com.example.demograduation.dto.request.*;
import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.*;
import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.DoctorRepository;
import com.example.demograduation.repository.LabServiceRepository;
import com.example.demograduation.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final SlotService slotService;
    private final MedicationService medicationService;
    private final UserService userService;
    private final DepartmentService departmentService;
    private final AnalyticsService analyticsService;
    private final PaymentConfigService paymentConfigService;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final StockImportService stockImportService;
    private final LabServiceRepository labServiceRepository;

    // ===================== SCHEDULE MANAGEMENT =====================
    @PostMapping("/schedules/generate")
    public ResponseEntity<ApiResponse<List<Slot>>> generateSlots(
            @Valid @RequestBody GenerateSlotsRequest request) {
        List<Slot> slots = slotService.generateSlots(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Đã tạo " + slots.size() + " slot thành công", slots));
    }

    // ===================== MEDICATION MANAGEMENT =====================
    @GetMapping("/medications")
    public ResponseEntity<ApiResponse<List<Medication>>> getAllMedications() {
        List<Medication> medications = medicationService.getAllMedications();
        return ResponseEntity.ok(ApiResponse.success("Danh sách thuốc", medications));
    }

    @PostMapping("/medications")
    public ResponseEntity<ApiResponse<Medication>> createMedication(
            @Valid @RequestBody MedicationRequest request) {
        Medication saved = medicationService.createMedication(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Thêm thuốc thành công", saved));
    }

    @PutMapping("/medications/{id}")
    public ResponseEntity<ApiResponse<Medication>> updateMedication(
            @PathVariable Long id,
            @Valid @RequestBody MedicationRequest request) {
        Medication saved = medicationService.updateMedication(id, request);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thuốc thành công", saved));
    }

    @DeleteMapping("/medications/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMedication(@PathVariable Long id) {
        medicationService.deleteMedication(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa thuốc thành công"));
    }

    @GetMapping("/medications/low-stock")
    public ResponseEntity<ApiResponse<List<Medication>>> getLowStockMedications() {
        List<Medication> medications = medicationService.getLowStockMedications();
        return ResponseEntity.ok(ApiResponse.success("Thuốc sắp hết", medications));
    }

    @GetMapping("/medications/expiring-soon")
    public ResponseEntity<ApiResponse<List<Medication>>> getExpiringSoonMedications() {
        List<Medication> medications = medicationService.getExpiringSoonMedications();
        return ResponseEntity.ok(ApiResponse.success("Thuốc sắp hết hạn (< 3 tháng)", medications));
    }

    // ===================== USER MANAGEMENT =====================
    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllUsers() {
        List<Map<String, Object>> result = userService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success("Danh sách người dùng", result));
    }

    @PostMapping("/users")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createUser(
            @Valid @RequestBody CreateUserRequest request) {
        Map<String, Object> result = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Tạo tài khoản thành công", result));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<Void>> toggleUserStatus(@PathVariable Long id) {
        User user = userService.toggleUserStatus(id);
        return ResponseEntity.ok(ApiResponse.success(
                "Đã " + (user.getStatus() == com.example.demograduation.enums.UserStatus.LOCKED ? "khóa" : "mở khóa") + " tài khoản: " + user.getUsername()));
    }

    @PutMapping("/users/{id}/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @PathVariable Long id,
            @Valid @RequestBody ResetPasswordRequest request) {
        userService.resetPassword(id, request);
        return ResponseEntity.ok(ApiResponse.success("Đặt lại mật khẩu thành công"));
    }

    // ===================== DEPARTMENT MANAGEMENT =====================
    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<Department>>> getAllDepartments() {
        List<Department> departments = departmentService.getAllDepartments();
        return ResponseEntity.ok(ApiResponse.success("Danh sách chuyên khoa", departments));
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiResponse<Department>> createDepartment(@RequestBody Department department) {
        Department saved = departmentService.createDepartment(department);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Thêm chuyên khoa thành công", saved));
    }

    @PutMapping("/departments/{id}")
    public ResponseEntity<ApiResponse<Department>> updateDepartment(
            @PathVariable Integer id, @RequestBody Department department) {
        Department saved = departmentService.updateDepartment(id, department);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật chuyên khoa thành công", saved));
    }

    @DeleteMapping("/departments/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteDepartment(@PathVariable Integer id) {
        departmentService.deleteDepartment(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa chuyên khoa thành công"));
    }

    // ===================== ANALYTICS =====================
    @GetMapping("/analytics/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> summary = analyticsService.getDashboardSummary(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Tổng quan dashboard", summary));
    }

    @GetMapping("/analytics/revenue")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDailyRevenue(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> data = analyticsService.getDailyRevenue(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Doanh thu theo ngày", data));
    }

    @GetMapping("/analytics/revenue-by-doctor")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRevenueByDoctor(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> data = analyticsService.getRevenueByDoctor(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Doanh thu theo bác sĩ (KPI)", data));
    }

    @GetMapping("/analytics/by-department")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatsByDepartment(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> data = analyticsService.getStatsByDepartment(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Thống kê theo chuyên khoa", data));
    }

    @GetMapping("/analytics/appointment-status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAppointmentStatusStats(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> data = analyticsService.getAppointmentStatusStats(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Thống kê trạng thái lịch hẹn", data));
    }

    @GetMapping("/analytics/top-icd10")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getTopIcd10Diagnoses(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        Map<String, Object> data = analyticsService.getTopIcd10Diagnoses(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Top 10 mã bệnh ICD-10", data));
    }

    // ===================== DOCTOR SHIFTS & DAILY REVENUE =====================
    @GetMapping("/doctor-shifts")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDoctorShifts(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) Integer departmentId,
            @RequestParam(required = false) String status) {

        LocalDate queryDate = (date != null) ? date : LocalDate.now();

        List<Appointment> allDayAppointments = (doctorId != null)
                ? appointmentRepository.findDayShiftsByDoctorWithDetails(queryDate, doctorId)
                : appointmentRepository.findDayShiftsWithDetails(queryDate);

        // Filter by department if requested
        if (departmentId != null) {
            allDayAppointments = allDayAppointments.stream()
                    .filter(a -> a.getSlot().getDoctor().getDepartment().getId().equals(departmentId))
                    .toList();
        }

        // Filter by status if requested
        if (status != null && !status.trim().isEmpty() && !status.equalsIgnoreCase("ALL")) {
            allDayAppointments = allDayAppointments.stream()
                    .filter(a -> a.getStatus().name().equalsIgnoreCase(status.trim()))
                    .toList();
        }

        // Aggregate statistics
        int total = allDayAppointments.size();
        long completedCount = allDayAppointments.stream()
                .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.COMPLETED)
                .count();
        long inProgressCount = allDayAppointments.stream()
                .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.IN_PROGRESS)
                .count();
        long checkedInCount = allDayAppointments.stream()
                .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.CHECKED_IN)
                .count();
        long confirmedCount = allDayAppointments.stream()
                .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.CONFIRMED)
                .count();
        long pendingCount = allDayAppointments.stream()
                .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.PENDING_PAYMENT)
                .count();
        long cancelledCount = allDayAppointments.stream()
                .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.CANCELLED)
                .count();

        java.math.BigDecimal totalRevenue = allDayAppointments.stream()
                .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.COMPLETED
                        || a.getStatus() == com.example.demograduation.enums.AppointmentStatus.CONFIRMED
                        || a.getStatus() == com.example.demograduation.enums.AppointmentStatus.CHECKED_IN
                        || a.getStatus() == com.example.demograduation.enums.AppointmentStatus.IN_PROGRESS)
                .map(a -> a.getSlot().getDoctor().getConsultationFee() != null 
                        ? a.getSlot().getDoctor().getConsultationFee() : java.math.BigDecimal.ZERO)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);

        // Group by doctor
        Map<Long, List<Appointment>> byDoctor = allDayAppointments.stream()
                .collect(Collectors.groupingBy(a -> a.getSlot().getDoctor().getId()));

        List<Map<String, Object>> doctorBreakdown = new ArrayList<>();
        List<Doctor> allDoctors = doctorRepository.findAll();
        for (Doctor doc : allDoctors) {
            List<Appointment> docAppts = byDoctor.getOrDefault(doc.getId(), Collections.emptyList());
            long docCompleted = docAppts.stream()
                    .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.COMPLETED)
                    .count();
            long docActive = docAppts.stream()
                    .filter(a -> a.getStatus() == com.example.demograduation.enums.AppointmentStatus.CONFIRMED
                            || a.getStatus() == com.example.demograduation.enums.AppointmentStatus.CHECKED_IN
                            || a.getStatus() == com.example.demograduation.enums.AppointmentStatus.IN_PROGRESS
                            || a.getStatus() == com.example.demograduation.enums.AppointmentStatus.COMPLETED)
                    .count();
            java.math.BigDecimal docRevenue = (doc.getConsultationFee() != null)
                    ? doc.getConsultationFee().multiply(java.math.BigDecimal.valueOf(docActive))
                    : java.math.BigDecimal.ZERO;

            Map<String, Object> docMap = new LinkedHashMap<>();
            docMap.put("doctorId", doc.getId());
            docMap.put("doctorName", doc.getUser().getFullName());
            docMap.put("doctorTitle", doc.getTitle());
            docMap.put("departmentName", doc.getDepartment().getName());
            docMap.put("consultationFee", doc.getConsultationFee());
            docMap.put("totalAppointments", docAppts.size());
            docMap.put("completedAppointments", docCompleted);
            docMap.put("revenue", docRevenue);
            doctorBreakdown.add(docMap);
        }

        // Format detailed appointment records
        List<Map<String, Object>> appointmentItems = allDayAppointments.stream().map(a -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", a.getId());
            item.put("appointmentCode", a.getAppointmentCode());
            item.put("queueNumber", a.getQueueNumber());
            item.put("status", a.getStatus().name());
            item.put("bookingTime", a.getBookingTime());
            item.put("symptoms", a.getSymptoms());
            item.put("patientName", a.getPatientProfile().getFullName());
            item.put("patientPhone", a.getPatientProfile().getPhoneNumber());
            item.put("doctorId", a.getSlot().getDoctor().getId());
            item.put("doctorName", a.getSlot().getDoctor().getUser().getFullName());
            item.put("doctorTitle", a.getSlot().getDoctor().getTitle());
            item.put("departmentName", a.getSlot().getDoctor().getDepartment().getName());
            item.put("date", a.getSlot().getDate().toString());
            item.put("startTime", a.getSlot().getStartTime().toString());
            item.put("endTime", a.getSlot().getEndTime().toString());
            item.put("consultationFee", a.getSlot().getDoctor().getConsultationFee());
            return item;
        }).collect(Collectors.toList());

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("date", queryDate.toString());
        summary.put("totalAppointments", total);
        summary.put("completedAppointments", completedCount);
        summary.put("inProgressAppointments", inProgressCount);
        summary.put("checkedInAppointments", checkedInCount);
        summary.put("confirmedAppointments", confirmedCount);
        summary.put("pendingPaymentAppointments", pendingCount);
        summary.put("cancelledAppointments", cancelledCount);
        summary.put("totalRevenue", totalRevenue);
        summary.put("doctorBreakdown", doctorBreakdown);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("date", queryDate.toString());
        response.put("summary", summary);
        response.put("appointments", appointmentItems);

        return ResponseEntity.ok(ApiResponse.success("Báo cáo ca khám và doanh thu trong ngày", response));
    }

    // ===================== PAYMENT CONFIGURATION =====================
    @GetMapping("/payment-config")
    public ResponseEntity<ApiResponse<PaymentConfig>> getPaymentConfig() {
        return ResponseEntity.ok(ApiResponse.success(
                "Cấu hình thanh toán VietQR", 
                paymentConfigService.getPaymentConfig()
        ));
    }

    @PutMapping("/payment-config")
    public ResponseEntity<ApiResponse<PaymentConfig>> updatePaymentConfig(
            @RequestBody PaymentConfig request) {
        PaymentConfig updated = paymentConfigService.updatePaymentConfig(request);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật cấu hình thanh toán thành công", updated));
    }

    // ===================== STOCK IMPORT =====================
    @PostMapping("/stock-imports")
    public ResponseEntity<ApiResponse<StockImport>> createStockImport(
            @Valid @RequestBody StockImportRequest request,
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            org.springframework.security.core.userdetails.UserDetails userDetails) {
        StockImport stockImport = stockImportService.createStockImport(
                request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Nhập kho thành công", stockImport));
    }

    @GetMapping("/stock-imports")
    public ResponseEntity<ApiResponse<List<StockImport>>> getAllStockImports() {
        List<StockImport> imports = stockImportService.getAllStockImports();
        return ResponseEntity.ok(ApiResponse.success("Danh sách phiếu nhập kho", imports));
    }

    @GetMapping("/stock-imports/{id}")
    public ResponseEntity<ApiResponse<StockImport>> getStockImportById(@PathVariable Long id) {
        StockImport stockImport = stockImportService.getStockImportById(id);
        return ResponseEntity.ok(ApiResponse.success("Chi tiết phiếu nhập kho", stockImport));
    }

    // ===================== LAB SERVICE MANAGEMENT =====================
    @GetMapping("/lab-services")
    public ResponseEntity<ApiResponse<List<LabService>>> getAllLabServices() {
        List<LabService> services = labServiceRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Danh sách dịch vụ CLS", services));
    }

    @PostMapping("/lab-services")
    public ResponseEntity<ApiResponse<LabService>> createLabService(
            @RequestBody LabService labService) {
        LabService saved = labServiceRepository.save(labService);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Thêm dịch vụ CLS thành công", saved));
    }

    @PutMapping("/lab-services/{id}")
    public ResponseEntity<ApiResponse<LabService>> updateLabService(
            @PathVariable Long id, @RequestBody LabService labService) {
        LabService existing = labServiceRepository.findById(id)
                .orElseThrow(() -> new com.example.demograduation.exception.ResourceNotFoundException(
                        "Dịch vụ CLS", "id", id));
        existing.setName(labService.getName());
        existing.setCategory(labService.getCategory());
        existing.setDescription(labService.getDescription());
        existing.setPrice(labService.getPrice());
        existing.setTurnAroundMinutes(labService.getTurnAroundMinutes());
        existing.setIsActive(labService.getIsActive());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật dịch vụ CLS thành công",
                labServiceRepository.save(existing)));
    }

    @DeleteMapping("/lab-services/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteLabService(@PathVariable Long id) {
        labServiceRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa dịch vụ CLS thành công"));
    }
}
