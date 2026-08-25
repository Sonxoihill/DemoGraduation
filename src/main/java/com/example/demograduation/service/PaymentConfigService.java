package com.example.demograduation.service;

import com.example.demograduation.entity.PaymentConfig;

public interface PaymentConfigService {

    PaymentConfig getPaymentConfig();

    PaymentConfig updatePaymentConfig(PaymentConfig request);
}
