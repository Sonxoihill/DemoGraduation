package com.example.demograduation.controller;

import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.Department;
import com.example.demograduation.entity.Doctor;
import com.example.demograduation.entity.Icd10Disease;
import com.example.demograduation.entity.Slot;
import com.example.demograduation.repository.DepartmentRepository;
import com.example.demograduation.repository.DoctorRepository;
import com.example.demograduation.repository.Icd10DiseaseRepository;
import com.example.demograduation.service.SlotService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * API Public - Không cần xác thực
 * Dùng cho tìm kiếm chuyên khoa, bác sĩ, slot khả dụng, và tra cứu ICD-10
 */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class PublicController {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final SlotService slotService;
    private final Icd10DiseaseRepository icd10DiseaseRepository;

    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<Department>>> getDepartments() {
        List<Department> departments = departmentRepository.findAll();
        return ResponseEntity.ok(ApiResponse.success("Danh sách chuyên khoa", departments));
    }

    @GetMapping("/doctors")
    public ResponseEntity<ApiResponse<List<Doctor>>> getDoctors(
            @RequestParam(required = false) Integer departmentId) {
        List<Doctor> doctors;
        if (departmentId != null) {
            doctors = doctorRepository.findByDepartmentId(departmentId);
        } else {
            doctors = doctorRepository.findAll();
        }
        return ResponseEntity.ok(ApiResponse.success("Danh sách bác sĩ", doctors));
    }

    @GetMapping("/slots")
    public ResponseEntity<ApiResponse<List<Slot>>> getAvailableSlots(
            @RequestParam Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<Slot> slots = slotService.getAvailableSlots(doctorId, date);
        return ResponseEntity.ok(ApiResponse.success("Danh sách slot trống", slots));
    }

    @GetMapping("/icd10/search")
    public ResponseEntity<ApiResponse<List<Icd10Disease>>> searchIcd10(
            @RequestParam String keyword) {
        List<Icd10Disease> results = icd10DiseaseRepository.searchByKeyword(keyword);
        return ResponseEntity.ok(ApiResponse.success("Kết quả tìm kiếm ICD-10", results));
    }
}
