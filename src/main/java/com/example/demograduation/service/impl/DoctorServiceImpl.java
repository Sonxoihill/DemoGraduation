package com.example.demograduation.service.impl;

import com.example.demograduation.dto.request.ExaminationRequest;
import com.example.demograduation.dto.request.PrescriptionItemRequest;
import com.example.demograduation.entity.*;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.*;
import com.example.demograduation.service.DoctorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DoctorServiceImpl implements DoctorService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final Icd10DiseaseRepository icd10DiseaseRepository;
    private final MedicationRepository medicationRepository;
    private final PrescriptionItemRepository prescriptionItemRepository;
    private final LabOrderRepository labOrderRepository;
    private final InvoiceRepository invoiceRepository;
    private final com.example.demograduation.service.InvoiceService invoiceService;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getQueue(Long doctorId) {
        return appointmentRepository.findQueueByDoctorAndStatuses(
                doctorId,
                List.of(AppointmentStatus.IN_PROGRESS, AppointmentStatus.CHECKED_IN),
                LocalDate.now()
        );
    }

    @Override
    @Transactional
    public Appointment startExamination(Long appointmentId, Long doctorUserId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", appointmentId));

        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Bác sĩ", "userId", doctorUserId));

        if (!appointment.getSlot().getDoctor().getId().equals(doctor.getId())) {
            throw new BadRequestException("Bệnh nhân này không thuộc phòng khám của bạn");
        }

        if (appointment.getStatus() != AppointmentStatus.CHECKED_IN && appointment.getStatus() != AppointmentStatus.IN_PROGRESS) {
            throw new BadRequestException("Bệnh nhân chưa check-in hoặc đã được hoàn tất ca khám");
        }

        if (appointment.getStatus() == AppointmentStatus.CHECKED_IN) {
            appointment.setStatus(AppointmentStatus.IN_PROGRESS);
            appointment = appointmentRepository.save(appointment);
        }
        return appointment;
    }

    @Override
    @Transactional
    public MedicalRecord saveExamination(ExaminationRequest request, Long doctorUserId) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", request.getAppointmentId()));

        if (appointment.getStatus() != AppointmentStatus.IN_PROGRESS) {
            throw new BadRequestException("Lịch hẹn chưa ở trạng thái đang khám");
        }

        // === Kiểm tra chỉ định cận lâm sàng chưa có kết quả ===
        // Nếu bệnh nhân có phiếu CLS chưa hoàn thành, bác sĩ không được phép kết luận và kết thúc ca khám.
        // Bệnh nhân phải đi làm xét nghiệm xong, có kết quả, rồi quay lại phòng khám.
        if (labOrderRepository.existsIncompleteLabOrders(request.getAppointmentId())) {
            // Lấy danh sách phiếu chưa hoàn thành để hiển thị chi tiết cho bác sĩ
            List<LabOrder> allOrders = labOrderRepository
                    .findByAppointmentIdOrderByCreatedAtDesc(request.getAppointmentId());
            long pendingCount = allOrders.stream()
                    .filter(lo -> lo.getStatus() != com.example.demograduation.enums.LabOrderStatus.COMPLETED)
                    .count();
            throw new BadRequestException(
                "Bệnh nhân còn " + pendingCount + " phiếu chỉ định cận lâm sàng chưa có kết quả. " +
                "Vui lòng chờ phòng xét nghiệm hoàn thành và bấm \"Cập nhật kết quả\" ở mục CLS để kiểm tra."
            );
        }

        Icd10Disease disease = icd10DiseaseRepository.findById(request.getIcd10Code())
                .orElseThrow(() -> new ResourceNotFoundException("Mã ICD-10", "code", request.getIcd10Code()));

        MedicalRecord record = MedicalRecord.builder()
                .appointment(appointment)
                .icd10Disease(disease)
                .clinicalNotes(request.getClinicalNotes())
                .diagnosisConclusion(request.getDiagnosisConclusion())
                .build();

        record = medicalRecordRepository.save(record);

        if (request.getPrescriptionItems() != null && !request.getPrescriptionItems().isEmpty()) {
            List<PrescriptionItem> items = new ArrayList<>();

            for (PrescriptionItemRequest itemReq : request.getPrescriptionItems()) {
                Medication medication = medicationRepository.findById(itemReq.getMedicationId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Thuốc", "id", itemReq.getMedicationId()));

                if (medication.getStockQuantity() < itemReq.getQuantity()) {
                    throw new BadRequestException(
                            "Thuốc '" + medication.getName() + "' không đủ tồn kho. " +
                                    "Hiện có: " + medication.getStockQuantity() +
                                    ", Yêu cầu: " + itemReq.getQuantity()
                    );
                }

                PrescriptionItem item = PrescriptionItem.builder()
                        .medicalRecord(record)
                        .medication(medication)
                        .quantity(itemReq.getQuantity())
                        .instruction(itemReq.getInstruction())
                        .unitPrice(medication.getPrice())
                        .build();
                items.add(item);
            }

            prescriptionItemRepository.saveAllAndFlush(items);
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment = appointmentRepository.saveAndFlush(appointment);

        // === Tự động tạo Hóa đơn tổng hợp viện phí gửi sang bên Lễ tân thu tiền ===
        try {
            if (invoiceRepository.findByAppointmentId(appointment.getId()).isEmpty()) {
                Invoice newInvoice = invoiceService.generateInvoice(appointment.getId());
                log.info("Đã tự động tạo hóa đơn {} cho ca khám vừa hoàn tất của BN {}: Tổng {} VNĐ",
                        newInvoice.getInvoiceCode(),
                        appointment.getPatientProfile().getFullName(),
                        newInvoice.getTotalAmount());
            }
        } catch (Exception e) {
            log.error("Không thể tự động tạo hóa đơn cho lịch hẹn {}: {}", appointment.getId(), e.getMessage(), e);
        }

        // Bắn WebSocket thông báo tức thì cho Lễ tân và Dược sĩ
        try {
            messagingTemplate.convertAndSend("/topic/invoices", "NEW_INVOICE");
            messagingTemplate.convertAndSend("/topic/prescriptions", "NEW_PRESCRIPTION");
        } catch (Exception e) {
            log.warn("Không thể gửi thông báo WebSocket: {}", e.getMessage());
        }

        log.info("Bác sĩ đã hoàn thành khám cho bệnh nhân: {}, chẩn đoán: {} - {}",
                appointment.getPatientProfile().getFullName(),
                disease.getCode(), disease.getNameVi());

        return record;
    }

    @Override
    @Transactional
    public Appointment callNextPatient(Long doctorUserId) {
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Bác sĩ", "userId", doctorUserId));

        List<Appointment> queue = appointmentRepository
                .findQueueByDoctorAndStatus(
                        doctor.getId(), AppointmentStatus.CHECKED_IN, LocalDate.now());

        if (queue.isEmpty()) {
            throw new BadRequestException("Hàng đợi hiện không có bệnh nhân nào");
        }

        Appointment nextAppointment = queue.get(0);

        Integer departmentId = doctor.getDepartment().getId();
        messagingTemplate.convertAndSend(
                "/topic/queue/" + departmentId,
                new CallPatientMessage(
                        nextAppointment.getPatientProfile().getFullName(),
                        nextAppointment.getQueueNumber(),
                        doctor.getUser().getFullName(),
                        doctor.getDepartment().getName()
                )
        );

        log.info("Bác sĩ {} gọi bệnh nhân: {} - Số thứ tự: {}",
                doctor.getUser().getFullName(),
                nextAppointment.getPatientProfile().getFullName(),
                nextAppointment.getQueueNumber());

        return nextAppointment;
    }

    public record CallPatientMessage(String patientName, int queueNumber,
                                      String doctorName, String departmentName) {}
}
