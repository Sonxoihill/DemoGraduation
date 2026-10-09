package com.example.demograduation.service;

import com.example.demograduation.entity.MedicalRecord;
import com.example.demograduation.entity.Medication;
import com.example.demograduation.entity.PatientProfile;
import com.example.demograduation.entity.PrescriptionItem;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.entity.Invoice;
import com.example.demograduation.enums.InvoiceStatus;
import com.example.demograduation.repository.InvoiceRepository;
import com.example.demograduation.repository.MedicalRecordRepository;
import com.example.demograduation.repository.MedicationRepository;
import com.example.demograduation.repository.PrescriptionItemRepository;
import com.example.demograduation.service.impl.PharmacyServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PharmacyServiceTest {

    @Mock
    private MedicalRecordRepository medicalRecordRepository;

    @Mock
    private PrescriptionItemRepository prescriptionItemRepository;

    @Mock
    private MedicationRepository medicationRepository;

    @Mock
    private InvoiceRepository invoiceRepository;

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private PharmacyServiceImpl pharmacyService;

    private Medication medication;
    private MedicalRecord medicalRecord;
    private PrescriptionItem prescriptionItem;
    private Invoice paidInvoice;

    @BeforeEach
    void setUp() {
        medication = Medication.builder()
                .id(1L)
                .name("Amoxicillin 500mg")
                .stockQuantity(20)
                .minThreshold(10)
                .unit("Viên")
                .price(BigDecimal.valueOf(5000))
                .version(0)
                .build();

        medicalRecord = MedicalRecord.builder()
                .id(100L)
                .appointment(Appointment.builder()
                        .id(50L)
                        .patientProfile(PatientProfile.builder().fullName("Bệnh nhân A").build())
                        .build())
                .build();

        prescriptionItem = PrescriptionItem.builder()
                .id(10L)
                .medicalRecord(medicalRecord)
                .medication(medication)
                .quantity(5)
                .dispensed(false)
                .unitPrice(BigDecimal.valueOf(5000))
                .build();

        paidInvoice = Invoice.builder()
                .id(1L)
                .status(InvoiceStatus.PAID)
                .build();

        lenient().when(invoiceRepository.findByAppointmentId(any())).thenReturn(Optional.of(paidInvoice));
        lenient().when(prescriptionItemRepository.findByMedicalRecordId(any())).thenReturn(List.of(prescriptionItem));
    }

    @Test
    @DisplayName("Lấy danh sách đơn thuốc chờ phát sử dụng query tối ưu")
    void getPendingPrescriptions_Success() {
        when(medicalRecordRepository.findPendingPrescriptions()).thenReturn(List.of(medicalRecord));

        List<MedicalRecord> result = pharmacyService.getPendingPrescriptions();

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(medicalRecordRepository, times(1)).findPendingPrescriptions();
    }

    @Test
    @DisplayName("Phát thuốc thành công và trừ tồn kho chính xác")
    void dispenseMedication_Success() {
        when(medicalRecordRepository.findById(100L)).thenReturn(Optional.of(medicalRecord));
        when(prescriptionItemRepository.findByMedicalRecordId(100L)).thenReturn(List.of(prescriptionItem));

        pharmacyService.dispenseMedication(100L);

        assertEquals(15, medication.getStockQuantity()); // 20 - 5 = 15
        assertTrue(prescriptionItem.getDispensed());

        verify(medicationRepository, times(1)).save(medication);
        verify(prescriptionItemRepository, times(1)).save(prescriptionItem);
        verify(messagingTemplate, never()).convertAndSend(eq("/topic/admin/alerts"), any(Object.class));
    }

    @Test
    @DisplayName("Gửi cảnh báo WebSocket khi số lượng tồn kho chạm ngưỡng tối thiểu sau khi phát")
    void dispenseMedication_LowStockAlertTriggered() {
        medication.setStockQuantity(12); // 12 - 5 = 7 <= minThreshold 10

        when(medicalRecordRepository.findById(100L)).thenReturn(Optional.of(medicalRecord));
        when(prescriptionItemRepository.findByMedicalRecordId(100L)).thenReturn(List.of(prescriptionItem));

        pharmacyService.dispenseMedication(100L);

        assertEquals(7, medication.getStockQuantity());
        assertTrue(prescriptionItem.getDispensed());

        verify(messagingTemplate, times(1)).convertAndSend(eq("/topic/admin/alerts"), any(Object.class));
    }

    @Test
    @DisplayName("Ném ngoại lệ khi số lượng tồn kho không đủ để phát")
    void dispenseMedication_InsufficientStock_ThrowsException() {
        medication.setStockQuantity(3); // 3 < required 5

        when(medicalRecordRepository.findById(100L)).thenReturn(Optional.of(medicalRecord));
        when(prescriptionItemRepository.findByMedicalRecordId(100L)).thenReturn(List.of(prescriptionItem));

        assertThrows(BadRequestException.class, () -> {
            pharmacyService.dispenseMedication(100L);
        });

        assertFalse(prescriptionItem.getDispensed());
        verify(medicationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Ném ngoại lệ khi bệnh nhân chưa thanh toán hóa đơn viện phí")
    void dispenseMedication_UnpaidInvoice_ThrowsException() {
        Invoice unpaidInvoice = Invoice.builder()
                .id(1L)
                .status(InvoiceStatus.PENDING)
                .build();
        when(invoiceRepository.findByAppointmentId(any())).thenReturn(Optional.of(unpaidInvoice));
        when(medicalRecordRepository.findById(100L)).thenReturn(Optional.of(medicalRecord));
        when(prescriptionItemRepository.findByMedicalRecordId(100L)).thenReturn(List.of(prescriptionItem));

        BadRequestException ex = assertThrows(BadRequestException.class, () -> {
            pharmacyService.dispenseMedication(100L);
        });

        assertTrue(ex.getMessage().contains("chưa thanh toán"));
        assertFalse(prescriptionItem.getDispensed());
        verify(medicationRepository, never()).save(any());
    }
}
