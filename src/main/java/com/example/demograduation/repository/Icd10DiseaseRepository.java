package com.example.demograduation.repository;

import com.example.demograduation.entity.Icd10Disease;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface Icd10DiseaseRepository extends JpaRepository<Icd10Disease, String> {

    @Query("SELECT d FROM Icd10Disease d WHERE LOWER(d.code) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(d.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(d.nameVi) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Icd10Disease> searchByKeyword(@Param("keyword") String keyword);
}
