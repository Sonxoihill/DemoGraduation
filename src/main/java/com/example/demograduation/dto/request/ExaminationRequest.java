package com.example.demograduation.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExaminationRequest {

    @NotNull(message = "Mã lịch hẹn không được để trống")
    private Long appointmentId;

    @NotBlank(message = "Mã ICD-10 không được để trống")
    private String icd10Code;

    private String clinicalNotes;

    private String diagnosisConclusion;

    private List<PrescriptionItemRequest> prescriptionItems;
}
