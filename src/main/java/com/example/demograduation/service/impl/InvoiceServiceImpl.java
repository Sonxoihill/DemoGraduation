package com.example.demograduation.service.impl;

import com.example.demograduation.entity.*;
import com.example.demograduation.enums.InvoiceItemType;
import com.example.demograduation.enums.InvoiceStatus;
import com.example.demograduation.enums.LabOrderStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.*;
import com.example.demograduation.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionItemRepository prescriptionItemRepository;
    private final LabOrderRepository labOrderRepository;
    private final org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public Invoice generateInvoice(Long appointmentId) {
        // Kiểm tra xem đã có hóa đơn chưa
        if (invoiceRepository.findByAppointmentId(appointmentId).isPresent()) {
            throw new BadRequestException("Hóa đơn cho lịch hẹn này đã được tạo");
        }

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", appointmentId));

        // Chỉ tạo hóa đơn sau khi bác sĩ kết thúc ca khám
        if (appointment.getStatus() != com.example.demograduation.enums.AppointmentStatus.COMPLETED) {
            throw new BadRequestException(
                "Chỉ có thể tạo hóa đơn khi ca khám đã hoàn tất (trạng thái hiện tại: " + appointment.getStatus() + ")"
            );
        }

        String invoiceCode = "INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Invoice invoice = Invoice.builder()
                .invoiceCode(invoiceCode)
                .appointment(appointment)
                .patientName(appointment.getPatientProfile().getFullName())
                .totalAmount(BigDecimal.ZERO)
                .status(InvoiceStatus.PENDING)
                .build();

        invoice = invoiceRepository.save(invoice);

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<InvoiceItem> items = new ArrayList<>();

        // 1. Phí khám bệnh
        Doctor doctor = appointment.getSlot().getDoctor();
        if (doctor.getConsultationFee() != null) {
            InvoiceItem consultationItem = InvoiceItem.builder()
                    .invoice(invoice)
                    .itemType(InvoiceItemType.CONSULTATION)
                    .description("Phí khám bệnh - " + doctor.getUser().getFullName()
                            + " (" + doctor.getDepartment().getName() + ")")
                    .quantity(1)
                    .unitPrice(doctor.getConsultationFee())
                    .subtotal(doctor.getConsultationFee())
                    .build();
            items.add(consultationItem);
            totalAmount = totalAmount.add(doctor.getConsultationFee());
        }

        // 2. Phí thuốc
        Invoice finalInvoice = invoice;
        medicalRecordRepository.findByAppointmentId(appointmentId).ifPresent(record -> {
            List<PrescriptionItem> prescriptions = prescriptionItemRepository
                    .findByMedicalRecordId(record.getId());
            for (PrescriptionItem pi : prescriptions) {
                BigDecimal subtotal = pi.getUnitPrice().multiply(BigDecimal.valueOf(pi.getQuantity()));
                InvoiceItem medItem = InvoiceItem.builder()
                        .invoice(finalInvoice)
                        .itemType(InvoiceItemType.MEDICATION)
                        .description(pi.getMedication().getName() + " x" + pi.getQuantity()
                                + " " + pi.getMedication().getUnit())
                        .quantity(pi.getQuantity())
                        .unitPrice(pi.getUnitPrice())
                        .subtotal(subtotal)
                        .build();
                items.add(medItem);
            }
        });

        // 3. Phí cận lâm sàng (thanh toán tập trung 1 lần ở cuối — không thu trước)
        List<LabOrder> labOrders = labOrderRepository
                .findByAppointmentIdOrderByCreatedAtDesc(appointmentId);
        for (LabOrder lo : labOrders) {
            // Gom tất cả phí CLS vào hóa đơn tổng hợp, không phân biệt trạng thái
            if (lo.getStatus() == LabOrderStatus.COMPLETED
                    || lo.getStatus() == LabOrderStatus.PAID
                    || lo.getStatus() == LabOrderStatus.IN_PROGRESS
                    || lo.getStatus() == LabOrderStatus.PENDING_LAB
                    || lo.getStatus() == LabOrderStatus.ORDERED) {
                for (LabOrderItem item : lo.getItems()) {
                    InvoiceItem labItem = InvoiceItem.builder()
                            .invoice(invoice)
                            .itemType(InvoiceItemType.LAB_SERVICE)
                            .description(item.getLabService().getName())
                            .quantity(1)
                            .unitPrice(item.getPrice())
                            .subtotal(item.getPrice())
                            .build();
                    items.add(labItem);
                }
            }
        }

        invoiceItemRepository.saveAll(items);

        // Tính lại tổng
        totalAmount = items.stream()
                .map(InvoiceItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        invoice.setTotalAmount(totalAmount);
        invoice.setItems(items);
        invoice = invoiceRepository.save(invoice);

        log.info("Đã tạo hóa đơn {} cho BN {}: {} khoản, tổng {} VNĐ",
                invoiceCode, appointment.getPatientProfile().getFullName(),
                items.size(), totalAmount);

        try {
            messagingTemplate.convertAndSend("/topic/invoices", "NEW_INVOICE");
            messagingTemplate.convertAndSend("/topic/prescriptions", "NEW_PRESCRIPTION");
        } catch (Exception e) {
            log.warn("Không thể gửi thông báo WebSocket: {}", e.getMessage());
        }

        return invoice;
    }

    @Override
    @Transactional
    public Invoice confirmPayment(Long invoiceId, String paymentMethod) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Hóa đơn", "id", invoiceId));

        if (invoice.getStatus() != InvoiceStatus.PENDING) {
            throw new BadRequestException("Hóa đơn không ở trạng thái chờ thanh toán");
        }

        invoice.setStatus(InvoiceStatus.PAID);
        invoice.setPaymentMethod(paymentMethod);
        invoice.setPaidAt(LocalDateTime.now());

        log.info("Đã thanh toán hóa đơn {}: {} VNĐ bằng {}",
                invoice.getInvoiceCode(), invoice.getTotalAmount(), paymentMethod);

        Invoice saved = invoiceRepository.save(invoice);

        // Cập nhật các phiếu chỉ định CLS liên quan thành PAID
        // CHỈ cập nhật các phiếu chưa được xử lý (PENDING_LAB, ORDERED)
        // KHÔNG ghi đè trạng thái COMPLETED hoặc IN_PROGRESS — đây là bug trước đó
        // khiến kết quả CLS bị reset, bác sĩ không thể kết thúc ca khám.
        if (invoice.getAppointment() != null) {
            List<LabOrder> labOrders = labOrderRepository
                    .findByAppointmentIdOrderByCreatedAtDesc(invoice.getAppointment().getId());
            for (LabOrder lo : labOrders) {
                if (lo.getStatus() == LabOrderStatus.COMPLETED
                        || lo.getStatus() == LabOrderStatus.IN_PROGRESS) {
                    continue; // Không ghi đè phiếu đã hoàn thành hoặc đang phân tích
                }
                lo.setStatus(LabOrderStatus.PAID);
                lo.setPaidAt(LocalDateTime.now());
                labOrderRepository.save(lo);
            }
        }

        try {
            messagingTemplate.convertAndSend("/topic/invoices", "INVOICE_PAID");
            messagingTemplate.convertAndSend("/topic/prescriptions", "PRESCRIPTION_PAID");
        } catch (Exception e) {
            log.warn("Không thể gửi thông báo WebSocket: {}", e.getMessage());
        }

        return saved;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Invoice> getPendingInvoices() {
        return invoiceRepository.findByStatusWithDetails(InvoiceStatus.PENDING);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getUnbilledAppointments() {
        return appointmentRepository.findUnbilledCompletedAppointments();
    }

    @Override
    @Transactional(readOnly = true)
    public Invoice getByAppointmentId(Long appointmentId) {
        return invoiceRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Hóa đơn", "appointmentId", appointmentId));
    }

    @Override
    @Transactional(readOnly = true)
    public Invoice getById(Long invoiceId) {
        return invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Hóa đơn", "id", invoiceId));
    }
}
