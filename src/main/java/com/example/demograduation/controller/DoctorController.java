package com.example.demograduation.controller;

import com.example.demograduation.dto.request.ExaminationRequest;
import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.User;
import com.example.demograduation.entity.VitalSign;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.DoctorRepository;
import com.example.demograduation.repository.MedicalRecordRepository;
import com.example.demograduation.repository.UserRepository;
import com.example.demograduation.repository.VitalSignRepository;
import com.example.demograduation.service.DoctorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/doctor")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorService doctorService;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final VitalSignRepository vitalSignRepository;
    private final MedicalRecordRepository medicalRecordRepository;

    @GetMapping("/queue")
    public ResponseEntity<ApiResponse<List<Appointment>>> getQueue(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long doctorId = getDoctorId(userDetails);
        List<Appointment> queue = doctorService.getQueue(doctorId);
        return ResponseEntity.ok(ApiResponse.success("Hàng đợi bệnh nhân", queue));
    }

    @PostMapping("/examination/start")
    public ResponseEntity<ApiResponse<Appointment>> startExamination(
            @RequestParam Long appointmentId,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        Appointment appointment = doctorService.startExamination(appointmentId, userId);
        return ResponseEntity.ok(ApiResponse.success("Bắt đầu khám bệnh", appointment));
    }

    @PostMapping("/prescription/save")
    public ResponseEntity<ApiResponse<MedicalRecord>> saveExamination(
            @Valid @RequestBody ExaminationRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        MedicalRecord record = doctorService.saveExamination(request, userId);
        return ResponseEntity.ok(ApiResponse.success("Lưu kết quả khám bệnh thành công", record));
    }

    @PostMapping("/call-next")
    public ResponseEntity<ApiResponse<Appointment>> callNextPatient(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        Appointment appointment = doctorService.callNextPatient(userId);
        return ResponseEntity.ok(ApiResponse.success(
                "Đã gọi bệnh nhân: " + appointment.getPatientProfile().getFullName(),
                appointment
        ));
    }

    @GetMapping("/vital-signs/{appointmentId}")
    public ResponseEntity<ApiResponse<VitalSign>> getVitalSigns(
            @PathVariable Long appointmentId) {
        VitalSign vitalSign = vitalSignRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Chỉ số sinh tồn", "appointmentId", appointmentId));
        return ResponseEntity.ok(ApiResponse.success("Chỉ số sinh tồn", vitalSign));
    }

    @GetMapping("/patient-history/{patientProfileId}")
    public ResponseEntity<ApiResponse<List<MedicalRecord>>> getPatientHistory(
            @PathVariable Long patientProfileId) {
        List<MedicalRecord> history = medicalRecordRepository.findByPatientProfileId(patientProfileId);
        return ResponseEntity.ok(ApiResponse.success("Lịch sử y tế bệnh nhân", history));
    }

    private Long getUserId(UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "username", userDetails.getUsername()));
        return user.getId();
    }

    private Long getDoctorId(UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        return doctorRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Bác sĩ", "userId", userId))
                .getId();
    }
}
