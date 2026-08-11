package com.example.demograduation.service;

public interface EmailService {

    void sendBookingConfirmation(String toEmail, String patientName,
                                 String appointmentCode, String doctorName,
                                 String department, String dateTime,
                                 byte[] qrCodeImage);
}
