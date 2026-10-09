package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.LabOrderRequest;
import com.example.demograduation.dto.request.LabResultRequest;
import com.example.demograduation.entity.*;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.enums.LabOrderStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.*;
import com.example.demograduation.service.LabOrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class LabOrderServiceImpl implements LabOrderService {

    private final LabOrderRepository labOrderRepository;
    private final LabOrderItemRepository labOrderItemRepository;
    private final LabServiceRepository labServiceRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public LabOrder createLabOrder(LabOrderRequest request, Long doctorUserId) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", request.getAppointmentId()));

        if (appointment.getStatus() != AppointmentStatus.IN_PROGRESS) {
            throw new BadRequestException("Chỉ có thể chỉ định CLS khi bệnh nhân đang được khám");
        }

        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Bác sĩ", "userId", doctorUserId));

        // Bác sĩ chỉ định → Phiếu CLS bắn thẳng sang phòng Xét nghiệm (PENDING_LAB)
        // Không cần qua bước thu phí trước — thanh toán tập trung cuối cùng qua hóa đơn tổng hợp
        LabOrder labOrder = LabOrder.builder()
                .appointment(appointment)
                .doctor(doctor)
                .status(LabOrderStatus.PENDING_LAB)
                .clinicalNote(request.getClinicalNote())
                .build();

        labOrder = labOrderRepository.save(labOrder);

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<LabOrderItem> items = new ArrayList<>();

        for (Long serviceId : request.getLabServiceIds()) {
            LabService labService = labServiceRepository.findById(serviceId)
                    .orElseThrow(() -> new ResourceNotFoundException("Dịch vụ CLS", "id", serviceId));

            LabOrderItem item = LabOrderItem.builder()
                    .labOrder(labOrder)
                    .labService(labService)
                    .price(labService.getPrice())
                    .build();

            items.add(item);
            totalAmount = totalAmount.add(labService.getPrice());
        }

        labOrderItemRepository.saveAll(items);
        labOrder.setTotalAmount(totalAmount);
        labOrder.setItems(items);
        labOrder = labOrderRepository.save(labOrder);

        log.info("Bác sĩ {} chỉ định CLS cho BN {}: {} dịch vụ, tổng {} VNĐ → Gửi thẳng sang phòng Xét Nghiệm",
                doctor.getUser().getFullName(),
                appointment.getPatientProfile().getFullName(),
                items.size(), totalAmount);

        return labOrderRepository.findByIdWithDetails(labOrder.getId()).orElse(labOrder);
    }

    @Override
    @Transactional
    public LabOrder confirmPayment(Long labOrderId) {
        // Legacy — không còn cần bước thu phí CLS riêng lẻ
        // Giữ lại method để backward compatibility
        LabOrder labOrder = labOrderRepository.findById(labOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("Phiếu CLS", "id", labOrderId));

        if (labOrder.getStatus() != LabOrderStatus.AWAITING_PAYMENT) {
            throw new BadRequestException("Phiếu CLS không ở trạng thái chờ thanh toán");
        }

        labOrder.setStatus(LabOrderStatus.PENDING_LAB);
        labOrder.setPaidAt(LocalDateTime.now());

        log.info("Đã xử lý phí CLS #{}: {} VNĐ", labOrderId, labOrder.getTotalAmount());

        return labOrderRepository.save(labOrder);
    }

    @Override
    @Transactional
    public LabOrder startProcessing(Long labOrderId) {
        LabOrder labOrder = labOrderRepository.findById(labOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("Phiếu CLS", "id", labOrderId));

        // KTV có thể tiếp nhận mẫu khi phiếu ở trạng thái PENDING_LAB (luồng mới) hoặc PAID (legacy)
        if (labOrder.getStatus() != LabOrderStatus.PENDING_LAB
                && labOrder.getStatus() != LabOrderStatus.PAID) {
            throw new BadRequestException("Phiếu CLS chưa sẵn sàng để tiếp nhận mẫu (trạng thái: " + labOrder.getStatus() + ")");
        }

        labOrder.setStatus(LabOrderStatus.IN_PROGRESS);

        log.info("KTV Xét nghiệm đã tiếp nhận mẫu và bắt đầu phân tích CLS #{}", labOrderId);

        labOrderRepository.save(labOrder);
        return labOrderRepository.findByIdWithDetails(labOrderId).orElse(labOrder);
    }

    @Override
    @Transactional
    public LabOrder submitResults(LabResultRequest request) {
        LabOrder labOrder = labOrderRepository.findById(request.getLabOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Phiếu CLS", "id", request.getLabOrderId()));

        if (labOrder.getStatus() != LabOrderStatus.IN_PROGRESS) {
            throw new BadRequestException("Phiếu CLS chưa ở trạng thái đang thực hiện");
        }

        for (LabResultRequest.LabResultItemRequest resultReq : request.getResults()) {
            LabOrderItem item = labOrderItemRepository.findById(resultReq.getLabOrderItemId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Chi tiết CLS", "id", resultReq.getLabOrderItemId()));

            item.setResultText(resultReq.getResultText());
            item.setResultValue(resultReq.getResultValue());
            item.setNormalRange(resultReq.getNormalRange());
            item.setResultFileUrl(resultReq.getResultFileUrl());
            item.setResultNote(resultReq.getResultNote());
            item.setCompletedAt(LocalDateTime.now());

            labOrderItemRepository.save(item);
        }

        labOrder.setStatus(LabOrderStatus.COMPLETED);
        labOrder.setCompletedAt(LocalDateTime.now());
        labOrder = labOrderRepository.save(labOrder);

        // Kiểm tra còn phiếu CLS nào chưa hoàn thành của cùng appointment
        Long appointmentId = labOrder.getAppointment().getId();
        List<LabOrder> allLabOrders = labOrderRepository.findByAppointmentIdOrderByCreatedAtDesc(appointmentId);
        boolean allCompleted = allLabOrders.stream()
                .allMatch(lo -> lo.getStatus() == LabOrderStatus.COMPLETED);

        // Gửi thông báo real-time về màn hình bác sĩ
        Long doctorUserId = labOrder.getDoctor().getUser().getId();
        String patientName = labOrder.getAppointment().getPatientProfile().getFullName();

        String notificationMessage;
        if (allCompleted) {
            notificationMessage = "✅ Bệnh nhân " + patientName +
                    " đã có đủ kết quả cận lâm sàng. Bệnh nhân sẽ quay lại phòng khám.";
        } else {
            notificationMessage = "🔴 Bệnh nhân " + patientName +
                    " đã có kết quả phiếu CLS #" + labOrder.getId() +
                    ". Vẫn còn phiếu khác chưa hoàn thành.";
        }

        messagingTemplate.convertAndSend(
                "/topic/doctor/" + doctorUserId,
                new LabResultNotification(
                        labOrder.getId(),
                        appointmentId,
                        patientName,
                        notificationMessage,
                        allCompleted
                )
        );

        log.info("Đã nhập kết quả CLS #{} cho BN {}, thông báo BS {}, tất cả hoàn thành: {}",
                labOrder.getId(), patientName, labOrder.getDoctor().getUser().getFullName(), allCompleted);

        return labOrderRepository.findByIdWithDetails(labOrder.getId()).orElse(labOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LabOrder> getByAppointmentId(Long appointmentId) {
        return labOrderRepository.findByAppointmentIdWithItems(appointmentId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LabOrder> getPendingPayment() {
        // Legacy method — trả về các phiếu AWAITING_PAYMENT (nếu còn data cũ)
        return labOrderRepository.findByStatusWithDetails(LabOrderStatus.AWAITING_PAYMENT);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LabOrder> getPaidOrders() {
        // Luồng mới: trả về phiếu PENDING_LAB (chờ KTV tiếp nhận) + PAID (legacy)
        return labOrderRepository.findByStatusInWithDetails(
                List.of(LabOrderStatus.PENDING_LAB, LabOrderStatus.PAID)
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<LabOrder> getInProgressOrders() {
        return labOrderRepository.findByStatusWithDetails(LabOrderStatus.IN_PROGRESS);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LabOrder> getCompletedOrders() {
        return labOrderRepository.findByStatusWithDetails(LabOrderStatus.COMPLETED);
    }

    /**
     * Thông báo real-time gửi về màn hình bác sĩ khi có kết quả CLS.
     *
     * @param allCompleted true = tất cả phiếu CLS đã xong → bệnh nhân sẽ quay lại phòng khám
     */
    public record LabResultNotification(Long labOrderId, Long appointmentId,
                                         String patientName, String message,
                                         boolean allCompleted) {}
}
