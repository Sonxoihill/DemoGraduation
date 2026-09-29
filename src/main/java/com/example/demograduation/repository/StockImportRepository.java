package com.example.demograduation.repository;

import com.example.demograduation.entity.StockImport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockImportRepository extends JpaRepository<StockImport, Long> {

    List<StockImport> findAllByOrderByCreatedAtDesc();
}
