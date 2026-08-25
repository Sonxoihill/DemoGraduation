package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.MedicationRequest;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.service.MedicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MedicationServiceImpl implements MedicationService {

    private final MedicationRepository medicationRepository;

    @Override
    @Transactional(readOnly = true)
    public List<Medication> getAllMedications() {
        return medicationRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Medication getMedicationById(Long id) {
        return medicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Thuốc", "id", id));
    }

    @Override
    @Transactional
    public Medication createMedication(MedicationRequest request) {
        Medication medication = Medication.builder()
                .name(request.getName())
                .activeIngredient(request.getActiveIngredient())
                .unit(request.getUnit())
                .stockQuantity(request.getStockQuantity())
                .minThreshold(request.getMinThreshold() != null ? request.getMinThreshold() : 10)
                .price(request.getPrice())
                .expirationDate(request.getExpirationDate())
                .shelfLocation(request.getShelfLocation())
                .build();
        return medicationRepository.save(medication);
    }

    @Override
    @Transactional
    public Medication updateMedication(Long id, MedicationRequest request) {
        Medication existing = getMedicationById(id);
        existing.setName(request.getName());
        existing.setActiveIngredient(request.getActiveIngredient());
        existing.setUnit(request.getUnit());
        existing.setStockQuantity(request.getStockQuantity());
        existing.setMinThreshold(request.getMinThreshold() != null ? request.getMinThreshold() : 10);
        existing.setPrice(request.getPrice());
        existing.setExpirationDate(request.getExpirationDate());
        existing.setShelfLocation(request.getShelfLocation());
        return medicationRepository.save(existing);
    }

    @Override
    @Transactional
    public void deleteMedication(Long id) {
        if (!medicationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Thuốc", "id", id);
        }
        medicationRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Medication> getLowStockMedications() {
        return medicationRepository.findLowStockMedications();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Medication> getExpiringSoonMedications() {
        LocalDate threeMonthsFromNow = LocalDate.now().plusMonths(3);
        return medicationRepository.findByExpirationDateBefore(threeMonthsFromNow);
    }
}
