package com.example.demograduation.repository;

import com.example.demograduation.entity.LabService;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LabServiceRepository extends JpaRepository<LabService, Long> {

    List<LabService> findByIsActiveTrueOrderByNameAsc();

    List<LabService> findByCategoryAndIsActiveTrueOrderByNameAsc(String category);
}
