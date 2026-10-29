package com.example.demograduation.repository;

import com.example.demograduation.entity.Appointment;
import com.example.demograduation.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByPatientProfileUserIdOrderByBookingTimeDesc(Long userId);

    List<Appointment> findByPatientProfileIdOrderByBookingTimeDesc(Long profileId);

    Optional<Appointment> findByAppointmentCode(String appointmentCode);

    /**
     * Tìm lịch hẹn no-show: trạng thái CONFIRMED nhưng ngày khám đã qua (< today),
     * tức là bệnh nhân không đến. Dùng bởi scheduler cuối ngày.
     */
    @Query("SELECT a FROM Appointment a " +
            "WHERE a.status = :status AND a.slot.date = :appointmentDate")
    List<Appointment> findNoShowAppointments(@Param("status") AppointmentStatus status,
                                             @Param("appointmentDate") LocalDate appointmentDate);

    @Query("SELECT a FROM Appointment a " +
            "JOIN FETCH a.slot s " +
            "JOIN FETCH s.doctor d " +
            "JOIN FETCH d.user u " +
            "JOIN FETCH d.department dept " +
            "JOIN FETCH a.patientProfile p " +
            "WHERE d.id = :doctorId AND a.status = :status AND s.date = :today " +
            "ORDER BY a.queueNumber ASC")
    List<Appointment> findQueueByDoctorAndStatus(@Param("doctorId") Long doctorId,
                                                  @Param("status") AppointmentStatus status,
                                                  @Param("today") LocalDate today);

    @Query("SELECT a FROM Appointment a " +
            "JOIN FETCH a.slot s " +
            "JOIN FETCH s.doctor d " +
            "JOIN FETCH d.user u " +
            "JOIN FETCH d.department dept " +
            "JOIN FETCH a.patientProfile p " +
            "WHERE d.id = :doctorId AND a.status IN :statuses AND s.date = :today " +
            "ORDER BY CASE WHEN a.status = 'IN_PROGRESS' THEN 0 ELSE 1 END, a.queueNumber ASC")
    List<Appointment> findQueueByDoctorAndStatuses(@Param("doctorId") Long doctorId,
                                                    @Param("statuses") List<AppointmentStatus> statuses,
                                                    @Param("today") LocalDate today);

    @Query("SELECT a FROM Appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "JOIN FETCH a.slot s " +
            "JOIN FETCH s.doctor d " +
            "JOIN FETCH d.user u " +
            "JOIN FETCH d.department dept " +
            "WHERE a.status = 'COMPLETED' " +
            "AND NOT EXISTS (SELECT 1 FROM Invoice inv WHERE inv.appointment.id = a.id) " +
            "ORDER BY a.bookingTime DESC")
    List<Appointment> findUnbilledCompletedAppointments();

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.slot.doctor.id = :doctorId " +
            "AND a.slot.date = :today " +
            "AND a.status IN ('CHECKED_IN', 'IN_PROGRESS', 'COMPLETED')")
    long countCheckedInTodayByDoctor(@Param("doctorId") Long doctorId,
                                     @Param("today") LocalDate today);

    @Query("SELECT COALESCE(MAX(a.queueNumber), 0) FROM Appointment a " +
            "WHERE a.slot.doctor.id = :doctorId AND a.slot.date = :today")
    int findMaxQueueNumberTodayByDoctor(@Param("doctorId") Long doctorId,
                                        @Param("today") LocalDate today);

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

    @Query("SELECT a FROM Appointment a " +
            "JOIN FETCH a.slot s " +
            "JOIN FETCH s.doctor d " +
            "JOIN FETCH d.user u " +
            "JOIN FETCH d.department dept " +
            "JOIN FETCH a.patientProfile p " +
            "WHERE s.date = :date " +
            "ORDER BY s.startTime ASC, a.queueNumber ASC")
    List<Appointment> findDayShiftsWithDetails(@Param("date") LocalDate date);

    @Query("SELECT a FROM Appointment a " +
            "JOIN FETCH a.slot s " +
            "JOIN FETCH s.doctor d " +
            "JOIN FETCH d.user u " +
            "JOIN FETCH d.department dept " +
            "JOIN FETCH a.patientProfile p " +
            "WHERE s.date = :date AND d.id = :doctorId " +
            "ORDER BY s.startTime ASC, a.queueNumber ASC")
    List<Appointment> findDayShiftsByDoctorWithDetails(@Param("date") LocalDate date,
                                                       @Param("doctorId") Long doctorId);
}

