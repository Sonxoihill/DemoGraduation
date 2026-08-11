package com.example.demograduation.controller;

import com.example.demograduation.dto.request.VitalSignRequest;
import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.VitalSign;
import com.example.demograduation.service.ReceptionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reception")
@RequiredArgsConstructor
public class ReceptionController {

    private final ReceptionService receptionService;

    /**
     * Check-in bằng mã QR (appointment code)
     */
    @PostMapping("/check-in")
    public ResponseEntity<ApiResponse<Appointment>> checkIn(@RequestParam String appointmentCode) {
        Appointment appointment = receptionService.checkIn(appointmentCode);
        return ResponseEntity.ok(ApiResponse.success(
                "Check-in thành công. Số thứ tự: " + appointment.getQueueNumber(),
                appointment
        ));
    }

    /**
     * Tra cứu lịch hẹn bằng SĐT (hôm nay, trạng thái CONFIRMED)
     */
    @GetMapping("/lookup-by-phone")
    public ResponseEntity<ApiResponse<Appointment>> lookupByPhone(@RequestParam String phone) {
        Appointment appointment = receptionService.findAppointmentByPhone(phone);
        return ResponseEntity.ok(ApiResponse.success("Tìm thấy lịch hẹn", appointment));
    }

    /**
     * Lưu chỉ số sinh tồn (chiều cao, cân nặng, huyết áp, nhịp tim)
     */
    @PostMapping("/vital-signs")
    public ResponseEntity<ApiResponse<VitalSign>> saveVitalSigns(
            @Valid @RequestBody VitalSignRequest request) {
        VitalSign vitalSign = receptionService.saveVitalSigns(request);
        return ResponseEntity.ok(ApiResponse.success("Lưu chỉ số sinh tồn thành công", vitalSign));
    }
}
