package com.example.demograduation.service;

import com.example.demograduation.dto.request.BookingRequest;
import com.example.demograduation.entity.Appointment;

import java.util.List;

public interface BookingService {

    /**
     * Đặt lịch khám - xử lý concurrency bằng Optimistic Locking
     */
    Appointment bookAppointment(Long userId, BookingRequest request);

    /**
     * Xác nhận thanh toán thành công (gọi sau khi VNPay callback)
     */
    Appointment confirmPayment(String appointmentCode);

    /**
     * Hủy lịch hẹn
     */
    void cancelAppointment(Long appointmentId, Long userId);

    /**
     * Lấy lịch sử đặt khám của user
     */
    List<Appointment> getAppointmentsByUser(Long userId);

    /**
     * Tìm lịch hẹn theo mã (dùng cho check-in QR)
     */
    Appointment findByAppointmentCode(String appointmentCode);
}
