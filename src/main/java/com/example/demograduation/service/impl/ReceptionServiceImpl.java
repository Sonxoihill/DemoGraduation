package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.VitalSignRequest;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.VitalSign;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.VitalSignRepository;
import com.example.demograduation.service.ReceptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReceptionServiceImpl implements ReceptionService {

    private final AppointmentRepository appointmentRepository;
    private final VitalSignRepository vitalSignRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public Appointment checkIn(String appointmentCode) {
        Appointment appointment = appointmentRepository.findByAppointmentCode(appointmentCode)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "mã", appointmentCode));

        if (appointment.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new BadRequestException("Lịch hẹn không ở trạng thái có thể check-in (trạng thái hiện tại: "
                    + appointment.getStatus() + ")");
        }

        if (!appointment.getSlot().getDate().equals(LocalDate.now())) {
            throw new BadRequestException("Lịch hẹn không phải hôm nay. Ngày hẹn: " +
                    appointment.getSlot().getDate());
        }

        appointment.setStatus(AppointmentStatus.CHECKED_IN);

        Long doctorId = appointment.getSlot().getDoctor().getId();
        // Đếm tất cả BN đã check-in trong ngày (bao gồm CHECKED_IN, IN_PROGRESS, COMPLETED)
        // để đảm bảo số thứ tự tăng dần liên tục, không bị trùng
        long countCheckedIn = appointmentRepository.countCheckedInTodayByDoctor(
                doctorId, LocalDate.now());
        int queueNumber = (int) countCheckedIn + 1;
        appointment.setQueueNumber(queueNumber);

        appointmentRepository.save(appointment);

        Integer departmentId = appointment.getSlot().getDoctor().getDepartment().getId();
        messagingTemplate.convertAndSend(
                "/topic/queue/" + departmentId,
                new QueueUpdate(
                        appointment.getPatientProfile().getFullName(),
                        queueNumber,
                        appointment.getId(),
                        doctorId
                )
        );

        log.info("Check-in thành công: {} - Số thứ tự: {}",
                appointment.getPatientProfile().getFullName(), queueNumber);

        return appointment;
    }

    @Override
    @Transactional
    public VitalSign saveVitalSigns(VitalSignRequest request) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", request.getAppointmentId()));

        if (appointment.getStatus() != AppointmentStatus.CHECKED_IN) {
            throw new BadRequestException("Bệnh nhân chưa check-in");
        }

        if (vitalSignRepository.findByAppointmentId(request.getAppointmentId()).isPresent()) {
            throw new BadRequestException("Đã nhập chỉ số sinh tồn cho lịch hẹn này");
        }

        VitalSign vitalSign = VitalSign.builder()
                .appointment(appointment)
                .weight(request.getWeight())
                .height(request.getHeight())
                .bloodPressure(request.getBloodPressure())
                .pulse(request.getPulse())
                .temperature(request.getTemperature())
                .build();

        return vitalSignRepository.save(vitalSign);
    }

    @Override
    @Transactional(readOnly = true)
    public Appointment findAppointmentByPhone(String phone) {
        return appointmentRepository.findTodayConfirmedByPhone(phone, LocalDate.now())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Lịch hẹn", "SĐT", phone + " (hôm nay, trạng thái CONFIRMED)"));
    }

    public record QueueUpdate(String patientName, int queueNumber, Long appointmentId, Long doctorId) {}
}
