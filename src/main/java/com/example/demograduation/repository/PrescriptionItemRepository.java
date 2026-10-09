package com.example.demograduation.repository;

import com.example.demograduation.entity.PrescriptionItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionItemRepository extends JpaRepository<PrescriptionItem, Long> {

    @Query("SELECT pi FROM PrescriptionItem pi " +
            "JOIN FETCH pi.medication " +
            "WHERE pi.medicalRecord.id = :medicalRecordId")
    List<PrescriptionItem> findByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    List<PrescriptionItem> findByDispensedFalse();
}
