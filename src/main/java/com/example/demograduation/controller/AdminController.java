package com.example.demograduation.controller;

import com.example.demograduation.dto.request.GenerateSlotsRequest;
import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.entity.Slot;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.service.SlotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final SlotService slotService;
    private final MedicationRepository medicationRepository;

    // ==================== Quản lý Slot ====================

    @PostMapping("/schedules/generate")
    public ResponseEntity<ApiResponse<List<Slot>>> generateSlots(
            @Valid @RequestBody GenerateSlotsRequest request) {
        List<Slot> slots = slotService.generateSlots(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        "Đã tạo " + slots.size() + " slot thành công", slots));
    }

    // ==================== Quản lý Kho thuốc ====================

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

    // ==================== Cảnh báo kho ====================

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
}
