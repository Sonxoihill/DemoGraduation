package com.example.demograduation.repository;

import com.example.demograduation.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    List<Doctor> findByDepartmentId(Integer departmentId);

    Optional<Doctor> findByUserId(Long userId);
}
