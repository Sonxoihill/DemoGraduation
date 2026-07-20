package com.example.demograduation.repository;

import com.example.demograduation.entity.Slot;
import com.example.demograduation.enums.SlotStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface SlotRepository extends JpaRepository<Slot, Long> {

    List<Slot> findByDoctorIdAndDateAndStatus(Long doctorId, LocalDate date, SlotStatus status);

    List<Slot> findByDoctorIdAndDate(Long doctorId, LocalDate date);

    List<Slot> findByDoctorIdAndDateBetween(Long doctorId, LocalDate startDate, LocalDate endDate);
}
