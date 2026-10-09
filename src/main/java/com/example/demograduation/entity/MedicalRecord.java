package com.example.demograduation.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "medical_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class MedicalRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "appointment_id", nullable = false, unique = true)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Appointment appointment;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "icd10_code")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Icd10Disease icd10Disease;

    @Column(name = "clinical_notes", columnDefinition = "TEXT")
    private String clinicalNotes;

    @Column(name = "diagnosis_conclusion", columnDefinition = "TEXT")
    private String diagnosisConclusion;

    @OneToMany(mappedBy = "medicalRecord", fetch = FetchType.LAZY)
    @JsonIgnoreProperties({"medicalRecord", "hibernateLazyInitializer", "handler"})
    @Builder.Default
    private List<PrescriptionItem> prescriptionItems = new ArrayList<>();

    @Transient
    private Invoice invoice;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
