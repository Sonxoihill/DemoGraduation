package com.example.demograduation.service;

import com.example.demograduation.dto.request.GenerateSlotsRequest;
import com.example.demograduation.entity.Slot;

import java.time.LocalDate;
import java.util.List;

public interface SlotService {

    List<Slot> generateSlots(GenerateSlotsRequest request);

    List<Slot> getSlotsByDoctorAndDate(Long doctorId, LocalDate date);

    List<Slot> getAvailableSlots(Long doctorId, LocalDate date);
}
