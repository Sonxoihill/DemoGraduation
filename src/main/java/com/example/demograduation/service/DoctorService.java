package com.example.demograduation.service;

import com.example.demograduation.dto.request.ExaminationRequest;
import com.example.demograduation.entity.Appointment;
import com.example.demograduation.entity.MedicalRecord;

import java.util.List;

public interface DoctorService {

    /**
     * Lấy danh sách hàng đợi bệnh nhân đang chờ của bác sĩ
     */
    List<Appointment> getQueue(Long doctorId);

    /**
     * Bắt đầu khám bệnh nhân (chuyển trạng thái IN_PROGRESS)
     */
    Appointment startExamination(Long appointmentId, Long doctorUserId);

    /**
     * Lưu kết quả khám bệnh, chẩn đoán và kê đơn thuốc
     */
    MedicalRecord saveExamination(ExaminationRequest request, Long doctorUserId);

    /**
     * Gọi bệnh nhân tiếp theo (WebSocket thông báo)
     */
    Appointment callNextPatient(Long doctorUserId);
}
