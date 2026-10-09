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

    /**
     * Đặt lịch khám — không yêu cầu thanh toán trước.
     * Sau khi đặt thành công, trạng thái = CONFIRMED ngay và gửi QR Code qua email.
     * Thanh toán sẽ được thực hiện tại quầy sau khi hoàn tất khám + phát thuốc.
     */
    @Override
    @Transactional
    public Appointment bookAppointment(Long userId, BookingRequest request) {
        PatientProfile profile = profileRepository.findById(request.getProfileId())
                .orElseThrow(() -> new ResourceNotFoundException("Hồ sơ bệnh nhân", "id", request.getProfileId()));

        if (!profile.getUser().getId().equals(userId)) {
            throw new BadRequestException("Bạn không có quyền đặt lịch cho hồ sơ này");
        }

        Slot slot = slotRepository.findById(request.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot khám", "id", request.getSlotId()));

        if (slot.getStatus() != SlotStatus.AVAILABLE) {
            throw new SlotAlreadyBookedException();
        }

        try {
            slot.setStatus(SlotStatus.RESERVED);
            slotRepository.save(slot);

            String appointmentCode = UUID.randomUUID().toString().substring(0, 8).toUpperCase();

            Appointment appointment = Appointment.builder()
                    .appointmentCode(appointmentCode)
                    .patientProfile(profile)
                    .slot(slot)
                    .symptoms(request.getSymptoms())
                    .status(AppointmentStatus.CONFIRMED)   // Xác nhận ngay, không chờ thanh toán
                    .qrCodeUrl(appointmentCode)
                    .build();

            appointment = appointmentRepository.save(appointment);

            // Gửi QR Code qua email ngay sau khi đặt lịch thành công
            try {
                byte[] qrCodeImage = qrCodeGenerator.generateQrCodeImage(appointmentCode);
                Doctor doctor = slot.getDoctor();
                String dateTime = slot.getDate().toString() + " "
                        + slot.getStartTime().toString() + " - " + slot.getEndTime().toString();

                emailService.sendBookingConfirmation(
                        profile.getUser().getEmail(),
                        profile.getFullName(),
                        appointmentCode,
                        doctor.getUser().getFullName(),
                        doctor.getDepartment().getName(),
                        dateTime,
                        qrCodeImage
                );
                log.info("Đã gửi email xác nhận lịch khám {} cho {}", appointmentCode, profile.getFullName());
            } catch (Exception e) {
                // Lỗi gửi email không làm rollback transaction đặt lịch
                log.error("Lỗi gửi email xác nhận lịch hẹn {}: {}", appointmentCode, e.getMessage());
            }

            return appointment;

        } catch (ObjectOptimisticLockingFailureException e) {
            log.warn("Optimistic locking failure cho slot {}: {}", request.getSlotId(), e.getMessage());
            throw new SlotAlreadyBookedException();
        }
    }

    @Override
    @Transactional
    public void cancelAppointment(Long appointmentId, Long userId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", appointmentId));

        if (!appointment.getPatientProfile().getUser().getId().equals(userId)) {
            throw new BadRequestException("Bạn không có quyền hủy lịch hẹn này");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED
                || appointment.getStatus() == AppointmentStatus.IN_PROGRESS) {
            throw new BadRequestException("Không thể hủy lịch hẹn đang hoặc đã khám");
        }

        if (appointment.getStatus() == AppointmentStatus.CHECKED_IN) {
            throw new BadRequestException("Bệnh nhân đã check-in tại viện, không thể hủy online. Vui lòng liên hệ quầy tiếp tân");
        }

        Slot slot = appointment.getSlot();
        slot.setStatus(SlotStatus.AVAILABLE);
        slotRepository.save(slot);

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);

        log.info("Đã hủy lịch hẹn {} của bệnh nhân {}", appointment.getAppointmentCode(),
                appointment.getPatientProfile().getFullName());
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
