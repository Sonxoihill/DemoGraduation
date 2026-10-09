package com.example.demograduation.controller;

import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.dto.response.VNPayPaymentResponse;
import com.example.demograduation.dto.response.VNPayReturnResponse;
import com.example.demograduation.service.VNPayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Các API thanh toán hóa đơn (sau khi hoàn tất khám bệnh).
 * Theo nghiệp vụ mới: đặt lịch KHÔNG yêu cầu thanh toán.
 * Thanh toán xảy ra tại quầy thu ngân sau khi bệnh nhân đã khám xong và có hóa đơn tổng hợp.
 */
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Payment", description = "Thanh toán hóa đơn qua VNPAY sau khi hoàn tất khám bệnh")
public class PaymentController {

    private final VNPayService vnPayService;

    @Operation(summary = "Tạo link thanh toán VNPAY cho hóa đơn (thu ngân dùng)")
    @PostMapping("/reception/payment/vnpay/create-url")
    public ResponseEntity<ApiResponse<VNPayPaymentResponse>> createVNPayUrl(
            @RequestParam Long invoiceId,
            HttpServletRequest request) {
        VNPayPaymentResponse response = vnPayService.createPaymentUrl(invoiceId, request);
        return ResponseEntity.ok(ApiResponse.success("Tạo URL thanh toán VNPAY thành công", response));
    }

    @Operation(summary = "Xử lý kết quả trả về từ VNPAY (Return Callback)")
    @GetMapping("/payment/vnpay-return")
    public ResponseEntity<ApiResponse<VNPayReturnResponse>> handleVNPayReturn(
            @RequestParam Map<String, String> queryParams) {
        log.info("Nhận callback VNPAY: {}", queryParams);
        VNPayReturnResponse response = vnPayService.processPaymentReturn(queryParams);
        if (response.isSuccess()) {
            return ResponseEntity.ok(ApiResponse.success(response.getMessage(), response));
        } else {
            return ResponseEntity.ok(ApiResponse.error(response.getMessage(), response));
        }
    }

    @Operation(summary = "Xử lý IPN Webhook từ server VNPAY")
    @GetMapping("/payment/vnpay-ipn")
    public ResponseEntity<Map<String, String>> handleVNPayIpn(
            @RequestParam Map<String, String> queryParams) {
        log.info("Nhận IPN từ VNPAY server: {}", queryParams);
        Map<String, String> ipnResult = vnPayService.processPaymentIpn(queryParams);
        return ResponseEntity.ok(ipnResult);
    }
}
