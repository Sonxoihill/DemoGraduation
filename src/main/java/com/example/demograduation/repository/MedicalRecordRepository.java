package com.example.demograduation.repository;

import com.example.demograduation.entity.Invoice;
import com.example.demograduation.entity.MedicalRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MedicalRecordRepository extends JpaRepository<MedicalRecord, Long> {

    Optional<MedicalRecord> findByAppointmentId(Long appointmentId);

    @Query("SELECT mr FROM MedicalRecord mr " +
            "JOIN mr.appointment a " +
            "WHERE a.patientProfile.id = :patientProfileId " +
            "ORDER BY mr.createdAt DESC")
    List<MedicalRecord> findByPatientProfileId(@Param("patientProfileId") Long patientProfileId);

    @Query("SELECT mr FROM MedicalRecord mr " +
            "JOIN mr.appointment a " +
            "WHERE a.patientProfile.user.id = :userId " +
            "ORDER BY mr.createdAt DESC")
    List<MedicalRecord> findByPatientUserId(@Param("userId") Long userId);

    @Query("SELECT mr.icd10Disease.code, mr.icd10Disease.nameVi, COUNT(mr) as cnt " +
            "FROM MedicalRecord mr " +
            "WHERE mr.appointment.slot.date BETWEEN :startDate AND :endDate " +
            "AND mr.icd10Disease IS NOT NULL " +
            "GROUP BY mr.icd10Disease.code, mr.icd10Disease.nameVi " +
            "ORDER BY cnt DESC")
    List<Object[]> topIcd10Diagnoses(@Param("startDate") LocalDate startDate,
                                      @Param("endDate") LocalDate endDate);

    /**
     * Danh sách bệnh án có đơn thuốc chưa phát của ca khám đã hoàn tất (COMPLETED).
     * Phục vụ dược sĩ kiểm tra, chuẩn bị thuốc và phát thuốc.
     */
    @Query("SELECT DISTINCT mr FROM MedicalRecord mr " +
            "JOIN FETCH mr.appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "JOIN FETCH a.slot s " +
            "JOIN FETCH s.doctor d " +
            "JOIN FETCH d.user u " +
            "LEFT JOIN FETCH mr.icd10Disease " +
            "JOIN mr.prescriptionItems pi " +
            "WHERE a.status = 'COMPLETED' AND pi.dispensed = false " +
            "ORDER BY mr.createdAt ASC")
    List<MedicalRecord> findPendingPrescriptions();
}
