package com.example.demograduation.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookingRequest {

    @NotNull(message = "Hồ sơ bệnh nhân không được để trống")
    private Long profileId;

    @NotNull(message = "Slot giờ khám không được để trống")
    private Long slotId;

    private String symptoms;
}
