package com.example.demograduation.repository;

import com.example.demograduation.entity.Appointment;
import com.example.demograduation.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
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

    @Query("SELECT a FROM Appointment a WHERE a.patientProfile.phoneNumber = :phone " +
            "AND a.slot.date = :today AND a.status = 'CONFIRMED'")
    Optional<Appointment> findTodayConfirmedByPhone(@Param("phone") String phone,
                                                     @Param("today") LocalDate today);

    @Query("SELECT a.status, COUNT(a) FROM Appointment a " +
            "WHERE a.slot.date BETWEEN :startDate AND :endDate " +
            "GROUP BY a.status")
    List<Object[]> countByStatusBetweenDates(@Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate);


    @Query("SELECT a.slot.doctor.department.name, COUNT(a) FROM Appointment a " +
            "WHERE a.slot.date BETWEEN :startDate AND :endDate " +
            "AND a.status = 'COMPLETED' " +
            "GROUP BY a.slot.doctor.department.name")
    List<Object[]> countCompletedByDepartment(@Param("startDate") LocalDate startDate,
                                               @Param("endDate") LocalDate endDate);

    @Query("SELECT a.slot.doctor.user.fullName, a.slot.doctor.department.name, " +
            "COUNT(a), SUM(a.slot.doctor.consultationFee) FROM Appointment a " +
            "WHERE a.slot.date BETWEEN :startDate AND :endDate " +
            "AND a.status = 'COMPLETED' " +
            "GROUP BY a.slot.doctor.id, a.slot.doctor.user.fullName, a.slot.doctor.department.name")
    List<Object[]> revenueByDoctor(@Param("startDate") LocalDate startDate,
                                    @Param("endDate") LocalDate endDate);

    @Query("SELECT a.slot.date, COUNT(a), SUM(a.slot.doctor.consultationFee) FROM Appointment a " +
            "WHERE a.slot.date BETWEEN :startDate AND :endDate " +
            "AND a.status = 'COMPLETED' " +
            "GROUP BY a.slot.date ORDER BY a.slot.date")
    List<Object[]> dailyRevenue(@Param("startDate") LocalDate startDate,
                                 @Param("endDate") LocalDate endDate);
}

