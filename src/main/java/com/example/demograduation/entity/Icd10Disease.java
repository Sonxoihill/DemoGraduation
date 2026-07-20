package com.example.demograduation.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "icd10_diseases")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Icd10Disease {

    @Id
    @Column(length = 10)
    private String code;

    @Column(nullable = false, length = 255)
    private String name;

    @Column(name = "name_vi", length = 255)
    private String nameVi;
}
