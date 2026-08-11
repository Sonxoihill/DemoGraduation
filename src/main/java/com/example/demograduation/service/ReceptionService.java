package com.example.demograduation.service;

import com.example.demograduation.dto.request.VitalSignRequest;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.VitalSign;

public interface ReceptionService {

    Appointment checkIn(String appointmentCode);

    VitalSign saveVitalSigns(VitalSignRequest request);

    Appointment findAppointmentByPhone(String phone);
}
