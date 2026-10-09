package com.example.demograduation.service;

import com.example.demograduation.entity.Invoice;

import java.util.List;

public interface InvoiceService {

    /** Tự động tạo hóa đơn tổng hợp sau khi bác sĩ hoàn thành khám */
    Invoice generateInvoice(Long appointmentId);

    /** Thu ngân xác nhận thanh toán */
    Invoice confirmPayment(Long invoiceId, String paymentMethod);

    /** Lấy danh sách hóa đơn chờ thanh toán */
    List<Invoice> getPendingInvoices();

    /** Lấy danh sách ca khám COMPLETED chưa tạo hóa đơn */
    List<com.example.demograduation.entity.Appointment> getUnbilledAppointments();

    /** Lấy hóa đơn theo appointmentId */
    Invoice getByAppointmentId(Long appointmentId);

    /** Lấy hóa đơn theo ID */
    Invoice getById(Long invoiceId);
}
