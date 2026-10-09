package com.example.demograduation.service.impl;

import com.example.demograduation.config.VNPayConfig;
import com.example.demograduation.dto.response.VNPayPaymentResponse;
import com.example.demograduation.dto.response.VNPayReturnResponse;
import com.example.demograduation.entity.Invoice;
import com.example.demograduation.enums.InvoiceStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.InvoiceRepository;
import com.example.demograduation.service.InvoiceService;
import com.example.demograduation.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

/**
 * VNPay được dùng để thanh toán HÓA ĐƠN (Invoice) sau khi bệnh nhân hoàn tất khám,
 * sử dụng các dịch vụ khám lâm sàng, cận lâm sàng và nhận thuốc.
 * Không còn dùng để thanh toán lịch hẹn tại thời điểm đặt lịch.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VNPayServiceImpl implements VNPayService {

    private final VNPayConfig vnpayConfig;
    private final InvoiceRepository invoiceRepository;
    private final InvoiceService invoiceService;

    @Override
    public VNPayPaymentResponse createPaymentUrl(Long invoiceId, HttpServletRequest request) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Hóa đơn", "id", invoiceId));

        if (invoice.getStatus() != InvoiceStatus.PENDING) {
            throw new BadRequestException("Hóa đơn không ở trạng thái chờ thanh toán (trạng thái hiện tại: "
                    + invoice.getStatus() + ")");
        }

        BigDecimal totalAmount = invoice.getTotalAmount();
        long amountInVND = totalAmount.longValue() * 100L; // VNPAY tính đơn vị * 100

        // Dùng invoiceCode làm TxnRef để định danh giao dịch
        String txnRef = invoice.getInvoiceCode();

        Map<String, String> vnpParams = new HashMap<>();
        vnpParams.put("vnp_Version", VNPayConfig.VNP_VERSION);
        vnpParams.put("vnp_Command", VNPayConfig.VNP_COMMAND);
        vnpParams.put("vnp_TmnCode", vnpayConfig.getTmnCode());
        vnpParams.put("vnp_Amount", String.valueOf(amountInVND));
        vnpParams.put("vnp_CurrCode", VNPayConfig.VNP_CURRENCY);
        vnpParams.put("vnp_TxnRef", txnRef);
        vnpParams.put("vnp_OrderInfo", "Thanh toan hoa don " + txnRef
                + " - " + invoice.getPatientName());
        vnpParams.put("vnp_OrderType", VNPayConfig.VNP_ORDER_TYPE);
        vnpParams.put("vnp_Locale", VNPayConfig.VNP_LOCALE);
        vnpParams.put("vnp_ReturnUrl", vnpayConfig.getReturnUrl());
        vnpParams.put("vnp_IpAddr", VNPayConfig.getIpAddress(request));

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT-7"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(TimeZone.getTimeZone("Etc/GMT-7"));
        String vnpCreateDate = formatter.format(cld.getTime());
        vnpParams.put("vnp_CreateDate", vnpCreateDate);

        cld.add(Calendar.MINUTE, 15);
        String vnpExpireDate = formatter.format(cld.getTime());
        vnpParams.put("vnp_ExpireDate", vnpExpireDate);

        List<String> fieldNames = new ArrayList<>(vnpParams.keySet());
        Collections.sort(fieldNames);

        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();

        for (String fieldName : fieldNames) {
            String fieldValue = vnpParams.get(fieldName);
            if (fieldValue != null && !fieldValue.trim().isEmpty()) {
                if (!hashData.isEmpty()) {
                    hashData.append('&');
                    query.append('&');
                }
                hashData.append(fieldName).append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.UTF_8));
                query.append(URLEncoder.encode(fieldName, StandardCharsets.UTF_8))
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.UTF_8));
            }
        }

        String queryUrl = query.toString();
        String vnpSecureHash = VNPayConfig.hmacSHA512(vnpayConfig.getHashSecret(), hashData.toString());
        queryUrl += "&vnp_SecureHash=" + vnpSecureHash;
        String paymentUrl = vnpayConfig.getPayUrl() + "?" + queryUrl;

        log.info("Tạo URL thanh toán VNPAY cho hóa đơn {}: {} VNĐ", txnRef, totalAmount);

        return VNPayPaymentResponse.builder()
                .paymentUrl(paymentUrl)
                .invoiceCode(txnRef)
                .amount(totalAmount)
                .message("Tạo URL thanh toán VNPAY thành công")
                .build();
    }

    @Override
    public VNPayReturnResponse processPaymentReturn(Map<String, String> queryParams) {
        Map<String, String> fields = new HashMap<>();
        for (Map.Entry<String, String> entry : queryParams.entrySet()) {
            if (entry.getKey() != null && entry.getKey().startsWith("vnp_")) {
                fields.put(entry.getKey(), entry.getValue());
            }
        }

        String vnpSecureHash = fields.remove("vnp_SecureHash");
        fields.remove("vnp_SecureHashType");

        String signValue = VNPayConfig.hashAllFields(fields, vnpayConfig.getHashSecret());
        String responseCode = fields.get("vnp_ResponseCode");
        String invoiceCode = fields.get("vnp_TxnRef");
        String transactionNo = fields.get("vnp_TransactionNo");
        String bankCode = fields.get("vnp_BankCode");
        String rawAmount = fields.get("vnp_Amount");
        String payDate = fields.get("vnp_PayDate");

        BigDecimal amount = (rawAmount != null)
                ? new BigDecimal(rawAmount).divide(BigDecimal.valueOf(100))
                : BigDecimal.ZERO;

        boolean isSignatureValid = signValue.equalsIgnoreCase(vnpSecureHash);

        if (!isSignatureValid) {
            log.warn("Chữ ký VNPAY không hợp lệ cho hóa đơn {}", invoiceCode);
            return VNPayReturnResponse.builder()
                    .success(false)
                    .responseCode(responseCode)
                    .message("Chữ ký giao dịch không hợp lệ (Sai checksum)")
                    .invoiceCode(invoiceCode)
                    .transactionNo(transactionNo)
                    .bankCode(bankCode)
                    .amount(amount)
                    .payDate(payDate)
                    .build();
        }

        if ("00".equals(responseCode)) {
            log.info("VNPAY thanh toán hóa đơn {} thành công", invoiceCode);
            Invoice paidInvoice = invoiceRepository.findByInvoiceCode(invoiceCode)
                    .orElseThrow(() -> new ResourceNotFoundException("Hóa đơn", "mã", invoiceCode));

            if (paidInvoice.getStatus() == InvoiceStatus.PENDING) {
                invoiceService.confirmPayment(paidInvoice.getId(), "VNPAY");
                // Reload để lấy dữ liệu mới nhất
                paidInvoice = invoiceRepository.findByInvoiceCode(invoiceCode).orElse(paidInvoice);
            }

            return VNPayReturnResponse.builder()
                    .success(true)
                    .responseCode(responseCode)
                    .message("Thanh toán hóa đơn thành công qua VNPAY")
                    .invoiceCode(invoiceCode)
                    .transactionNo(transactionNo)
                    .bankCode(bankCode)
                    .amount(amount)
                    .payDate(payDate)
                    .invoice(paidInvoice)
                    .build();
        } else {
            String message = getResponseMessage(responseCode);
            log.warn("Giao dịch VNPAY không thành công: Mã lỗi {}, Hóa đơn {}", responseCode, invoiceCode);

            return VNPayReturnResponse.builder()
                    .success(false)
                    .responseCode(responseCode)
                    .message(message)
                    .invoiceCode(invoiceCode)
                    .transactionNo(transactionNo)
                    .bankCode(bankCode)
                    .amount(amount)
                    .payDate(payDate)
                    .build();
        }
    }

    @Override
    public Map<String, String> processPaymentIpn(Map<String, String> queryParams) {
        Map<String, String> fields = new HashMap<>();
        for (Map.Entry<String, String> entry : queryParams.entrySet()) {
            if (entry.getKey() != null && entry.getKey().startsWith("vnp_")) {
                fields.put(entry.getKey(), entry.getValue());
            }
        }

        String vnpSecureHash = fields.remove("vnp_SecureHash");
        fields.remove("vnp_SecureHashType");

        String signValue = VNPayConfig.hashAllFields(fields, vnpayConfig.getHashSecret());
        String responseCode = fields.get("vnp_ResponseCode");
        String invoiceCode = fields.get("vnp_TxnRef");

        Map<String, String> response = new HashMap<>();

        if (!signValue.equalsIgnoreCase(vnpSecureHash)) {
            response.put("RspCode", "97");
            response.put("Message", "Invalid Checksum");
            return response;
        }

        Optional<Invoice> invoiceOpt = invoiceRepository.findByInvoiceCode(invoiceCode);
        if (invoiceOpt.isEmpty()) {
            response.put("RspCode", "01");
            response.put("Message", "Order not Found");
            return response;
        }

        Invoice invoice = invoiceOpt.get();

        // Kiểm tra tính toàn vẹn số tiền
        String rawAmount = fields.get("vnp_Amount");
        if (rawAmount != null) {
            long paidAmount = Long.parseLong(rawAmount) / 100L;
            if (paidAmount != invoice.getTotalAmount().longValue()) {
                log.warn("Số tiền không khớp hóa đơn {}: nhận {}, mong đợi {}",
                        invoiceCode, paidAmount, invoice.getTotalAmount());
                response.put("RspCode", "04");
                response.put("Message", "Invalid Amount");
                return response;
            }
        }

        if ("00".equals(responseCode)) {
            if (invoice.getStatus() == InvoiceStatus.PENDING) {
                invoiceService.confirmPayment(invoice.getId(), "VNPAY");
                response.put("RspCode", "00");
                response.put("Message", "Confirm Success");
            } else {
                response.put("RspCode", "02");
                response.put("Message", "Order already confirmed");
            }
        } else {
            response.put("RspCode", "00");
            response.put("Message", "Confirm Success");
        }

        return response;
    }

    private String getResponseMessage(String responseCode) {
        if (responseCode == null) return "Lỗi không xác định";
        return switch (responseCode) {
            case "00" -> "Giao dịch thành công";
            case "07" -> "Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường).";
            case "09" -> "Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking tại ngân hàng.";
            case "10" -> "Khách hàng xác thực thông tin thẻ/tài khoản không đúng quá 3 lần.";
            case "11" -> "Đã hết hạn chờ thanh toán. Xin vui lòng thực hiện lại giao dịch.";
            case "12" -> "Thẻ/Tài khoản của khách hàng bị khóa.";
            case "13" -> "Quý khách nhập sai mật khẩu xác thực giao dịch (OTP).";
            case "24" -> "Khách hàng đã hủy giao dịch thanh toán.";
            case "51" -> "Tài khoản không đủ số dư để thực hiện giao dịch.";
            case "65" -> "Tài khoản đã vượt quá hạn mức giao dịch trong ngày.";
            case "75" -> "Ngân hàng thanh toán đang bảo trì.";
            case "79" -> "Khách hàng nhập sai mật khẩu thanh toán quá số lần quy định.";
            default -> "Giao dịch thất bại (Mã lỗi: " + responseCode + ")";
        };
    }
}
