package com.example.demograduation.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "payment_configs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Mã ngân hàng VietQR (VD: MB, VCB, TCB, ICB, ACB, VPB, TPB, BIDV, STB,...) */
    @Column(nullable = false, length = 50)
    private String bankId;

    /** Tên đầy đủ của ngân hàng */
    @Column(nullable = false, length = 150)
    private String bankName;

    /** Số tài khoản ngân hàng thụ hưởng */
    @Column(nullable = false, length = 50)
    private String accountNo;

    /** Tên chủ tài khoản (in hoa không dấu) */
    @Column(nullable = false, length = 150)
    private String accountName;

    /** Mẫu giao diện VietQR: compact2, compact, qr_only, print */
    @Column(length = 30)
    @Builder.Default
    private String template = "compact2";

    /** Tiền tố nội dung chuyển khoản (VD: KHAM) */
    @Column(length = 50)
    @Builder.Default
    private String transferSyntax = "KHAM";

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
