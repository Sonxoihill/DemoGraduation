package com.example.demograduation.service.impl;

import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.entity.PrescriptionItem;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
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
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional(readOnly = true)
    public List<MedicalRecord> getPendingPrescriptions() {
        // Lấy tất cả medical record có đơn thuốc chưa phát
        return medicalRecordRepository.findAll().stream()
                .filter(record -> record.getAppointment().getStatus() == AppointmentStatus.COMPLETED)
                .filter(record -> {
                    List<PrescriptionItem> items = prescriptionItemRepository
                            .findByMedicalRecordId(record.getId());
                    return items.stream().anyMatch(item -> !item.getDispensed());
                })
                .toList();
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

        // Kiểm tra xem đã phát hết chưa
        boolean allDispensed = items.stream().allMatch(PrescriptionItem::getDispensed);
        if (allDispensed) {
            throw new BadRequestException("Đơn thuốc này đã được phát hoàn tất");
        }

        // Thực hiện trừ kho và đánh dấu đã phát cho từng loại thuốc
        for (PrescriptionItem item : items) {
            if (item.getDispensed()) {
                continue; // Đã phát rồi
            }

            Medication medication = item.getMedication();

            // Kiểm tra tồn kho lần cuối
            if (medication.getStockQuantity() < item.getQuantity()) {
                throw new BadRequestException(
                        "Thuốc '" + medication.getName() + "' không đủ tồn kho. " +
                                "Hiện có: " + medication.getStockQuantity() +
                                ", Cần phát: " + item.getQuantity()
                );
            }

            // Trừ kho
            medication.setStockQuantity(medication.getStockQuantity() - item.getQuantity());
            medicationRepository.save(medication);

            // Đánh dấu đã phát
            item.setDispensed(true);
            prescriptionItemRepository.save(item);

            // Kiểm tra cảnh báo thuốc dưới ngưỡng tối thiểu
            if (medication.getMinThreshold() != null &&
                    medication.getStockQuantity() <= medication.getMinThreshold()) {
                log.warn("CẢNH BÁO: Thuốc '{}' (ID: {}) còn {} {}, dưới ngưỡng tối thiểu {}",
                        medication.getName(), medication.getId(),
                        medication.getStockQuantity(), medication.getUnit(),
                        medication.getMinThreshold());

                // Gửi cảnh báo real-time đến Admin dashboard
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
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrescriptionItem> getPrescriptionDetails(Long medicalRecordId) {
        return prescriptionItemRepository.findByMedicalRecordId(medicalRecordId);
    }

    public record StockAlertMessage(Long medicationId, String medicationName,
                                     int currentStock, int minThreshold) {}
}
