package com.example.demograduation.service;

import com.example.demograduation.dto.request.MedicationRequest;
import com.example.demograduation.entity.Medication;

import java.util.List;

public interface MedicationService {

    List<Medication> getAllMedications();

    Medication getMedicationById(Long id);

    Medication createMedication(MedicationRequest request);

    Medication updateMedication(Long id, MedicationRequest request);

    void deleteMedication(Long id);

    List<Medication> getLowStockMedications();

    List<Medication> getExpiringSoonMedications();
}
