package com.example.demograduation.repository;

import com.example.demograduation.entity.PatientProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PatientProfileRepository extends JpaRepository<PatientProfile, Long> {

    List<PatientProfile> findByUserId(Long userId);

    long countByUserId(Long userId);
}
