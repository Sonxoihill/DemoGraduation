package com.example.demograduation.service;

import com.example.demograduation.config.VNPayConfig;
import com.example.demograduation.dto.response.VNPayPaymentResponse;
import com.example.demograduation.dto.response.VNPayReturnResponse;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.Doctor;
import com.example.demograduation.entity.Slot;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.repository.AppointmentRepository;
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

@ExtendWith(MockitoExtension.class)
class VNPayServiceTest {

    @Mock
    private VNPayConfig vnpayConfig;

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private BookingService bookingService;

    @Mock
    private HttpServletRequest request;

    @InjectMocks
    private VNPayServiceImpl vnPayService;

    private Appointment appointment;
    private final String secretKey = "TEST_SECRET_KEY";

    @BeforeEach
    void setUp() {
        Doctor doctor = Doctor.builder()
                .id(1L)
                .consultationFee(BigDecimal.valueOf(300000))
                .build();

        Slot slot = Slot.builder()
                .id(1L)
                .doctor(doctor)
                .build();

        appointment = Appointment.builder()
                .id(100L)
                .appointmentCode("VNPAY123")
                .slot(slot)
                .status(AppointmentStatus.PENDING_PAYMENT)
                .build();
    }

    @Test
    @DisplayName("Tạo URL thanh toán VNPAY thành công")
    void createPaymentUrl_Success() {
        when(appointmentRepository.findByAppointmentCode("VNPAY123")).thenReturn(Optional.of(appointment));
        when(vnpayConfig.getTmnCode()).thenReturn("TEST_TMN");
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);
        when(vnpayConfig.getPayUrl()).thenReturn("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html");
        when(vnpayConfig.getReturnUrl()).thenReturn("http://localhost:3000/payment-return");

        VNPayPaymentResponse response = vnPayService.createPaymentUrl("VNPAY123", request);

        assertNotNull(response);
        assertEquals("VNPAY123", response.getAppointmentCode());
        assertNotNull(response.getPaymentUrl());
        assertTrue(response.getPaymentUrl().contains("vnp_Amount=30000000")); // 300,000 * 100
        assertTrue(response.getPaymentUrl().contains("vnp_SecureHash="));
    }

    @Test
    @DisplayName("Ném ngoại lệ khi tạo URL thanh toán cho lịch hẹn không ở trạng thái PENDING_PAYMENT")
    void createPaymentUrl_NotPending_ThrowsException() {
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        when(appointmentRepository.findByAppointmentCode("VNPAY123")).thenReturn(Optional.of(appointment));

        assertThrows(BadRequestException.class, () -> {
            vnPayService.createPaymentUrl("VNPAY123", request);
        });
    }

    @Test
    @DisplayName("Xử lý IPN phát hiện số tiền thanh toán không hợp lệ (Tampered Amount)")
    void processPaymentIpn_InvalidAmount_ReturnsRspCode04() {
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);
        when(appointmentRepository.findByAppointmentCode("VNPAY123")).thenReturn(Optional.of(appointment));

        Map<String, String> fields = new HashMap<>();
        fields.put("vnp_ResponseCode", "00");
        fields.put("vnp_TxnRef", "VNPAY123");
        fields.put("vnp_Amount", "100000"); // 1,000 VND instead of 300,000 VND

        String sign = VNPayConfig.hashAllFields(fields, secretKey);
        fields.put("vnp_SecureHash", sign);

        Map<String, String> ipnResult = vnPayService.processPaymentIpn(fields);

        assertNotNull(ipnResult);
        assertEquals("04", ipnResult.get("RspCode"));
        assertEquals("Invalid Amount", ipnResult.get("Message"));
        verify(bookingService, never()).confirmPayment(anyString());
    }

    @Test
    @DisplayName("Xử lý IPN thành công với chữ ký và số tiền hợp lệ")
    void processPaymentIpn_Success_ReturnsRspCode00() {
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);
        when(appointmentRepository.findByAppointmentCode("VNPAY123")).thenReturn(Optional.of(appointment));

        Map<String, String> fields = new HashMap<>();
        fields.put("vnp_ResponseCode", "00");
        fields.put("vnp_TxnRef", "VNPAY123");
        fields.put("vnp_Amount", "30000000"); // 300,000 * 100

        String sign = VNPayConfig.hashAllFields(fields, secretKey);
        fields.put("vnp_SecureHash", sign);

        Map<String, String> ipnResult = vnPayService.processPaymentIpn(fields);

        assertNotNull(ipnResult);
        assertEquals("00", ipnResult.get("RspCode"));
        assertEquals("Confirm Success", ipnResult.get("Message"));
        verify(bookingService, times(1)).confirmPayment("VNPAY123");
    }

    @Test
    @DisplayName("Xử lý IPN chữ ký không hợp lệ")
    void processPaymentIpn_InvalidChecksum_ReturnsRspCode97() {
        when(vnpayConfig.getHashSecret()).thenReturn(secretKey);

        Map<String, String> fields = new HashMap<>();
        fields.put("vnp_ResponseCode", "00");
        fields.put("vnp_TxnRef", "VNPAY123");
        fields.put("vnp_Amount", "30000000");
        fields.put("vnp_SecureHash", "WRONG_CHECKSUM");

        Map<String, String> ipnResult = vnPayService.processPaymentIpn(fields);

        assertNotNull(ipnResult);
        assertEquals("97", ipnResult.get("RspCode"));
        assertEquals("Invalid Checksum", ipnResult.get("Message"));
        verify(bookingService, never()).confirmPayment(anyString());
    }
}
