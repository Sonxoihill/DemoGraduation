package com.example.demograduation.service;

import java.time.LocalDate;

public interface ExcelExportService {

    /** Xuất báo cáo doanh thu ra Excel */
    byte[] exportRevenueReport(LocalDate startDate, LocalDate endDate);

    /** Xuất danh sách lịch hẹn ra Excel */
    byte[] exportAppointmentReport(LocalDate startDate, LocalDate endDate);

    /** Xuất danh sách thuốc & tồn kho ra Excel */
    byte[] exportMedicationInventory();
}
