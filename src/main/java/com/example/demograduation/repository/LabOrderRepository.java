package com.example.demograduation.repository;

import com.example.demograduation.entity.LabOrder;
import com.example.demograduation.enums.LabOrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LabOrderRepository extends JpaRepository<LabOrder, Long> {

    List<LabOrder> findByAppointmentIdOrderByCreatedAtDesc(Long appointmentId);

    List<LabOrder> findByStatusOrderByCreatedAtAsc(LabOrderStatus status);

    @Query("SELECT lo FROM LabOrder lo " +
            "JOIN FETCH lo.appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "JOIN FETCH lo.doctor d " +
            "JOIN FETCH d.user u " +
            "WHERE lo.status = :status " +
            "ORDER BY lo.createdAt ASC")
    List<LabOrder> findByStatusWithDetails(@Param("status") LabOrderStatus status);

    @Query("SELECT lo FROM LabOrder lo " +
            "JOIN FETCH lo.appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "JOIN FETCH lo.doctor d " +
            "JOIN FETCH d.user u " +
            "WHERE lo.status IN :statuses " +
            "ORDER BY lo.createdAt ASC")
    List<LabOrder> findByStatusInWithDetails(@Param("statuses") List<LabOrderStatus> statuses);
}
