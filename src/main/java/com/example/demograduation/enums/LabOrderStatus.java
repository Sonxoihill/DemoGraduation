package com.example.demograduation.enums;

public enum LabOrderStatus {
    ORDERED,            // Bác sĩ vừa chỉ định
    AWAITING_PAYMENT,   // Chờ bệnh nhân thanh toán phí CLS
    PAID,               // Đã thanh toán, chờ phòng XN tiếp nhận
    IN_PROGRESS,        // Phòng XN đang thực hiện
    COMPLETED           // Đã có kết quả
}
