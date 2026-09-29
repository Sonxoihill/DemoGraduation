package com.example.demograduation.service.impl;

import com.example.demograduation.entity.*;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.*;
import com.example.demograduation.service.PdfExportService;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.BaseFont;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Slf4j
public class PdfExportServiceImpl implements PdfExportService {

    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionItemRepository prescriptionItemRepository;
    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATETIME_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final NumberFormat CURRENCY_FMT = NumberFormat.getInstance(new Locale("vi", "VN"));

    private Font getFont(int size, int style) {
        try {
            BaseFont bf = BaseFont.createFont(BaseFont.HELVETICA, BaseFont.CP1252, BaseFont.EMBEDDED);
            return new Font(bf, size, style);
        } catch (Exception e) {
            return new Font(Font.HELVETICA, size, style);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportPrescription(Long medicalRecordId) {
        MedicalRecord record = medicalRecordRepository.findById(medicalRecordId)
                .orElseThrow(() -> new ResourceNotFoundException("Benh an", "id", medicalRecordId));
        List<PrescriptionItem> items = prescriptionItemRepository.findByMedicalRecordId(medicalRecordId);

        Appointment appointment = record.getAppointment();
        PatientProfile patient = appointment.getPatientProfile();
        Doctor doctor = appointment.getSlot().getDoctor();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A5, 30, 30, 30, 30);
            PdfWriter.getInstance(doc, baos);
            doc.open();

            // Header
            Font titleFont = getFont(16, Font.BOLD);
            Font headerFont = getFont(10, Font.BOLD);
            Font normalFont = getFont(10, Font.NORMAL);
            Font smallFont = getFont(8, Font.ITALIC);

            Paragraph clinic = new Paragraph("PHONG KHAM DA KHOA MINI-HIS", headerFont);
            clinic.setAlignment(Element.ALIGN_CENTER);
            doc.add(clinic);

            Paragraph title = new Paragraph("DON THUOC", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingBefore(10);
            doc.add(title);

            doc.add(new Paragraph(" "));

            // Patient info
            doc.add(new Paragraph("Ho ten: " + patient.getFullName(), normalFont));
            doc.add(new Paragraph("Gioi tinh: " + (patient.getGender() != null ? patient.getGender() : ""),
                    normalFont));
            doc.add(new Paragraph("Ngay sinh: " +
                    (patient.getDob() != null ? patient.getDob().format(DATE_FMT) : ""), normalFont));
            doc.add(new Paragraph("Chan doan: " +
                    (record.getIcd10Disease() != null
                            ? record.getIcd10Disease().getCode() + " - " + record.getIcd10Disease().getNameVi()
                            : record.getDiagnosisConclusion()), normalFont));
            doc.add(new Paragraph(" "));

            // Prescription table
            PdfPTable table = new PdfPTable(new float[]{1, 4, 2, 4});
            table.setWidthPercentage(100);

            addTableHeader(table, headerFont, "STT", "Ten thuoc", "So luong", "Cach dung");

            int stt = 1;
            for (PrescriptionItem item : items) {
                addTableCell(table, normalFont, String.valueOf(stt++));
                addTableCell(table, normalFont, item.getMedication().getName());
                addTableCell(table, normalFont, item.getQuantity() + " " + item.getMedication().getUnit());
                addTableCell(table, normalFont, item.getInstruction() != null ? item.getInstruction() : "");
            }

            doc.add(table);
            doc.add(new Paragraph(" "));

            // Footer
            Paragraph dateP = new Paragraph("Ngay: " +
                    record.getCreatedAt().format(DATETIME_FMT), smallFont);
            dateP.setAlignment(Element.ALIGN_RIGHT);
            doc.add(dateP);

            Paragraph doctorP = new Paragraph("Bac si: " +
                    doctor.getTitle() + " " + doctor.getUser().getFullName(), normalFont);
            doctorP.setAlignment(Element.ALIGN_RIGHT);
            doc.add(doctorP);

            doc.close();
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Loi xuat PDF don thuoc: {}", e.getMessage(), e);
            throw new RuntimeException("Loi xuat PDF don thuoc", e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportMedicalRecord(Long medicalRecordId) {
        MedicalRecord record = medicalRecordRepository.findById(medicalRecordId)
                .orElseThrow(() -> new ResourceNotFoundException("Benh an", "id", medicalRecordId));

        Appointment appointment = record.getAppointment();
        PatientProfile patient = appointment.getPatientProfile();
        Doctor doctor = appointment.getSlot().getDoctor();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 40, 40, 40, 40);
            PdfWriter.getInstance(doc, baos);
            doc.open();

            Font titleFont = getFont(18, Font.BOLD);
            Font headerFont = getFont(11, Font.BOLD);
            Font normalFont = getFont(11, Font.NORMAL);
            Font smallFont = getFont(9, Font.ITALIC);

            Paragraph clinic = new Paragraph("PHONG KHAM DA KHOA MINI-HIS", headerFont);
            clinic.setAlignment(Element.ALIGN_CENTER);
            doc.add(clinic);

            Paragraph title = new Paragraph("PHIEU KET QUA KHAM BENH", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingBefore(10);
            doc.add(title);

            doc.add(new Paragraph(" "));

            // Patient info
            doc.add(new Paragraph("Ho ten benh nhan: " + patient.getFullName(), normalFont));
            doc.add(new Paragraph("Ngay sinh: " +
                    (patient.getDob() != null ? patient.getDob().format(DATE_FMT) : "N/A"), normalFont));
            doc.add(new Paragraph("Gioi tinh: " +
                    (patient.getGender() != null ? patient.getGender() : "N/A"), normalFont));
            doc.add(new Paragraph("Ngay kham: " +
                    appointment.getSlot().getDate().format(DATE_FMT), normalFont));
            doc.add(new Paragraph("Bac si: " + doctor.getTitle() + " " +
                    doctor.getUser().getFullName(), normalFont));
            doc.add(new Paragraph("Chuyen khoa: " +
                    doctor.getDepartment().getName(), normalFont));

            doc.add(new Paragraph(" "));

            // Diagnosis
            doc.add(new Paragraph("CHAN DOAN:", headerFont));
            if (record.getIcd10Disease() != null) {
                doc.add(new Paragraph("  Ma ICD-10: " + record.getIcd10Disease().getCode() +
                        " - " + record.getIcd10Disease().getNameVi(), normalFont));
            }
            if (record.getDiagnosisConclusion() != null) {
                doc.add(new Paragraph("  Ket luan: " + record.getDiagnosisConclusion(), normalFont));
            }
            if (record.getClinicalNotes() != null) {
                doc.add(new Paragraph("  Ghi chu lam sang: " + record.getClinicalNotes(), normalFont));
            }

            doc.add(new Paragraph(" "));

            // Prescription summary
            List<PrescriptionItem> items = prescriptionItemRepository.findByMedicalRecordId(medicalRecordId);
            if (!items.isEmpty()) {
                doc.add(new Paragraph("DON THUOC:", headerFont));
                PdfPTable table = new PdfPTable(new float[]{1, 4, 2, 4});
                table.setWidthPercentage(100);
                addTableHeader(table, headerFont, "STT", "Ten thuoc", "So luong", "Cach dung");

                int stt = 1;
                for (PrescriptionItem item : items) {
                    addTableCell(table, normalFont, String.valueOf(stt++));
                    addTableCell(table, normalFont, item.getMedication().getName());
                    addTableCell(table, normalFont, item.getQuantity() + " " + item.getMedication().getUnit());
                    addTableCell(table, normalFont, item.getInstruction() != null ? item.getInstruction() : "");
                }
                doc.add(table);
            }

            doc.add(new Paragraph(" "));
            Paragraph sig = new Paragraph("Bac si kham benh", headerFont);
            sig.setAlignment(Element.ALIGN_RIGHT);
            doc.add(sig);
            Paragraph sigName = new Paragraph(doctor.getTitle() + " " +
                    doctor.getUser().getFullName(), normalFont);
            sigName.setAlignment(Element.ALIGN_RIGHT);
            doc.add(sigName);

            doc.close();
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Loi xuat PDF phieu kham: {}", e.getMessage(), e);
            throw new RuntimeException("Loi xuat PDF phieu kham", e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportInvoice(Long invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Hoa don", "id", invoiceId));
        List<InvoiceItem> items = invoiceItemRepository.findByInvoiceId(invoiceId);

        Appointment appointment = invoice.getAppointment();
        PatientProfile patient = appointment.getPatientProfile();

        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A5, 30, 30, 30, 30);
            PdfWriter.getInstance(doc, baos);
            doc.open();

            Font titleFont = getFont(14, Font.BOLD);
            Font headerFont = getFont(10, Font.BOLD);
            Font normalFont = getFont(10, Font.NORMAL);
            Font smallFont = getFont(8, Font.ITALIC);

            Paragraph clinic = new Paragraph("PHONG KHAM DA KHOA MINI-HIS", headerFont);
            clinic.setAlignment(Element.ALIGN_CENTER);
            doc.add(clinic);

            Paragraph title = new Paragraph("HOA DON THANH TOAN", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingBefore(5);
            doc.add(title);

            Paragraph codeP = new Paragraph("Ma HD: " + invoice.getInvoiceCode(), smallFont);
            codeP.setAlignment(Element.ALIGN_CENTER);
            doc.add(codeP);

            doc.add(new Paragraph(" "));

            doc.add(new Paragraph("Benh nhan: " + patient.getFullName(), normalFont));
            doc.add(new Paragraph("Ngay: " +
                    invoice.getCreatedAt().format(DATETIME_FMT), normalFont));
            doc.add(new Paragraph(" "));

            // Invoice table
            PdfPTable table = new PdfPTable(new float[]{1, 5, 2, 3});
            table.setWidthPercentage(100);
            addTableHeader(table, headerFont, "STT", "Noi dung", "SL", "Thanh tien");

            int stt = 1;
            for (InvoiceItem item : items) {
                addTableCell(table, normalFont, String.valueOf(stt++));
                addTableCell(table, normalFont, item.getDescription());
                addTableCell(table, normalFont, String.valueOf(item.getQuantity()));
                addTableCell(table, normalFont, CURRENCY_FMT.format(item.getSubtotal()) + "d");
            }

            doc.add(table);

            doc.add(new Paragraph(" "));
            Paragraph totalP = new Paragraph("TONG CONG: " +
                    CURRENCY_FMT.format(invoice.getTotalAmount()) + " VND", titleFont);
            totalP.setAlignment(Element.ALIGN_RIGHT);
            doc.add(totalP);

            if (invoice.getPaymentMethod() != null) {
                Paragraph methodP = new Paragraph("Phuong thuc: " +
                        invoice.getPaymentMethod(), smallFont);
                methodP.setAlignment(Element.ALIGN_RIGHT);
                doc.add(methodP);
            }

            doc.close();
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Loi xuat PDF hoa don: {}", e.getMessage(), e);
            throw new RuntimeException("Loi xuat PDF hoa don", e);
        }
    }

    private void addTableHeader(PdfPTable table, Font font, String... headers) {
        for (String header : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(header, font));
            cell.setBackgroundColor(new Color(220, 220, 220));
            cell.setHorizontalAlignment(Element.ALIGN_CENTER);
            cell.setPadding(5);
            table.addCell(cell);
        }
    }

    private void addTableCell(PdfPTable table, Font font, String text) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(4);
        table.addCell(cell);
    }
}
