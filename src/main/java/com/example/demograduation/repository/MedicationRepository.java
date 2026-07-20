package com.example.demograduation.repository;

import com.example.demograduation.entity.Medication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MedicationRepository extends JpaRepository<Medication, Long> {

    List<Medication> findByNameContainingIgnoreCase(String keyword);

    List<Medication> findByStockQuantityLessThanEqual(Integer threshold);

    List<Medication> findByExpirationDateBefore(LocalDate date);
}
