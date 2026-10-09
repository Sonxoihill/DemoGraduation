package com.example.demograduation.service;

import com.example.demograduation.config.VNPayConfig;
import com.example.demograduation.dto.response.VNPayPaymentResponse;
import com.example.demograduation.dto.response.VNPayReturnResponse;
import com.example.demograduation.entity.Invoice;
import com.example.demograduation.enums.InvoiceStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.repository.InvoiceRepository;
import com.example.demograduation.service.impl.VNPayServiceImpl;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Test VNPayService theo nghiệp vụ mới:
 * - VNPay thanh toán HÓA ĐƠN (Invoice) sau khi khám xong
 * - Không còn thanh toán lịch hẹn tại thời điểm đặt
 */
@ExtendWith(MockitoExtension.class)
class VNPayServiceTest {

    @Mock
    private VNPayConfig vnpayConfig;

    @Mock
    private InvoiceRepository invoiceRepository;

    @Mock
    private InvoiceService invoiceService;

    @Mock
    private HttpServletRequest request;

    @InjectMocks
    private VNPayServiceImpl vnPayService;

    private Invoice invoice;
    private final String secretKey = "TEST_SECRET_KEY";

    @BeforeEach
    void setUp() {
        invoice = Invoice.builder()
                .id(1L)
                .invoiceCode("INV-VNPAY123")
                .patientName("Nguyễn Văn A")
                .totalAmount(BigDecimal.valueOf(450000)) // phí khám + thuốc
                .status(InvoiceStatus.PENDING)
                .build();
    }

    @Test
    @DisplayName("Tạo URL thanh toán VNPAY cho hóa đơn thành công")
    void createPaymentUrl_Success() {
        when(invoiceRepository.findById(1L)).thenReturn(Optional.of(invoice));
        when(vnpayConfig.getTmnCode()).thenReturn("TEST_TMN");
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);
        when(vnpayConfig.getPayUrl()).thenReturn("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html");
        when(vnpayConfig.getReturnUrl()).thenReturn("http://localhost:3000/payment-return");

        VNPayPaymentResponse response = vnPayService.createPaymentUrl(1L, request);

        assertNotNull(response);
        assertEquals("INV-VNPAY123", response.getInvoiceCode());
        assertNotNull(response.getPaymentUrl());
        assertTrue(response.getPaymentUrl().contains("vnp_Amount=45000000")); // 450,000 * 100
        assertTrue(response.getPaymentUrl().contains("vnp_SecureHash="));
    }

    @Test
    @DisplayName("Ném ngoại lệ khi tạo URL thanh toán cho hóa đơn đã được thanh toán rồi")
    void createPaymentUrl_AlreadyPaid_ThrowsException() {
        invoice.setStatus(InvoiceStatus.PAID);
        when(invoiceRepository.findById(1L)).thenReturn(Optional.of(invoice));

        assertThrows(BadRequestException.class, () -> {
            vnPayService.createPaymentUrl(1L, request);
        });
    }

    @Test
    @DisplayName("Xử lý IPN phát hiện số tiền thanh toán không hợp lệ (Tampered Amount)")
    void processPaymentIpn_InvalidAmount_ReturnsRspCode04() {
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);
        when(invoiceRepository.findByInvoiceCode("INV-VNPAY123")).thenReturn(Optional.of(invoice));

        Map<String, String> fields = new HashMap<>();
        fields.put("vnp_ResponseCode", "00");
        fields.put("vnp_TxnRef", "INV-VNPAY123");
        fields.put("vnp_Amount", "100000"); // 1,000 VND instead of 450,000 VND

        String sign = VNPayConfig.hashAllFields(fields, secretKey);
        fields.put("vnp_SecureHash", sign);

        Map<String, String> ipnResult = vnPayService.processPaymentIpn(fields);

        assertNotNull(ipnResult);
        assertEquals("04", ipnResult.get("RspCode"));
        assertEquals("Invalid Amount", ipnResult.get("Message"));
        verify(invoiceService, never()).confirmPayment(anyLong(), anyString());
    }

    @Test
    @DisplayName("Xử lý IPN thành công với chữ ký và số tiền hợp lệ")
    void processPaymentIpn_Success_ReturnsRspCode00() {
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);
        when(invoiceRepository.findByInvoiceCode("INV-VNPAY123")).thenReturn(Optional.of(invoice));

        Map<String, String> fields = new HashMap<>();
        fields.put("vnp_ResponseCode", "00");
        fields.put("vnp_TxnRef", "INV-VNPAY123");
        fields.put("vnp_Amount", "45000000"); // 450,000 * 100

        String sign = VNPayConfig.hashAllFields(fields, secretKey);
        fields.put("vnp_SecureHash", sign);

        Map<String, String> ipnResult = vnPayService.processPaymentIpn(fields);

        assertNotNull(ipnResult);
        assertEquals("00", ipnResult.get("RspCode"));
        assertEquals("Confirm Success", ipnResult.get("Message"));
        verify(invoiceService, times(1)).confirmPayment(1L, "VNPAY");
    }

    @Test
    @DisplayName("Xử lý IPN chữ ký không hợp lệ")
    void processPaymentIpn_InvalidChecksum_ReturnsRspCode97() {
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);

        Map<String, String> fields = new HashMap<>();
        fields.put("vnp_ResponseCode", "00");
        fields.put("vnp_TxnRef", "INV-VNPAY123");
        fields.put("vnp_Amount", "45000000");
        fields.put("vnp_SecureHash", "WRONG_CHECKSUM");

        Map<String, String> ipnResult = vnPayService.processPaymentIpn(fields);

        assertNotNull(ipnResult);
        assertEquals("97", ipnResult.get("RspCode"));
        assertEquals("Invalid Checksum", ipnResult.get("Message"));
        verify(invoiceService, never()).confirmPayment(anyLong(), anyString());
    }
}
