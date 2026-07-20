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
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional(readOnly = true)
    public List<Appointment> getQueue(Long doctorId) {
        return appointmentRepository.findBySlotDoctorIdAndStatusOrderByQueueNumberAsc(
                doctorId, AppointmentStatus.CHECKED_IN
        );
    }

    @Override
    @Transactional
    public Appointment startExamination(Long appointmentId, Long doctorUserId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", appointmentId));

        // Kiểm tra appointment thuộc bác sĩ này
        Doctor doctor = doctorRepository.findByUserId(doctorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Bác sĩ", "userId", doctorUserId));

        if (!appointment.getSlot().getDoctor().getId().equals(doctor.getId())) {
            throw new BadRequestException("Bệnh nhân này không thuộc phòng khám của bạn");
        }

        if (appointment.getStatus() != AppointmentStatus.CHECKED_IN) {
            throw new BadRequestException("Bệnh nhân chưa check-in hoặc đã được khám");
        }

        appointment.setStatus(AppointmentStatus.IN_PROGRESS);
        return appointmentRepository.save(appointment);
    }

    @Override
    @Transactional
    public MedicalRecord saveExamination(ExaminationRequest request, Long doctorUserId) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Lịch hẹn", "id", request.getAppointmentId()));

        if (appointment.getStatus() != AppointmentStatus.IN_PROGRESS) {
            throw new BadRequestException("Lịch hẹn chưa ở trạng thái đang khám");
        }

        // Validate ICD-10
        Icd10Disease disease = icd10DiseaseRepository.findById(request.getIcd10Code())
                .orElseThrow(() -> new ResourceNotFoundException("Mã ICD-10", "code", request.getIcd10Code()));

        // Tạo Medical Record
        MedicalRecord record = MedicalRecord.builder()
                .appointment(appointment)
                .icd10Disease(disease)
                .clinicalNotes(request.getClinicalNotes())
                .diagnosisConclusion(request.getDiagnosisConclusion())
                .build();

        record = medicalRecordRepository.save(record);

        // Kê đơn thuốc
        if (request.getPrescriptionItems() != null && !request.getPrescriptionItems().isEmpty()) {
            List<PrescriptionItem> items = new ArrayList<>();

            for (PrescriptionItemRequest itemReq : request.getPrescriptionItems()) {
                Medication medication = medicationRepository.findById(itemReq.getMedicationId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Thuốc", "id", itemReq.getMedicationId()));

                // Kiểm tra tồn kho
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
                        .build();
                items.add(item);
            }

            prescriptionItemRepository.saveAll(items);
        }

        // Hoàn thành khám
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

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
                .findBySlotDoctorIdAndStatusOrderByQueueNumberAsc(
                        doctor.getId(), AppointmentStatus.CHECKED_IN);

        if (queue.isEmpty()) {
            throw new BadRequestException("Hàng đợi hiện không có bệnh nhân nào");
        }

        Appointment nextAppointment = queue.get(0);

        // Gửi WebSocket thông báo đến tivi hành lang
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
