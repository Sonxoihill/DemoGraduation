package com.example.demograduation.service;

import com.example.demograduation.dto.request.LabOrderRequest;
import com.example.demograduation.dto.request.LabResultRequest;
import com.example.demograduation.entity.LabOrder;

import java.util.List;

public interface LabOrderService {

    /** Bác sĩ chỉ định cận lâm sàng */
    LabOrder createLabOrder(LabOrderRequest request, Long doctorUserId);

    /** Thu ngân xác nhận thanh toán phí CLS */
    LabOrder confirmPayment(Long labOrderId);

    /** Nhân viên XN bắt đầu thực hiện */
    LabOrder startProcessing(Long labOrderId);

    /** Nhân viên XN nhập kết quả */
    LabOrder submitResults(LabResultRequest request);

    /** Lấy danh sách phiếu CLS theo lịch hẹn */
    List<LabOrder> getByAppointmentId(Long appointmentId);

    /** Lấy danh sách phiếu CLS chờ thanh toán */
    List<LabOrder> getPendingPayment();

    /** Lấy danh sách phiếu CLS đã thanh toán, chờ thực hiện */
    List<LabOrder> getPaidOrders();

    /** Lấy danh sách phiếu CLS đang thực hiện */
    List<LabOrder> getInProgressOrders();

    /** Lấy danh sách phiếu CLS đã hoàn thành kết quả */
    List<LabOrder> getCompletedOrders();
}
