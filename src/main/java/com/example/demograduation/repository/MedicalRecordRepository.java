package com.example.demograduation.repository;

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

    @Query("SELECT mr.icd10Disease.code, mr.icd10Disease.nameVi, COUNT(mr) as cnt " +
            "FROM MedicalRecord mr " +
            "WHERE mr.appointment.slot.date BETWEEN :startDate AND :endDate " +
            "AND mr.icd10Disease IS NOT NULL " +
            "GROUP BY mr.icd10Disease.code, mr.icd10Disease.nameVi " +
            "ORDER BY cnt DESC")
    List<Object[]> topIcd10Diagnoses(@Param("startDate") LocalDate startDate,
                                      @Param("endDate") LocalDate endDate);
}
