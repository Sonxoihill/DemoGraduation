package com.example.demograduation.dto.response;

import com.example.demograduation.entity.Appointment;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VNPayReturnResponse {
    private boolean success;
    private String responseCode;
    private String message;
    private String appointmentCode;
    private String transactionNo;
    private String bankCode;
    private BigDecimal amount;
    private String payDate;
    private Appointment appointment;
}
