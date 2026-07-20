package com.example.demograduation.service;

import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.PrescriptionItem;

import java.util.List;

public interface PharmacyService {

    /**
     * Lấy danh sách đơn thuốc chờ phát
     */
    List<MedicalRecord> getPendingPrescriptions();

    /**
     * Xác nhận phát thuốc - trừ kho
     */
    void dispenseMedication(Long medicalRecordId);

    /**
     * Lấy chi tiết đơn thuốc
     */
    List<PrescriptionItem> getPrescriptionDetails(Long medicalRecordId);
}
