package com.example.demograduation.enums;

public enum LabOrderStatus {
    ORDERED,            // Bác sĩ vừa chỉ định (legacy)
    AWAITING_PAYMENT,   // (Legacy - không còn dùng)
    PAID,               // (Legacy - không còn dùng)
    PENDING_LAB,        // Bác sĩ chỉ định → chờ KTV phòng XN tiếp nhận mẫu
    IN_PROGRESS,        // Phòng XN đang thực hiện phân tích
    COMPLETED           // Đã có kết quả, đã gửi về Bác sĩ
}
