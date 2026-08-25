package com.example.demograduation.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VitalSignRequest {

    @NotNull(message = "Mã lịch hẹn không được để trống")
    private Long appointmentId;

    @DecimalMin(value = "1.0", message = "Cân nặng phải >= 1 kg")
    @DecimalMax(value = "300.0", message = "Cân nặng phải <= 300 kg")
    private BigDecimal weight;

    @DecimalMin(value = "30.0", message = "Chiều cao phải >= 30 cm")
    @DecimalMax(value = "250.0", message = "Chiều cao phải <= 250 cm")
    private BigDecimal height;

    private String bloodPressure;

    @Min(value = 20, message = "Nhịp tim phải >= 20 lần/phút")
    @Max(value = 250, message = "Nhịp tim phải <= 250 lần/phút")
    private Integer pulse;

    @DecimalMin(value = "34.0", message = "Nhiệt độ phải >= 34°C")
    @DecimalMax(value = "43.0", message = "Nhiệt độ phải <= 43°C")
    private BigDecimal temperature;
}
