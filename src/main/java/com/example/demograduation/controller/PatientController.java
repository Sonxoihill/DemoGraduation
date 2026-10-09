package com.example.demograduation.controller;

import com.example.demograduation.dto.request.PatientProfileRequest;
import com.example.demograduation.dto.request.BookingRequest;
import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.PatientProfile;
import com.example.demograduation.entity.User;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.MedicalRecordRepository;
import com.example.demograduation.repository.UserRepository;
import com.example.demograduation.service.BookingService;
import com.example.demograduation.service.PatientProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/patient")
@RequiredArgsConstructor
public class PatientController {

    private final PatientProfileService profileService;
    private final BookingService bookingService;
    private final UserRepository userRepository;
    private final MedicalRecordRepository medicalRecordRepository;

    @PostMapping("/profiles")
    public ResponseEntity<ApiResponse<PatientProfile>> createProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody PatientProfileRequest request) {
        Long userId = getUserId(userDetails);
        PatientProfile profile = profileService.createProfile(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Tạo hồ sơ thành công", profile));
    }

    @GetMapping("/profiles")
    public ResponseEntity<ApiResponse<List<PatientProfile>>> getProfiles(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        List<PatientProfile> profiles = profileService.getProfilesByUser(userId);
        return ResponseEntity.ok(ApiResponse.success("Danh sách hồ sơ", profiles));
    }

    @PutMapping("/profiles/{id}")
    public ResponseEntity<ApiResponse<PatientProfile>> updateProfile(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody PatientProfileRequest request) {
        Long userId = getUserId(userDetails);
        PatientProfile profile = profileService.updateProfile(id, userId, request);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật hồ sơ thành công", profile));
    }

    @DeleteMapping("/profiles/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProfile(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        profileService.deleteProfile(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Xóa hồ sơ thành công"));
    }

    @PostMapping("/appointments/book")
    public ResponseEntity<ApiResponse<Appointment>> bookAppointment(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody BookingRequest request) {
        Long userId = getUserId(userDetails);
        Appointment appointment = bookingService.bookAppointment(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đặt lịch khám thành công! Mã QR xác nhận đã được gửi qua email. Thanh toán sẽ được thực hiện tại quầy sau khi khám xong.", appointment));
    }

    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<Appointment>>> getAppointments(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        List<Appointment> appointments = bookingService.getAppointmentsByUser(userId);
        return ResponseEntity.ok(ApiResponse.success("Lịch sử đặt khám", appointments));
    }

    @PostMapping("/appointments/{id}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelAppointment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        bookingService.cancelAppointment(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Hủy lịch hẹn thành công"));
    }

    @GetMapping("/medical-history")
    public ResponseEntity<ApiResponse<List<MedicalRecord>>> getMedicalHistory(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        List<MedicalRecord> records = medicalRecordRepository.findByPatientUserId(userId);
        return ResponseEntity.ok(ApiResponse.success("Lịch sử bệnh án", records));
    }

    @GetMapping("/appointments/{appointmentId}/medical-record")
    public ResponseEntity<ApiResponse<MedicalRecord>> getAppointmentMedicalRecord(
            @PathVariable Long appointmentId,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        MedicalRecord record = medicalRecordRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Bệnh án", "appointmentId", appointmentId));

        if (!record.getAppointment().getPatientProfile().getUser().getId().equals(userId)) {
            throw new com.example.demograduation.exception.BadRequestException("Bạn không có quyền truy cập bệnh án này");
        }

        return ResponseEntity.ok(ApiResponse.success("Kết quả khám bệnh", record));
    }

    private Long getUserId(UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "username", userDetails.getUsername()));
        return user.getId();
    }
}
