package com.example.demograduation.service;

import com.example.demograduation.dto.request.StockImportRequest;
import com.example.demograduation.entity.StockImport;

import java.util.List;

public interface StockImportService {

    /** Tạo phiếu nhập kho */
    StockImport createStockImport(StockImportRequest request, String importedBy);

    /** Danh sách phiếu nhập kho */
    List<StockImport> getAllStockImports();

    /** Chi tiết phiếu nhập kho */
    StockImport getStockImportById(Long id);
}
