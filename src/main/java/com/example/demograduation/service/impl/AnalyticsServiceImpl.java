package com.example.demograduation.service.impl;

import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.MedicalRecordRepository;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AnalyticsServiceImpl implements AnalyticsService {

    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final MedicationRepository medicationRepository;

    @Override
    public Map<String, Object> getDailyRevenue(LocalDate startDate, LocalDate endDate) {
        List<Object[]> results = appointmentRepository.dailyRevenue(startDate, endDate);

        List<Map<String, Object>> dailyData = results.stream().map(row -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", row[0].toString());
            item.put("totalAppointments", row[1]);
            item.put("totalRevenue", row[2] != null ? row[2] : BigDecimal.ZERO);
            item.put("revenue", row[2] != null ? row[2] : BigDecimal.ZERO);
            return item;
        }).collect(Collectors.toList());

        BigDecimal totalRevenue = dailyData.stream()
                .map(d -> d.get("totalRevenue") instanceof BigDecimal bd ? bd : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalAppointments = dailyData.stream()
                .mapToLong(d -> ((Number) d.get("totalAppointments")).longValue())
                .sum();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("startDate", startDate.toString());
        response.put("endDate", endDate.toString());
        response.put("totalRevenue", totalRevenue);
        response.put("totalAppointments", totalAppointments);
        response.put("dailyBreakdown", dailyData);

        return response;
    }

    @Override
    public Map<String, Object> getRevenueByDoctor(LocalDate startDate, LocalDate endDate) {
        List<Object[]> results = appointmentRepository.revenueByDoctor(startDate, endDate);

        List<Map<String, Object>> doctorData = results.stream().map(row -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("doctorName", row[0]);
            item.put("department", row[1]);
            item.put("totalAppointments", row[2]);
            item.put("totalRevenue", row[3] != null ? row[3] : BigDecimal.ZERO);
            item.put("revenue", row[3] != null ? row[3] : BigDecimal.ZERO);
            return item;
        }).collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("startDate", startDate.toString());
        response.put("endDate", endDate.toString());
        response.put("doctorBreakdown", doctorData);

        return response;
    }

    @Override
    public Map<String, Object> getStatsByDepartment(LocalDate startDate, LocalDate endDate) {
        List<Object[]> results = appointmentRepository.countCompletedByDepartment(startDate, endDate);

        List<Map<String, Object>> deptData = results.stream().map(row -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("department", row[0]);
            item.put("totalAppointments", row[1]);
            return item;
        }).collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("startDate", startDate.toString());
        response.put("endDate", endDate.toString());
        response.put("departmentBreakdown", deptData);

        return response;
    }

    @Override
    public Map<String, Object> getAppointmentStatusStats(LocalDate startDate, LocalDate endDate) {
        List<Object[]> results = appointmentRepository.countByStatusBetweenDates(startDate, endDate);

        Map<String, Long> statusCounts = new LinkedHashMap<>();
        long total = 0;
        for (Object[] row : results) {
            String status = row[0].toString();
            Long count = (Long) row[1];
            statusCounts.put(status, count);
            total += count;
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("startDate", startDate.toString());
        response.put("endDate", endDate.toString());
        response.put("totalAppointments", total);
        response.put("statusBreakdown", statusCounts);

        return response;
    }

    @Override
    public Map<String, Object> getTopIcd10Diagnoses(LocalDate startDate, LocalDate endDate) {
        List<Object[]> results = medicalRecordRepository.topIcd10Diagnoses(startDate, endDate);

        List<Map<String, Object>> icd10Data = results.stream()
                .limit(10)
                .map(row -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("icd10Code", row[0]);
                    item.put("diseaseName", row[1]);
                    item.put("count", row[2]);
                    return item;
                }).collect(Collectors.toList());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("startDate", startDate.toString());
        response.put("endDate", endDate.toString());
        response.put("topDiagnoses", icd10Data);

        return response;
    }

    @Override
    public Map<String, Object> getDashboardSummary(LocalDate startDate, LocalDate endDate) {
        Map<String, Object> summary = new LinkedHashMap<>();

        Map<String, Object> appointmentStats = getAppointmentStatusStats(startDate, endDate);
        summary.put("appointmentSummary", appointmentStats);

        Map<String, Object> revenue = getDailyRevenue(startDate, endDate);
        summary.put("revenueSummary", Map.of(
                "totalRevenue", revenue.get("totalRevenue"),
                "totalCompletedAppointments", revenue.get("totalAppointments")
        ));

        List<Object[]> topDiseases = medicalRecordRepository.topIcd10Diagnoses(startDate, endDate);
        List<Map<String, Object>> top5 = topDiseases.stream().limit(5).map(row -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("code", row[0]);
            item.put("name", row[1]);
            item.put("count", row[2]);
            return item;
        }).collect(Collectors.toList());
        summary.put("topDiseases", top5);

        long lowStockCount = medicationRepository.findAll().stream()
                .filter(m -> m.getMinThreshold() != null && m.getStockQuantity() <= m.getMinThreshold())
                .count();
        long expiringCount = medicationRepository
                .findByExpirationDateBefore(LocalDate.now().plusMonths(3)).size();
        summary.put("inventoryAlerts", Map.of(
                "lowStockMedications", lowStockCount,
                "expiringSoonMedications", expiringCount
        ));

        return summary;
    }
}
