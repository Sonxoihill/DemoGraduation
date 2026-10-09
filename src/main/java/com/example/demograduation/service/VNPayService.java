package com.example.demograduation.service;

import com.example.demograduation.dto.response.VNPayPaymentResponse;
import com.example.demograduation.dto.response.VNPayReturnResponse;
import jakarta.servlet.http.HttpServletRequest;

import java.util.Map;

/**
 * Dịch vụ thanh toán VNPAY.
 * Theo nghiệp vụ mới: VNPay được dùng để thanh toán HÓA ĐƠN sau khi khám xong,
 * không còn dùng để thanh toán lịch hẹn tại thời điểm đặt lịch.
 */
public interface VNPayService {

    /**
     * Tạo URL thanh toán VNPAY cho hóa đơn (Invoice).
     *
     * @param invoiceId ID hóa đơn cần thanh toán
     */
    VNPayPaymentResponse createPaymentUrl(Long invoiceId, HttpServletRequest request);

    VNPayReturnResponse processPaymentReturn(Map<String, String> queryParams);

    Map<String, String> processPaymentIpn(Map<String, String> queryParams);
}
