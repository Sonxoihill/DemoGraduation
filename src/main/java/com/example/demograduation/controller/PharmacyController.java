package com.example.demograduation.controller;

import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.PrescriptionItem;
import com.example.demograduation.service.PharmacyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pharmacist")
@RequiredArgsConstructor
public class PharmacyController {

    private final PharmacyService pharmacyService;

    @GetMapping("/prescriptions/pending")
    public ResponseEntity<ApiResponse<List<MedicalRecord>>> getPendingPrescriptions() {
        List<MedicalRecord> records = pharmacyService.getPendingPrescriptions();
        return ResponseEntity.ok(ApiResponse.success("Đơn thuốc chờ phát", records));
    }

    @GetMapping("/prescriptions/{medicalRecordId}/details")
    public ResponseEntity<ApiResponse<List<PrescriptionItem>>> getPrescriptionDetails(
            @PathVariable Long medicalRecordId) {
        List<PrescriptionItem> items = pharmacyService.getPrescriptionDetails(medicalRecordId);
        return ResponseEntity.ok(ApiResponse.success("Chi tiết đơn thuốc", items));
    }

    @PostMapping("/prescriptions/{medicalRecordId}/dispense")
    public ResponseEntity<ApiResponse<Void>> dispenseMedication(
            @PathVariable Long medicalRecordId) {
        pharmacyService.dispenseMedication(medicalRecordId);
        return ResponseEntity.ok(ApiResponse.success("Phát thuốc thành công"));
    }
}
