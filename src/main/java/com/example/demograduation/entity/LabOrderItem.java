package com.example.demograduation.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "lab_order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class LabOrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_order_id", nullable = false)
    @JsonIgnoreProperties({"items", "hibernateLazyInitializer", "handler"})
    private LabOrder labOrder;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lab_service_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private LabService labService;

    @Column(precision = 10, scale = 2)
    private BigDecimal price; // Giá tại thời điểm chỉ định

    @Column(name = "result_text", columnDefinition = "TEXT")
    private String resultText; // Kết quả dạng text

    @Column(name = "result_value", length = 100)
    private String resultValue; // Giá trị kết quả (vd: "120 mg/dL")

    @Column(name = "normal_range", length = 100)
    private String normalRange; // Khoảng bình thường (vd: "70-100 mg/dL")

    @Column(name = "result_file_url", length = 500)
    private String resultFileUrl; // URL file ảnh kết quả (siêu âm, X-quang)

    @Column(name = "result_note", columnDefinition = "TEXT")
    private String resultNote; // Ghi chú của nhân viên XN

    @Column(name = "completed_at")
    private LocalDateTime completedAt;
}
