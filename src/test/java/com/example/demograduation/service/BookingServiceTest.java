package com.example.demograduation.service;

import com.example.demograduation.dto.request.BookingRequest;
import com.example.demograduation.entity.*;
import com.example.demograduation.enums.AppointmentStatus;
import com.example.demograduation.enums.SlotStatus;
import com.example.demograduation.exception.BadRequestException;
import com.example.demograduation.exception.SlotAlreadyBookedException;
import com.example.demograduation.repository.AppointmentRepository;
import com.example.demograduation.repository.PatientProfileRepository;
import com.example.demograduation.repository.SlotRepository;
import com.example.demograduation.service.impl.BookingServiceImpl;
import com.example.demograduation.util.QrCodeGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.orm.ObjectOptimisticLockingFailureException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private SlotRepository slotRepository;

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private PatientProfileRepository profileRepository;

    @Mock
    private QrCodeGenerator qrCodeGenerator;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private BookingServiceImpl bookingService;

    private User user;
    private PatientProfile profile;
    private Doctor doctor;
    private Slot slot;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .username("patient1")
                .email("patient1@example.com")
                .fullName("Nguyễn Văn A")
                .build();

        profile = PatientProfile.builder()
                .id(10L)
                .user(user)
                .fullName("Nguyễn Văn A")
                .phoneNumber("0901234567")
                .build();

        doctor = Doctor.builder()
                .id(100L)
                .user(User.builder().id(2L).fullName("BS. Trần B").build())
                .department(Department.builder().id(1).name("Khoa Tim Mạch").build())
                .consultationFee(BigDecimal.valueOf(300000))
                .build();

        slot = Slot.builder()
                .id(50L)
                .doctor(doctor)
                .date(LocalDate.now().plusDays(1))
                .startTime(LocalTime.of(8, 0))
                .endTime(LocalTime.of(8, 15))
                .status(SlotStatus.AVAILABLE)
                .version(0)
                .build();
    }

    @Test
    @DisplayName("Đặt lịch thành công khi slot khả dụng")
    void bookAppointment_Success() {
        BookingRequest request = new BookingRequest();
        request.setProfileId(10L);
        request.setSlotId(50L);
        request.setSymptoms("Đau tức ngực");

        when(profileRepository.findById(10L)).thenReturn(Optional.of(profile));
        when(slotRepository.findById(50L)).thenReturn(Optional.of(slot));
        when(slotRepository.save(any(Slot.class))).thenReturn(slot);
        when(appointmentRepository.save(any(Appointment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Appointment result = bookingService.bookAppointment(1L, request);

        assertNotNull(result);
        assertEquals(AppointmentStatus.CONFIRMED, result.getStatus()); // Không còn chờ thanh toán
        assertEquals(SlotStatus.RESERVED, slot.getStatus());
        assertEquals("Đau tức ngực", result.getSymptoms());
        assertNotNull(result.getAppointmentCode());

        verify(slotRepository, times(1)).save(slot);
        verify(appointmentRepository, times(1)).save(any(Appointment.class));
    }

    @Test
    @DisplayName("Ném ngoại lệ khi đặt lịch cho hồ sơ không thuộc quyền sở hữu")
    void bookAppointment_UnauthorizedProfile_ThrowsException() {
        BookingRequest request = new BookingRequest();
        request.setProfileId(10L);
        request.setSlotId(50L);

        when(profileRepository.findById(10L)).thenReturn(Optional.of(profile));

        // User ID 999 is different from profile user ID 1
        assertThrows(BadRequestException.class, () -> {
            bookingService.bookAppointment(999L, request);
        });

        verify(slotRepository, never()).save(any());
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Ném ngoại lệ SlotAlreadyBookedException khi slot không ở trạng thái AVAILABLE")
    void bookAppointment_SlotUnavailable_ThrowsException() {
        slot.setStatus(SlotStatus.RESERVED);

        BookingRequest request = new BookingRequest();
        request.setProfileId(10L);
        request.setSlotId(50L);

        when(profileRepository.findById(10L)).thenReturn(Optional.of(profile));
        when(slotRepository.findById(50L)).thenReturn(Optional.of(slot));

        assertThrows(SlotAlreadyBookedException.class, () -> {
            bookingService.bookAppointment(1L, request);
        });

        verify(appointmentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Xử lý Optimistic Locking Failure khi 2 người cùng đặt 1 slot")
    void bookAppointment_OptimisticLockFailure_ThrowsSlotAlreadyBookedException() {
        BookingRequest request = new BookingRequest();
        request.setProfileId(10L);
        request.setSlotId(50L);

        when(profileRepository.findById(10L)).thenReturn(Optional.of(profile));
        when(slotRepository.findById(50L)).thenReturn(Optional.of(slot));
        when(slotRepository.save(any(Slot.class)))
                .thenThrow(new ObjectOptimisticLockingFailureException(Slot.class, 50L));

        assertThrows(SlotAlreadyBookedException.class, () -> {
            bookingService.bookAppointment(1L, request);
        });
    }

    @Test
    @DisplayName("Hủy lịch hẹn thành công và giải phóng slot về AVAILABLE")
    void cancelAppointment_Success() {
        Appointment appointment = Appointment.builder()
                .id(200L)
                .appointmentCode("TEST1234")
                .patientProfile(profile)
                .slot(slot)
                .status(AppointmentStatus.CONFIRMED)
                .build();
        slot.setStatus(SlotStatus.RESERVED);

        when(appointmentRepository.findById(200L)).thenReturn(Optional.of(appointment));

        bookingService.cancelAppointment(200L, 1L);

        assertEquals(AppointmentStatus.CANCELLED, appointment.getStatus());
        assertEquals(SlotStatus.AVAILABLE, slot.getStatus());
        verify(slotRepository, times(1)).save(slot);
        verify(appointmentRepository, times(1)).save(appointment);
    }
}
