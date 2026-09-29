package com.example.demograduation.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StockImportRequest {

    private String supplierName;

    private String note;

    @NotEmpty(message = "Phải có ít nhất một thuốc trong phiếu nhập kho")
    private List<StockImportItemRequest> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class StockImportItemRequest {

        @NotNull(message = "Mã thuốc không được trống")
        private Long medicationId;

        @NotNull(message = "Số lượng không được trống")
        @Positive(message = "Số lượng phải lớn hơn 0")
        private Integer quantity;

        private BigDecimal importPrice;

        private LocalDate expirationDate;

        private String batchNumber;
    }
}
