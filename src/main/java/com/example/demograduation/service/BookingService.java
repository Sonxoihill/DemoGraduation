package com.example.demograduation.service;

import com.example.demograduation.dto.request.BookingRequest;
import com.example.demograduation.entity.Appointment;

import java.util.List;

public interface BookingService {

    Appointment bookAppointment(Long userId, BookingRequest request);

    Appointment confirmPayment(String appointmentCode);

    void cancelAppointment(Long appointmentId, Long userId);

    List<Appointment> getAppointmentsByUser(Long userId);

    Appointment findByAppointmentCode(String appointmentCode);
}
