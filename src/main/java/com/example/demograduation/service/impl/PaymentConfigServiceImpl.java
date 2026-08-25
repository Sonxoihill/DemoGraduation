package com.example.demograduation.service.impl;

import com.example.demograduation.entity.PaymentConfig;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.repository.PaymentConfigRepository;
import com.example.demograduation.service.PaymentConfigService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentConfigServiceImpl implements PaymentConfigService {

    private final PaymentConfigRepository paymentConfigRepository;

    @Override
    @Transactional(readOnly = true)
    public PaymentConfig getPaymentConfig() {
        return paymentConfigRepository.findFirstByOrderByIdAsc()
                .orElseGet(this::createDefaultConfig);
    }

    @Override
    @Transactional
    public PaymentConfig updatePaymentConfig(PaymentConfig request) {
        if (request.getBankId() == null || request.getBankId().trim().isEmpty()) {
            throw new BadRequestException("Mã ngân hàng (Bank ID) không được để trống");
        }
        if (request.getAccountNo() == null || request.getAccountNo().trim().isEmpty()) {
            throw new BadRequestException("Số tài khoản ngân hàng không được để trống");
        }
        if (request.getAccountName() == null || request.getAccountName().trim().isEmpty()) {
            throw new BadRequestException("Tên chủ tài khoản không được để trống");
        }

        PaymentConfig config = paymentConfigRepository.findFirstByOrderByIdAsc()
                .orElseGet(PaymentConfig::new);

        config.setBankId(request.getBankId().trim().toUpperCase());
        config.setBankName(request.getBankName() != null ? request.getBankName().trim() : request.getBankId().trim());
        config.setAccountNo(request.getAccountNo().trim().replaceAll("\\s+", ""));
        config.setAccountName(request.getAccountName().trim().toUpperCase());
        config.setTemplate(request.getTemplate() != null && !request.getTemplate().trim().isEmpty() 
                ? request.getTemplate().trim() : "compact2");
        config.setTransferSyntax(request.getTransferSyntax() != null && !request.getTransferSyntax().trim().isEmpty() 
                ? request.getTransferSyntax().trim().toUpperCase() : "KHAM");

        PaymentConfig saved = paymentConfigRepository.save(config);
        log.info("Đã cập nhật cấu hình thanh toán VietQR: Ngân hàng {}, STK {}", saved.getBankId(), saved.getAccountNo());
        return saved;
    }

    private PaymentConfig createDefaultConfig() {
        PaymentConfig defaultConfig = PaymentConfig.builder()
                .bankId("MB")
                .bankName("Ngân hàng TMCP Quân Đội (MB Bank)")
                .accountNo("0388888888")
                .accountName("BV DAKHOA MINI-HIS")
                .template("compact2")
                .transferSyntax("KHAM")
                .build();
        return paymentConfigRepository.save(defaultConfig);
    }
}
