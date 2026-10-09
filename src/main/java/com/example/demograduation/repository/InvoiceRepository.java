package com.example.demograduation.repository;

import com.example.demograduation.entity.Invoice;
import com.example.demograduation.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    Optional<Invoice> findByInvoiceCode(String invoiceCode);

    Optional<Invoice> findByAppointmentId(Long appointmentId);

    List<Invoice> findByStatusOrderByCreatedAtAsc(InvoiceStatus status);

    @Query("SELECT DISTINCT i FROM Invoice i " +
            "JOIN FETCH i.appointment a " +
            "JOIN FETCH a.patientProfile pp " +
            "LEFT JOIN FETCH i.items item " +
            "WHERE i.status = :status " +
            "ORDER BY i.createdAt ASC")
    List<Invoice> findByStatusWithDetails(@Param("status") InvoiceStatus status);

    @Query("SELECT i FROM Invoice i " +
            "WHERE i.status = 'PAID' " +
            "AND CAST(i.paidAt AS localdate) BETWEEN :startDate AND :endDate")
    List<Invoice> findPaidBetweenDates(@Param("startDate") LocalDate startDate,
                                       @Param("endDate") LocalDate endDate);
}
