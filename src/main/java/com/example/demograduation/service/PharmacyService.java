package com.example.demograduation.service;

import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.PrescriptionItem;

import java.util.List;

public interface PharmacyService {

    List<MedicalRecord> getPendingPrescriptions();

    void dispenseMedication(Long medicalRecordId);

    List<PrescriptionItem> getPrescriptionDetails(Long medicalRecordId);
}
