package com.example.demograduation.enums;

/**
 * Trạng thái vòng đời lịch hẹn:
 * CONFIRMED     → Đặt lịch thành công, chờ đến ngày khám
 * CHECKED_IN    → Bệnh nhân đã đến viện, tiếp tân xác nhận
 * IN_PROGRESS   → Đang được bác sĩ khám
 * COMPLETED     → Hoàn tất khám, hóa đơn đã được thanh toán
 * CANCELLED     → Đã hủy
 */
public enum AppointmentStatus {
    CONFIRMED,
    CHECKED_IN,
    IN_PROGRESS,
    COMPLETED,
    CANCELLED
}
