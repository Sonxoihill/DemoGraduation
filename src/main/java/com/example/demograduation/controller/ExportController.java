package com.example.demograduation.controller;

import com.example.demograduation.service.ExcelExportService;
import com.example.demograduation.service.PdfExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/export")
@RequiredArgsConstructor
public class ExportController {

    private final PdfExportService pdfExportService;
    private final ExcelExportService excelExportService;

    // =================== PDF EXPORTS ===================

    @GetMapping("/prescription/{medicalRecordId}")
    public ResponseEntity<byte[]> exportPrescription(@PathVariable Long medicalRecordId) {
        byte[] pdf = pdfExportService.exportPrescription(medicalRecordId);
        return buildPdfResponse(pdf, "don-thuoc-" + medicalRecordId + ".pdf");
    }

    @GetMapping("/medical-record/{medicalRecordId}")
    public ResponseEntity<byte[]> exportMedicalRecord(@PathVariable Long medicalRecordId) {
        byte[] pdf = pdfExportService.exportMedicalRecord(medicalRecordId);
        return buildPdfResponse(pdf, "phieu-kham-" + medicalRecordId + ".pdf");
    }

    @GetMapping("/invoice/{invoiceId}")
    public ResponseEntity<byte[]> exportInvoice(@PathVariable Long invoiceId) {
        byte[] pdf = pdfExportService.exportInvoice(invoiceId);
        return buildPdfResponse(pdf, "hoa-don-" + invoiceId + ".pdf");
    }

    // =================== EXCEL EXPORTS ===================

    @GetMapping("/excel/revenue")
    public ResponseEntity<byte[]> exportRevenueExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        byte[] excel = excelExportService.exportRevenueReport(startDate, endDate);
        return buildExcelResponse(excel, "bao-cao-doanh-thu.xlsx");
    }

    @GetMapping("/excel/appointments")
    public ResponseEntity<byte[]> exportAppointmentsExcel(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        byte[] excel = excelExportService.exportAppointmentReport(startDate, endDate);
        return buildExcelResponse(excel, "lich-hen-kham.xlsx");
    }

    @GetMapping("/excel/medications")
    public ResponseEntity<byte[]> exportMedicationsExcel() {
        byte[] excel = excelExportService.exportMedicationInventory();
        return buildExcelResponse(excel, "ton-kho-thuoc.xlsx");
    }

    // =================== Helper Methods ===================

    private ResponseEntity<byte[]> buildPdfResponse(byte[] data, String filename) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }

    private ResponseEntity<byte[]> buildExcelResponse(byte[] data, String filename) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" + filename)
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }
}
