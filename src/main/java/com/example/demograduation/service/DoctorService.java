package com.example.demograduation.service;

import com.example.demograduation.dto.request.ExaminationRequest;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.MedicalRecord;

import java.util.List;

public interface DoctorService {

    List<Appointment> getQueue(Long doctorId);

    Appointment startExamination(Long appointmentId, Long doctorUserId);

    MedicalRecord saveExamination(ExaminationRequest request, Long doctorUserId);

    Appointment callNextPatient(Long doctorUserId);
}
