package com.example.demograduation.dto.request;

import jakarta.validation.constraints.NotBlank;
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
public class PatientProfileRequest {

    @NotBlank(message = "Họ và tên không được để trống")
    private String fullName;

    private String gender;

    private LocalDate dob;

    private String phoneNumber;

    private String identityCard;

    private String relationship;
}
