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

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Tác vụ ngầm dọn dẹp lịch hẹn định kỳ.
 *
 * <p>Lưu ý nghiệp vụ mới: Đặt lịch không yêu cầu thanh toán trước.
 * Scheduler này chỉ hủy các lịch CONFIRMED mà bệnh nhân không đến (no-show)
 * sau khi ngày khám đã qua.</p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AppointmentCleanupScheduler {

    private final AppointmentRepository appointmentRepository;
    private final SlotRepository slotRepository;

    /**
     * Chạy mỗi ngày lúc 23:30 — tự động hủy lịch hẹn CONFIRMED của ngày hôm nay
     * mà bệnh nhân không đến (no-show). Giải phóng slot để thống kê chính xác.
     */
    @Scheduled(cron = "0 30 23 * * *")
    @Transactional
    public void cancelNoShowAppointments() {
        LocalDate today = LocalDate.now();

        List<Appointment> noShowAppointments = appointmentRepository
                .findNoShowAppointments(AppointmentStatus.CONFIRMED, today);

        if (noShowAppointments.isEmpty()) {
            return;
        }

        for (Appointment appointment : noShowAppointments) {
            appointment.setStatus(AppointmentStatus.CANCELLED);
            appointmentRepository.save(appointment);

            // Không cần giải phóng slot vì ngày đã qua, slot tự nhiên không còn khả dụng
            log.info("Đã đánh dấu no-show lịch hẹn {} - {} ({})",
                    appointment.getAppointmentCode(),
                    appointment.getPatientProfile().getFullName(),
                    today);
        }

        log.info("Đã xử lý {} lịch hẹn no-show trong ngày {}", noShowAppointments.size(), today);
    }
}
