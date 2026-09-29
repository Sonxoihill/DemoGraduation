package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.StockImportRequest;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.entity.StockImport;
import com.example.demograduation.entity.StockImportItem;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.repository.StockImportItemRepository;
import com.example.demograduation.repository.StockImportRepository;
import com.example.demograduation.service.StockImportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class StockImportServiceImpl implements StockImportService {

    private final StockImportRepository stockImportRepository;
    private final StockImportItemRepository stockImportItemRepository;
    private final MedicationRepository medicationRepository;

    @Override
    @Transactional
    public StockImport createStockImport(StockImportRequest request, String importedBy) {
        String importCode = "IMP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        StockImport stockImport = StockImport.builder()
                .importCode(importCode)
                .supplierName(request.getSupplierName())
                .importedBy(importedBy)
                .note(request.getNote())
                .totalAmount(BigDecimal.ZERO)
                .build();

        stockImport = stockImportRepository.save(stockImport);

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<StockImportItem> items = new ArrayList<>();

        for (StockImportRequest.StockImportItemRequest itemReq : request.getItems()) {
            Medication medication = medicationRepository.findById(itemReq.getMedicationId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Thuốc", "id", itemReq.getMedicationId()));

            StockImportItem item = StockImportItem.builder()
                    .stockImport(stockImport)
                    .medication(medication)
                    .quantity(itemReq.getQuantity())
                    .importPrice(itemReq.getImportPrice())
                    .expirationDate(itemReq.getExpirationDate())
                    .batchNumber(itemReq.getBatchNumber())
                    .build();

            items.add(item);

            // Cập nhật tồn kho
            medication.setStockQuantity(medication.getStockQuantity() + itemReq.getQuantity());

            // Cập nhật hạn sử dụng nếu lô mới có hạn gần hơn
            if (itemReq.getExpirationDate() != null) {
                if (medication.getExpirationDate() == null ||
                        itemReq.getExpirationDate().isBefore(medication.getExpirationDate())) {
                    medication.setExpirationDate(itemReq.getExpirationDate());
                }
            }

            medicationRepository.save(medication);

            if (itemReq.getImportPrice() != null) {
                totalAmount = totalAmount.add(
                        itemReq.getImportPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));
            }

            log.info("Nhập kho: {} x{} (lô: {}) → Tồn kho mới: {}",
                    medication.getName(), itemReq.getQuantity(),
                    itemReq.getBatchNumber(), medication.getStockQuantity());
        }

        stockImportItemRepository.saveAll(items);
        stockImport.setTotalAmount(totalAmount);
        stockImport.setItems(items);
        stockImport = stockImportRepository.save(stockImport);

        log.info("Đã tạo phiếu nhập kho {}: {} thuốc, tổng {} VNĐ",
                importCode, items.size(), totalAmount);

        return stockImport;
    }

    @Override
    @Transactional(readOnly = true)
    public List<StockImport> getAllStockImports() {
        return stockImportRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    @Transactional(readOnly = true)
    public StockImport getStockImportById(Long id) {
        return stockImportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Phiếu nhập kho", "id", id));
    }
}
