package com.example.demograduation.service;

import com.example.demograduation.entity.Appointment;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.enums.SlotStatus;
import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.SlotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Tác vụ ngầm tự động hủy các lịch hẹn chưa thanh toán sau 10 phút.
 * Chạy mỗi phút để quét và giải phóng slot.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentCleanupScheduler {

    private final AppointmentRepository appointmentRepository;
    private final SlotRepository slotRepository;

    @Scheduled(fixedRate = 60000) // Chạy mỗi 1 phút
    @Transactional
    public void cancelExpiredPendingAppointments() {
        LocalDateTime cutoffTime = LocalDateTime.now().minusMinutes(10);

        List<Appointment> expiredAppointments = appointmentRepository
                .findByStatusAndBookingTimeBefore(AppointmentStatus.PENDING_PAYMENT, cutoffTime);

        if (expiredAppointments.isEmpty()) {
            return;
        }

        for (Appointment appointment : expiredAppointments) {
            // Hủy appointment
            appointment.setStatus(AppointmentStatus.CANCELLED);
            appointmentRepository.save(appointment);

            // Giải phóng slot về AVAILABLE
            appointment.getSlot().setStatus(SlotStatus.AVAILABLE);
            slotRepository.save(appointment.getSlot());

            log.info("Đã hủy lịch hẹn {} do quá hạn thanh toán (10 phút)",
                    appointment.getAppointmentCode());
        }

        log.info("Đã hủy {} lịch hẹn quá hạn thanh toán", expiredAppointments.size());
    }
}
