package com.example.demograduation.service;

import com.example.demograduation.dto.request.BookingRequest;
import com.example.demograduation.entity.Appointment;

import java.util.List;

public interface BookingService {

    /**
     * Đặt lịch khám. Xác nhận ngay (CONFIRMED), gửi QR qua email.
     * Thanh toán xảy ra sau khi khám xong tại quầy thu ngân.
     */
    Appointment bookAppointment(Long userId, BookingRequest request);

    void cancelAppointment(Long appointmentId, Long userId);

    List<Appointment> getAppointmentsByUser(Long userId);

    Appointment findByAppointmentCode(String appointmentCode);
}
