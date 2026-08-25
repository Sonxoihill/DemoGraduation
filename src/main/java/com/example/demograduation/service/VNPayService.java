package com.example.demograduation.service;

import com.example.demograduation.dto.response.VNPayPaymentResponse;
import com.example.demograduation.dto.response.VNPayReturnResponse;
import jakarta.servlet.http.HttpServletRequest;

import java.util.Map;

public interface VNPayService {
    VNPayPaymentResponse createPaymentUrl(String appointmentCode, HttpServletRequest request);
    VNPayReturnResponse processPaymentReturn(Map<String, String> queryParams);
    Map<String, String> processPaymentIpn(Map<String, String> queryParams);
}
