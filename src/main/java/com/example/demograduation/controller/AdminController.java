package com.example.demograduation.controller;

import com.example.demograduation.dto.request.GenerateSlotsRequest;
import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.entity.Slot;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.service.AnalyticsService;
import com.example.demograduation.service.SlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final SlotService slotService;
    private final MedicationRepository medicationRepository;
    private final AnalyticsService analyticsService;

    @PostMapping("/schedules/generate")
    public ResponseEntity<ApiResponse<List<Slot>>> generateSlots(
            @Valid @RequestBody GenerateSlotsRequest request) {
        List<Slot> slots = slotService.generateSlots(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Đã tạo " + slots.size() + " slot thành công", slots));
    }

    @GetMapping("/medications")
    public ResponseEntity<ApiResponse<List<Medication>>> getAllMedications() {
        List<Medication> medications = medicationRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Danh sách thuốc", medications));
    }

    @PostMapping("/medications")
    public ResponseEntity<ApiResponse<Medication>> createMedication(@RequestBody Medication medication) {
        Medication saved = medicationRepository.save(medication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Thêm thuốc thành công", saved));
    }

    @PutMapping("/medications/{id}")
    public ResponseEntity<ApiResponse<Medication>> updateMedication(
            @PathVariable Long id, @RequestBody Medication medication) {
        medication.setId(id);
        Medication saved = medicationRepository.save(medication);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thuốc thành công", saved));
    }

    @GetMapping("/medications/low-stock")
    public ResponseEntity<ApiResponse<List<Medication>>> getLowStockMedications() {
        List<Medication> medications = medicationRepository.findAll().stream()
                .filter(m -> m.getMinThreshold() != null && m.getStockQuantity() <= m.getMinThreshold())
                .toList();
        return ResponseEntity.ok(ApiResponse.success("Thuốc sắp hết", medications));
    }

    @GetMapping("/medications/expiring-soon")
    public ResponseEntity<ApiResponse<List<Medication>>> getExpiringSoonMedications() {
        LocalDate threeMonthsFromNow = LocalDate.now().plusMonths(3);
        List<Medication> medications = medicationRepository.findByExpirationDateBefore(threeMonthsFromNow);
        return ResponseEntity.ok(ApiResponse.success("Thuốc sắp hết hạn (< 3 tháng)", medications));
    }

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
}
