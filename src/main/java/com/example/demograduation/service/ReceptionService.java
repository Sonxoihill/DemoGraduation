package com.example.demograduation.service;

import com.example.demograduation.dto.request.VitalSignRequest;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.VitalSign;

public interface ReceptionService {

    /**
     * Check-in bệnh nhân bằng mã QR hoặc SĐT
     */
    Appointment checkIn(String appointmentCode);

    /**
     * Lưu chỉ số sinh tồn
     */
    VitalSign saveVitalSigns(VitalSignRequest request);

    /**
     * Tìm lịch hẹn theo SĐT bệnh nhân
     */
    Appointment findAppointmentByPhone(String phone);
}
