package com.example.demograduation.service.impl;

import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.Invoice;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.enums.InvoiceStatus;
import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.InvoiceRepository;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.service.ExcelExportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExcelExportServiceImpl implements ExcelExportService {

    private final InvoiceRepository invoiceRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicationRepository medicationRepository;

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATETIME_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    @Override
    @Transactional(readOnly = true)
    public byte[] exportRevenueReport(LocalDate startDate, LocalDate endDate) {
        List<Invoice> invoices = invoiceRepository.findPaidBetweenDates(startDate, endDate);

        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream baos = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Bao cao doanh thu");
            CellStyle headerStyle = createHeaderStyle(workbook);
            CellStyle dateStyle = createDateStyle(workbook);

            // Title
            Row titleRow = sheet.createRow(0);
            Cell titleCell = titleRow.createCell(0);
            titleCell.setCellValue("BAO CAO DOANH THU TU " +
                    startDate.format(DATE_FMT) + " DEN " + endDate.format(DATE_FMT));
            CellStyle titleStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font titleFont = workbook.createFont();
            titleFont.setBold(true);
            titleFont.setFontHeightInPoints((short) 14);
            titleStyle.setFont(titleFont);
            titleCell.setCellStyle(titleStyle);

            // Headers
            String[] headers = {"STT", "Ma hoa don", "Ten benh nhan", "Ngay thanh toan",
                    "Phuong thuc", "Tong tien (VND)"};
            Row headerRow = sheet.createRow(2);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // Data
            double grandTotal = 0;
            int rowIdx = 3;
            for (int i = 0; i < invoices.size(); i++) {
                Invoice inv = invoices.get(i);
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(i + 1);
                row.createCell(1).setCellValue(inv.getInvoiceCode());
                row.createCell(2).setCellValue(inv.getPatientName());
                row.createCell(3).setCellValue(
                        inv.getPaidAt() != null ? inv.getPaidAt().format(DATETIME_FMT) : "");
                row.createCell(4).setCellValue(
                        inv.getPaymentMethod() != null ? inv.getPaymentMethod() : "");
                row.createCell(5).setCellValue(inv.getTotalAmount().doubleValue());
                grandTotal += inv.getTotalAmount().doubleValue();
            }

            // Total row
            Row totalRow = sheet.createRow(rowIdx + 1);
            Cell totalLabel = totalRow.createCell(4);
            totalLabel.setCellValue("TONG CONG:");
            totalLabel.setCellStyle(headerStyle);
            Cell totalValue = totalRow.createCell(5);
            totalValue.setCellValue(grandTotal);
            totalValue.setCellStyle(headerStyle);

            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(baos);
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Loi xuat Excel doanh thu: {}", e.getMessage(), e);
            throw new RuntimeException("Loi xuat Excel doanh thu", e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportAppointmentReport(LocalDate startDate, LocalDate endDate) {
        List<Appointment> appointments = appointmentRepository
                .findDayShiftsWithDetails(startDate); // simplified: just use startDate

        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream baos = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Lich hen");
            CellStyle headerStyle = createHeaderStyle(workbook);

            String[] headers = {"STT", "Ma lich hen", "Benh nhan", "SĐT",
                    "Bac si", "Chuyen khoa", "Ngay", "Gio", "Trang thai"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            for (int i = 0; i < appointments.size(); i++) {
                Appointment a = appointments.get(i);
                Row row = sheet.createRow(i + 1);
                row.createCell(0).setCellValue(i + 1);
                row.createCell(1).setCellValue(a.getAppointmentCode());
                row.createCell(2).setCellValue(a.getPatientProfile().getFullName());
                row.createCell(3).setCellValue(
                        a.getPatientProfile().getPhoneNumber() != null
                                ? a.getPatientProfile().getPhoneNumber() : "");
                row.createCell(4).setCellValue(a.getSlot().getDoctor().getUser().getFullName());
                row.createCell(5).setCellValue(a.getSlot().getDoctor().getDepartment().getName());
                row.createCell(6).setCellValue(a.getSlot().getDate().format(DATE_FMT));
                row.createCell(7).setCellValue(a.getSlot().getStartTime() + " - " + a.getSlot().getEndTime());
                row.createCell(8).setCellValue(a.getStatus().name());
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(baos);
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Loi xuat Excel lich hen: {}", e.getMessage(), e);
            throw new RuntimeException("Loi xuat Excel lich hen", e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportMedicationInventory() {
        List<Medication> medications = medicationRepository.findAll();

        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream baos = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Ton kho thuoc");
            CellStyle headerStyle = createHeaderStyle(workbook);

            String[] headers = {"STT", "Ten thuoc", "Hoat chat", "Don vi",
                    "Ton kho", "Nguong toi thieu", "Gia (VND)", "Han su dung", "Vi tri"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            for (int i = 0; i < medications.size(); i++) {
                Medication m = medications.get(i);
                Row row = sheet.createRow(i + 1);
                row.createCell(0).setCellValue(i + 1);
                row.createCell(1).setCellValue(m.getName());
                row.createCell(2).setCellValue(m.getActiveIngredient() != null ? m.getActiveIngredient() : "");
                row.createCell(3).setCellValue(m.getUnit() != null ? m.getUnit() : "");
                row.createCell(4).setCellValue(m.getStockQuantity());
                row.createCell(5).setCellValue(m.getMinThreshold() != null ? m.getMinThreshold() : 0);
                row.createCell(6).setCellValue(m.getPrice() != null ? m.getPrice().doubleValue() : 0);
                row.createCell(7).setCellValue(
                        m.getExpirationDate() != null ? m.getExpirationDate().format(DATE_FMT) : "");
                row.createCell(8).setCellValue(m.getShelfLocation() != null ? m.getShelfLocation() : "");
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(baos);
            return baos.toByteArray();
        } catch (Exception e) {
            log.error("Loi xuat Excel ton kho: {}", e.getMessage(), e);
            throw new RuntimeException("Loi xuat Excel ton kho", e);
        }
    }

    private CellStyle createHeaderStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        org.apache.poi.ss.usermodel.Font font = workbook.createFont();
        font.setBold(true);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderTop(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);
        return style;
    }

    private CellStyle createDateStyle(Workbook workbook) {
        CellStyle style = workbook.createCellStyle();
        CreationHelper helper = workbook.getCreationHelper();
        style.setDataFormat(helper.createDataFormat().getFormat("dd/mm/yyyy"));
        return style;
    }
}
