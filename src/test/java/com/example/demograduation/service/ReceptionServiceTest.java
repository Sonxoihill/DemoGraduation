package com.example.demograduation.service;

import com.example.demograduation.entity.*;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.VitalSignRepository;
import com.example.demograduation.service.impl.ReceptionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReceptionServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private VitalSignRepository vitalSignRepository;

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private ReceptionServiceImpl receptionService;

    private Appointment appointment;
    private Doctor doctor;
    private Slot slot;
    private Department department;
    private PatientProfile patientProfile;

    @BeforeEach
    void setUp() {
        department = Department.builder()
                .id(1)
                .name("Khoa Nội Tổng Hợp")
                .build();

        doctor = Doctor.builder()
                .id(10L)
                .department(department)
                .build();

        slot = Slot.builder()
                .id(100L)
                .doctor(doctor)
                .date(LocalDate.now())
                .startTime(LocalTime.of(8, 0))
                .endTime(LocalTime.of(8, 30))
                .build();

        patientProfile = PatientProfile.builder()
                .id(1L)
                .fullName("Nguyễn Văn A")
                .phoneNumber("0987654321")
                .build();

        appointment = Appointment.builder()
                .id(50L)
                .appointmentCode("APPT-001")
                .status(AppointmentStatus.CONFIRMED)
                .slot(slot)
                .patientProfile(patientProfile)
                .build();
    }

    @Test
    @DisplayName("Bệnh nhân đầu tiên check-in trong ngày nhận số thứ tự 1")
    void checkIn_FirstPatient_GetsQueueNumberOne() {
        when(appointmentRepository.findByAppointmentCode("APPT-001")).thenReturn(Optional.of(appointment));
        when(appointmentRepository.findMaxQueueNumberTodayByDoctor(eq(10L), eq(LocalDate.now()))).thenReturn(0);
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Appointment result = receptionService.checkIn("APPT-001");

        assertNotNull(result);
        assertEquals(AppointmentStatus.CHECKED_IN, result.getStatus());
        assertEquals(1, result.getQueueNumber(), "Bệnh nhân đầu tiên phải có STT = 1");

        verify(appointmentRepository, times(1)).save(appointment);
        verify(messagingTemplate, times(1)).convertAndSend(eq("/topic/queue/1"), any(Object.class));
    }

    @Test
    @DisplayName("Bệnh nhân tiếp theo check-in nhận số thứ tự tăng dần kế tiếp (STT = 2)")
    void checkIn_SecondPatient_GetsQueueNumberTwo() {
        when(appointmentRepository.findByAppointmentCode("APPT-001")).thenReturn(Optional.of(appointment));
        when(appointmentRepository.findMaxQueueNumberTodayByDoctor(eq(10L), eq(LocalDate.now()))).thenReturn(1);
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Appointment result = receptionService.checkIn("APPT-001");

        assertNotNull(result);
        assertEquals(AppointmentStatus.CHECKED_IN, result.getStatus());
        assertEquals(2, result.getQueueNumber(), "Bệnh nhân thứ 2 phải có STT = 2");
    }

    @Test
    @DisplayName("Ném lỗi khi lịch hẹn không phải trạng thái CONFIRMED")
    void checkIn_NotConfirmed_ThrowsException() {
        appointment.setStatus(AppointmentStatus.CANCELLED);
        when(appointmentRepository.findByAppointmentCode("APPT-001")).thenReturn(Optional.of(appointment));

        assertThrows(BadRequestException.class, () -> receptionService.checkIn("APPT-001"));
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Ném lỗi khi ngày khám không phải hôm nay")
    void checkIn_WrongDate_ThrowsException() {
        slot.setDate(LocalDate.now().plusDays(1));
        when(appointmentRepository.findByAppointmentCode("APPT-001")).thenReturn(Optional.of(appointment));

        assertThrows(BadRequestException.class, () -> receptionService.checkIn("APPT-001"));
        verify(appointmentRepository, never()).save(any());
    }
}
