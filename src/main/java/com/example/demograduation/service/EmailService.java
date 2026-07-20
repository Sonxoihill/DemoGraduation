package com.example.demograduation.service;

public interface EmailService {

    /**
     * Gửi email xác nhận đặt lịch kèm mã QR
     */
    void sendBookingConfirmation(String toEmail, String patientName,
                                 String appointmentCode, String doctorName,
                                 String department, String dateTime,
                                 byte[] qrCodeImage);
}
