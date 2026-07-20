package com.example.demograduation.service;

import com.example.demograduation.dto.request.GenerateSlotsRequest;
import com.example.demograduation.entity.Slot;

import java.time.LocalDate;
import java.util.List;

public interface SlotService {

    /**
     * Admin: Sinh slot hàng loạt cho bác sĩ
     */
    List<Slot> generateSlots(GenerateSlotsRequest request);

    /**
     * Public: Lấy danh sách slot theo bác sĩ và ngày
     */
    List<Slot> getSlotsByDoctorAndDate(Long doctorId, LocalDate date);

    /**
     * Public: Lấy danh sách slot trống
     */
    List<Slot> getAvailableSlots(Long doctorId, LocalDate date);
}
