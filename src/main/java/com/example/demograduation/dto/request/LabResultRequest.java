package com.example.demograduation.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LabResultRequest {

    @NotNull(message = "Mã phiếu CLS không được trống")
    private Long labOrderId;

    private List<LabResultItemRequest> results;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LabResultItemRequest {

        @NotNull(message = "Mã chi tiết CLS không được trống")
        private Long labOrderItemId;

        private String resultText;     // Kết quả dạng mô tả

        private String resultValue;    // Giá trị (vd: "120 mg/dL")

        private String normalRange;    // Khoảng bình thường

        private String resultFileUrl;  // URL file ảnh (siêu âm, X-quang)

        private String resultNote;     // Ghi chú
    }
}
