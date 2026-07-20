package com.example.demograduation.entity;

import com.example.demograduation.enums.SlotStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "slots", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"doctor_id", "date", "start_time"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Slot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;

    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    @Builder.Default
    private SlotStatus status = SlotStatus.AVAILABLE;

    /**
     * Optimistic Locking - tự động tăng version mỗi khi update.
     * Khi 2 request cùng cố gắng book 1 slot, request thứ 2 sẽ nhận
     * ObjectOptimisticLockingFailureException.
     */
    @Version
    @Column(nullable = false)
    @Builder.Default
    private Integer version = 0;
}
