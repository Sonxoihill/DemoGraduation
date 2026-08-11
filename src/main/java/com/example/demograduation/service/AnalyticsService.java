package com.example.demograduation.service;

import java.time.LocalDate;
import java.util.Map;

public interface AnalyticsService {

    Map<String, Object> getDailyRevenue(LocalDate startDate, LocalDate endDate);

    Map<String, Object> getRevenueByDoctor(LocalDate startDate, LocalDate endDate);

    Map<String, Object> getStatsByDepartment(LocalDate startDate, LocalDate endDate);

    Map<String, Object> getAppointmentStatusStats(LocalDate startDate, LocalDate endDate);

    Map<String, Object> getTopIcd10Diagnoses(LocalDate startDate, LocalDate endDate);

    Map<String, Object> getDashboardSummary(LocalDate startDate, LocalDate endDate);
}
