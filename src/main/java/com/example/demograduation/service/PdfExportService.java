package com.example.demograduation.service;

import com.example.demograduation.entity.Invoice;
import com.example.demograduation.entity.MedicalRecord;

public interface PdfExportService {

    /** Xuất đơn thuốc PDF */
    byte[] exportPrescription(Long medicalRecordId);

    /** Xuất phiếu kết quả khám PDF */
    byte[] exportMedicalRecord(Long medicalRecordId);

    /** Xuất hóa đơn PDF */
    byte[] exportInvoice(Long invoiceId);
}
