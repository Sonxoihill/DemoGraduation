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

    @Query("SELECT DISTINCT lo FROM LabOrder lo " +
            "LEFT JOIN FETCH lo.items item " +
            "LEFT JOIN FETCH item.labService " +
            "WHERE lo.appointment.id = :appointmentId " +
            "ORDER BY lo.createdAt DESC")
    List<LabOrder> findByAppointmentIdWithItems(@Param("appointmentId") Long appointmentId);

    List<LabOrder> findByStatusOrderByCreatedAtAsc(LabOrderStatus status);

    @Query("SELECT DISTINCT lo FROM LabOrder lo " +
            "JOIN FETCH lo.appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "JOIN FETCH lo.doctor d " +
            "JOIN FETCH d.user u " +
            "LEFT JOIN FETCH lo.items item " +
            "LEFT JOIN FETCH item.labService " +
            "WHERE lo.status = :status " +
            "ORDER BY lo.createdAt ASC")
    List<LabOrder> findByStatusWithDetails(@Param("status") LabOrderStatus status);

    @Query("SELECT DISTINCT lo FROM LabOrder lo " +
            "JOIN FETCH lo.appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "JOIN FETCH lo.doctor d " +
            "JOIN FETCH d.user u " +
            "LEFT JOIN FETCH lo.items item " +
            "LEFT JOIN FETCH item.labService " +
            "WHERE lo.status IN :statuses " +
            "ORDER BY lo.createdAt ASC")
    List<LabOrder> findByStatusInWithDetails(@Param("statuses") List<LabOrderStatus> statuses);

    @Query("SELECT DISTINCT lo FROM LabOrder lo " +
            "JOIN FETCH lo.appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "JOIN FETCH lo.doctor d " +
            "JOIN FETCH d.user u " +
            "LEFT JOIN FETCH lo.items item " +
            "LEFT JOIN FETCH item.labService " +
            "WHERE lo.id = :id")
    java.util.Optional<LabOrder> findByIdWithDetails(@Param("id") Long id);

    /**
     * Kiểm tra xem appointment có LabOrder nào chưa hoàn thành không.
     * Dùng để chặn bác sĩ kết thúc ca khám khi bệnh nhân vẫn đang chờ kết quả CLS.
     * Chỉ kiểm tra các trạng thái ĐANG HOẠT ĐỘNG: PENDING_LAB, IN_PROGRESS, PAID
     * Bỏ qua trạng thái legacy ORDERED và AWAITING_PAYMENT (không còn được sử dụng).
     */
    @Query("SELECT COUNT(lo) > 0 FROM LabOrder lo " +
            "WHERE lo.appointment.id = :appointmentId " +
            "AND lo.status IN (com.example.demograduation.enums.LabOrderStatus.PENDING_LAB, " +
            "com.example.demograduation.enums.LabOrderStatus.IN_PROGRESS, " +
            "com.example.demograduation.enums.LabOrderStatus.PAID)")
    boolean existsIncompleteLabOrders(@Param("appointmentId") Long appointmentId);
}
