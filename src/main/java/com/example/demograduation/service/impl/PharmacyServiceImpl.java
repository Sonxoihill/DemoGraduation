package com.example.demograduation.service.impl;

import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.entity.PrescriptionItem;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.enums.InvoiceStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.InvoiceRepository;
import com.example.demograduation.repository.MedicalRecordRepository;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.repository.PrescriptionItemRepository;
import com.example.demograduation.service.PharmacyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PharmacyServiceImpl implements PharmacyService {

    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionItemRepository prescriptionItemRepository;
    private final MedicationRepository medicationRepository;
    private final InvoiceRepository invoiceRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional(readOnly = true)
    public List<MedicalRecord> getPendingPrescriptions() {
        List<MedicalRecord> records = medicalRecordRepository.findPendingPrescriptions();
        for (MedicalRecord record : records) {
            List<PrescriptionItem> items = prescriptionItemRepository
                    .findByMedicalRecordId(record.getId());
            record.setPrescriptionItems(items);

            if (record.getAppointment() != null) {
                invoiceRepository.findByAppointmentId(record.getAppointment().getId())
                        .ifPresent(record::setInvoice);
            }
        }
        return records;
    }

    @Override
    @Transactional
    public void dispenseMedication(Long medicalRecordId) {
        MedicalRecord record = medicalRecordRepository.findById(medicalRecordId)
                .orElseThrow(() -> new ResourceNotFoundException("Bệnh án", "id", medicalRecordId));

        List<PrescriptionItem> items = prescriptionItemRepository.findByMedicalRecordId(medicalRecordId);

        if (items.isEmpty()) {
            throw new BadRequestException("Bệnh án này không có đơn thuốc");
        }

        boolean allDispensed = items.stream().allMatch(PrescriptionItem::getDispensed);
        if (allDispensed) {
            throw new BadRequestException("Đơn thuốc này đã được phát hoàn tất");
        }

        // === Kiểm tra hóa đơn đã thanh toán trước khi phát thuốc ===
        Long appointmentId = record.getAppointment().getId();
        boolean invoicePaid = invoiceRepository.findByAppointmentId(appointmentId)
                .map(inv -> inv.getStatus() == InvoiceStatus.PAID)
                .orElse(false);

        if (!invoicePaid) {
            throw new BadRequestException(
                "Bệnh nhân chưa thanh toán hóa đơn. Vui lòng thanh toán tại quầy thu ngân trước khi nhận thuốc."
            );
        }

        for (PrescriptionItem item : items) {
            if (item.getDispensed()) {
                continue;
            }

            Medication medication = item.getMedication();

            if (medication.getStockQuantity() < item.getQuantity()) {
                throw new BadRequestException(
                        "Thuốc '" + medication.getName() + "' không đủ tồn kho. " +
                                "Hiện có: " + medication.getStockQuantity() +
                                ", Cần phát: " + item.getQuantity()
                );
            }

            medication.setStockQuantity(medication.getStockQuantity() - item.getQuantity());
            medicationRepository.save(medication);

            item.setDispensed(true);
            prescriptionItemRepository.save(item);

            if (medication.getMinThreshold() != null &&
                    medication.getStockQuantity() <= medication.getMinThreshold()) {
                log.warn("CẢNH BÁO: Thuốc '{}' (ID: {}) còn {} {}, dưới ngưỡng tối thiểu {}",
                        medication.getName(), medication.getId(),
                        medication.getStockQuantity(), medication.getUnit(),
                        medication.getMinThreshold());

                messagingTemplate.convertAndSend("/topic/admin/alerts",
                        new StockAlertMessage(
                                medication.getId(),
                                medication.getName(),
                                medication.getStockQuantity(),
                                medication.getMinThreshold()
                        ));
            }
        }

        log.info("Đã phát thuốc cho bệnh án ID: {}, Bệnh nhân: {}",
                medicalRecordId,
                record.getAppointment().getPatientProfile().getFullName());

        try {
            messagingTemplate.convertAndSend("/topic/prescriptions", "PRESCRIPTION_DISPENSED");
        } catch (Exception e) {
            log.warn("Không thể gửi thông báo WebSocket: {}", e.getMessage());
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrescriptionItem> getPrescriptionDetails(Long medicalRecordId) {
        return prescriptionItemRepository.findByMedicalRecordId(medicalRecordId);
    }

    public record StockAlertMessage(Long medicationId, String medicationName,
                                     int currentStock, int minThreshold) {}
}
