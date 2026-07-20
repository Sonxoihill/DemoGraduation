package com.example.demograduation.dto.request;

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

    private BigDecimal weight;

    private BigDecimal height;

    private String bloodPressure;

    private Integer pulse;
}
