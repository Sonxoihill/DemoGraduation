package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.GenerateSlotsRequest;
import com.example.demograduation.entity.Doctor;
import com.example.demograduation.entity.Slot;
import com.example.demograduation.enums.SlotStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.DoctorRepository;
import com.example.demograduation.repository.SlotRepository;
import com.example.demograduation.service.SlotService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SlotServiceImpl implements SlotService {

    private final SlotRepository slotRepository;
    private final DoctorRepository doctorRepository;

    // Ca sáng: 08:00 - 12:00
    private static final LocalTime MORNING_START = LocalTime.of(8, 0);
    private static final LocalTime MORNING_END = LocalTime.of(12, 0);

    // Ca chiều: 13:30 - 17:30
    private static final LocalTime AFTERNOON_START = LocalTime.of(13, 30);
    private static final LocalTime AFTERNOON_END = LocalTime.of(17, 30);

    @Override
    @Transactional
    public List<Slot> generateSlots(GenerateSlotsRequest request) {
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Bác sĩ", "id", request.getDoctorId()));

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException("Ngày kết thúc phải sau ngày bắt đầu");
        }

        int slotDuration = request.getSlotDurationMinutes() != null ? request.getSlotDurationMinutes() : 15;
        List<Slot> allSlots = new ArrayList<>();

        // Lặp qua từng ngày trong khoảng
        LocalDate currentDate = request.getStartDate();
        while (!currentDate.isAfter(request.getEndDate())) {

            // Ca sáng
            if (Boolean.TRUE.equals(request.getMorningShift())) {
                allSlots.addAll(generateSlotsForShift(doctor, currentDate,
                        MORNING_START, MORNING_END, slotDuration));
            }

            // Ca chiều
            if (Boolean.TRUE.equals(request.getAfternoonShift())) {
                allSlots.addAll(generateSlotsForShift(doctor, currentDate,
                        AFTERNOON_START, AFTERNOON_END, slotDuration));
            }

            currentDate = currentDate.plusDays(1);
        }

        List<Slot> savedSlots = slotRepository.saveAll(allSlots);
        log.info("Đã tạo {} slot cho bác sĩ {} từ {} đến {}",
                savedSlots.size(), doctor.getUser().getFullName(),
                request.getStartDate(), request.getEndDate());

        return savedSlots;
    }

    private List<Slot> generateSlotsForShift(Doctor doctor, LocalDate date,
                                              LocalTime shiftStart, LocalTime shiftEnd,
                                              int durationMinutes) {
        List<Slot> slots = new ArrayList<>();
        LocalTime currentTime = shiftStart;

        // Kiểm tra slot đã tồn tại chưa (tránh trùng)
        List<Slot> existingSlots = slotRepository.findByDoctorIdAndDate(doctor.getId(), date);

        while (currentTime.plusMinutes(durationMinutes).compareTo(shiftEnd) <= 0) {
            LocalTime endTime = currentTime.plusMinutes(durationMinutes);

            // Kiểm tra không trùng lịch
            final LocalTime checkTime = currentTime;
            boolean exists = existingSlots.stream()
                    .anyMatch(s -> s.getStartTime().equals(checkTime));

            if (!exists) {
                Slot slot = Slot.builder()
                        .doctor(doctor)
                        .date(date)
                        .startTime(currentTime)
                        .endTime(endTime)
                        .status(SlotStatus.AVAILABLE)
                        .build();
                slots.add(slot);
            }

            currentTime = endTime;
        }

        return slots;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Slot> getSlotsByDoctorAndDate(Long doctorId, LocalDate date) {
        return slotRepository.findByDoctorIdAndDate(doctorId, date);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Slot> getAvailableSlots(Long doctorId, LocalDate date) {
        return slotRepository.findByDoctorIdAndDateAndStatus(doctorId, date, SlotStatus.AVAILABLE);
    }
}
