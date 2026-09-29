package com.example.demograduation.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LabOrderRequest {

    @NotNull(message = "Mã lịch hẹn không được trống")
    private Long appointmentId;

    private String clinicalNote; // Ghi chú lâm sàng

    @NotEmpty(message = "Phải chọn ít nhất một dịch vụ cận lâm sàng")
    private List<Long> labServiceIds; // Danh sách ID dịch vụ CLS được chỉ định
}
