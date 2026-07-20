package com.example.demograduation.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GenerateSlotsRequest {

    @NotNull(message = "Mã bác sĩ không được để trống")
    private Long doctorId;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate startDate;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDate endDate;

    /** Thời lượng mỗi slot (phút), mặc định 15 */
    @Builder.Default
    private Integer slotDurationMinutes = 15;

    /** true = sinh slot ca sáng (08:00-12:00) */
    @Builder.Default
    private Boolean morningShift = true;

    /** true = sinh slot ca chiều (13:30-17:30) */
    @Builder.Default
    private Boolean afternoonShift = true;
}
