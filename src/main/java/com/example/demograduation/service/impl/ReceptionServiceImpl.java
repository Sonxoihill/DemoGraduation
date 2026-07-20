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
import java.util.List;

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

        // Kiểm tra trạng thái
        if (appointment.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new BadRequestException("Lịch hẹn chưa được xác nhận thanh toán hoặc đã check-in");
        }

        // Kiểm tra đúng ngày hẹn
        if (!appointment.getSlot().getDate().equals(LocalDate.now())) {
            throw new BadRequestException("Lịch hẹn không phải hôm nay. Ngày hẹn: " +
                    appointment.getSlot().getDate());
        }

        // Cập nhật trạng thái
        appointment.setStatus(AppointmentStatus.CHECKED_IN);

        // Cấp số thứ tự hàng đợi (đếm số người đã check-in trong cùng phòng khám hôm nay + 1)
        Long doctorId = appointment.getSlot().getDoctor().getId();
        List<Appointment> checkedInToday = appointmentRepository
                .findBySlotDoctorIdAndStatusOrderByQueueNumberAsc(doctorId, AppointmentStatus.CHECKED_IN);
        int queueNumber = checkedInToday.size() + 1;
        appointment.setQueueNumber(queueNumber);

        appointmentRepository.save(appointment);

        // Gửi thông báo real-time đến màn hình bác sĩ qua WebSocket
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

        // Kiểm tra đã nhập chưa
        if (vitalSignRepository.findByAppointmentId(request.getAppointmentId()).isPresent()) {
            throw new BadRequestException("Đã nhập chỉ số sinh tồn cho lịch hẹn này");
        }

        VitalSign vitalSign = VitalSign.builder()
                .appointment(appointment)
                .weight(request.getWeight())
                .height(request.getHeight())
                .bloodPressure(request.getBloodPressure())
                .pulse(request.getPulse())
                .build();

        return vitalSignRepository.save(vitalSign);
    }

    @Override
    @Transactional(readOnly = true)
    public Appointment findAppointmentByPhone(String phone) {
        // Tìm lịch hẹn CONFIRMED hôm nay theo SĐT
        // Cần tìm qua PatientProfile -> phoneNumber
        throw new UnsupportedOperationException("Sẽ triển khai khi cần");
    }

    // Inner class cho WebSocket message
    public record QueueUpdate(String patientName, int queueNumber, Long appointmentId, Long doctorId) {}
}
