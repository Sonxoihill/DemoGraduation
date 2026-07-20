package com.example.demograduation.repository;

import com.example.demograduation.entity.Appointment;
import com.example.demograduation.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByPatientProfileUserIdOrderByBookingTimeDesc(Long userId);

    List<Appointment> findByPatientProfileIdOrderByBookingTimeDesc(Long profileId);

    Optional<Appointment> findByAppointmentCode(String appointmentCode);

    List<Appointment> findByStatusAndBookingTimeBefore(AppointmentStatus status, LocalDateTime cutoffTime);

    List<Appointment> findBySlotDoctorIdAndStatusOrderByQueueNumberAsc(Long doctorId, AppointmentStatus status);
}
