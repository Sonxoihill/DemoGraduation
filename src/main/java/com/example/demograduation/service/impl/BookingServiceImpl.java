package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.BookingRequest;
import com.example.demograduation.entity.*;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.enums.SlotStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.exception.SlotAlreadyBookedException;
import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.PatientProfileRepository;
import com.example.demograduation.repository.SlotRepository;
import com.example.demograduation.service.BookingService;
import com.example.demograduation.service.EmailService;
import com.example.demograduation.util.QrCodeGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingServiceImpl implements BookingService {

    private final SlotRepository slotRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientProfileRepository profileRepository;
    private final QrCodeGenerator qrCodeGenerator;
    private final EmailService emailService;

    @Override
    @Transactional
    public Appointment bookAppointment(Long userId, BookingRequest request) {
        // 1. Kiểm tra hồ sơ bệnh nhân thuộc user này
        PatientProfile profile = profileRepository.findById(request.getProfileId())
                .orElseThrow(() -> new ResourceNotFoundException("Hồ sơ bệnh nhân", "id", request.getProfileId()));

        if (!profile.getUser().getId().equals(userId)) {
            throw new BadRequestException("Bạn không có quyền đặt lịch cho hồ sơ này");
        }

        // 2. Lấy slot và kiểm tra trạng thái
        Slot slot = slotRepository.findById(request.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot khám", "id", request.getSlotId()));

        if (slot.getStatus() != SlotStatus.AVAILABLE) {
            throw new SlotAlreadyBookedException();
        }

        try {
            // 3. Đặt trạng thái slot thành RESERVED (Optimistic Lock tự động kiểm tra version)
            slot.setStatus(SlotStatus.RESERVED);
            slotRepository.save(slot);

            // 4. Tạo Appointment
            String appointmentCode = UUID.randomUUID().toString().substring(0, 8).toUpperCase();

            Appointment appointment = Appointment.builder()
                    .appointmentCode(appointmentCode)
                    .patientProfile(profile)
                    .slot(slot)
                    .symptoms(request.getSymptoms())
                    .status(AppointmentStatus.PENDING_PAYMENT)
                    .build();

            return appointmentRepository.save(appointment);

        } catch (ObjectOptimisticLockingFailureException e) {
            // 2 người đặt cùng lúc -> người thứ 2 sẽ nhận exception này
            log.warn("Optimistic locking failure cho slot {}: {}", request.getSlotId(), e.getMessage());
            throw new SlotAlreadyBookedException();
        }
    }

    @Override
    @Transactional
    public Appointment confirmPayment(String appointmentCode) {
        Appointment appointment = appointmentRepository.findByAppointmentCode(appointmentCode)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "mã", appointmentCode));

        if (appointment.getStatus() != AppointmentStatus.PENDING_PAYMENT) {
            throw new BadRequestException("Lịch hẹn không ở trạng thái chờ thanh toán");
        }

        appointment.setStatus(AppointmentStatus.CONFIRMED);

        // Sinh QR Code
        try {
            byte[] qrCodeImage = qrCodeGenerator.generateQrCodeImage(appointmentCode);
            appointment.setQrCodeUrl(appointmentCode); // Lưu mã để tra cứu

            // Gửi email xác nhận (async)
            Slot slot = appointment.getSlot();
            Doctor doctor = slot.getDoctor();
            String dateTime = slot.getDate().toString() + " " +
                    slot.getStartTime().toString() + " - " + slot.getEndTime().toString();

            emailService.sendBookingConfirmation(
                    appointment.getPatientProfile().getUser().getEmail(),
                    appointment.getPatientProfile().getFullName(),
                    appointmentCode,
                    doctor.getUser().getFullName(),
                    doctor.getDepartment().getName(),
                    dateTime,
                    qrCodeImage
            );
        } catch (Exception e) {
            log.error("Lỗi sinh QR Code hoặc gửi email: {}", e.getMessage());
        }

        return appointmentRepository.save(appointment);
    }

    @Override
    @Transactional
    public void cancelAppointment(Long appointmentId, Long userId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", appointmentId));

        if (!appointment.getPatientProfile().getUser().getId().equals(userId)) {
            throw new BadRequestException("Bạn không có quyền hủy lịch hẹn này");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED ||
                appointment.getStatus() == AppointmentStatus.IN_PROGRESS) {
            throw new BadRequestException("Không thể hủy lịch hẹn đang hoặc đã khám");
        }

        // Giải phóng slot
        Slot slot = appointment.getSlot();
        slot.setStatus(SlotStatus.AVAILABLE);
        slotRepository.save(slot);

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getAppointmentsByUser(Long userId) {
        return appointmentRepository.findByPatientProfileUserIdOrderByBookingTimeDesc(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public Appointment findByAppointmentCode(String appointmentCode) {
        return appointmentRepository.findByAppointmentCode(appointmentCode)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "mã", appointmentCode));
    }
}
