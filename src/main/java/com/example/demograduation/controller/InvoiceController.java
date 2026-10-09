package com.example.demograduation.controller;

import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.Invoice;
import com.example.demograduation.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    // ============== Thu ngân: Tạo hóa đơn tổng hợp ==============

    @PostMapping("/reception/invoices/generate/{appointmentId}")
    public ResponseEntity<ApiResponse<Invoice>> generateInvoice(
            @PathVariable Long appointmentId) {
        Invoice invoice = invoiceService.generateInvoice(appointmentId);
        return ResponseEntity.ok(ApiResponse.success("Đã tạo hóa đơn tổng hợp", invoice));
    }

    // ============== Thu ngân: Danh sách hóa đơn chờ thanh toán ==============

    @GetMapping("/reception/invoices/pending")
    public ResponseEntity<ApiResponse<List<Invoice>>> getPendingInvoices() {
        List<Invoice> invoices = invoiceService.getPendingInvoices();
        return ResponseEntity.ok(ApiResponse.success("Hóa đơn chờ thanh toán", invoices));
    }

    // ============== Thu ngân: Danh sách ca khám hoàn tất chờ tạo hóa đơn ==============

    @GetMapping("/reception/invoices/unbilled-appointments")
    public ResponseEntity<ApiResponse<List<com.example.demograduation.entity.Appointment>>> getUnbilledAppointments() {
        List<com.example.demograduation.entity.Appointment> appointments = invoiceService.getUnbilledAppointments();
        return ResponseEntity.ok(ApiResponse.success("Danh sách ca khám hoàn tất chờ tạo hóa đơn", appointments));
    }

    // ============== Thu ngân: Xác nhận thanh toán ==============

    @PostMapping("/reception/invoices/{invoiceId}/pay")
    public ResponseEntity<ApiResponse<Invoice>> confirmPayment(
            @PathVariable Long invoiceId,
            @RequestParam(defaultValue = "CASH") String paymentMethod) {
        Invoice invoice = invoiceService.confirmPayment(invoiceId, paymentMethod);
        return ResponseEntity.ok(ApiResponse.success("Thanh toán hóa đơn thành công", invoice));
    }

    // ============== Xem chi tiết hóa đơn ==============

    @GetMapping("/reception/invoices/{invoiceId}")
    public ResponseEntity<ApiResponse<Invoice>> getInvoiceById(@PathVariable Long invoiceId) {
        Invoice invoice = invoiceService.getById(invoiceId);
        return ResponseEntity.ok(ApiResponse.success("Chi tiết hóa đơn", invoice));
    }

    @GetMapping("/reception/invoices/appointment/{appointmentId}")
    public ResponseEntity<ApiResponse<Invoice>> getInvoiceByAppointment(
            @PathVariable Long appointmentId) {
        Invoice invoice = invoiceService.getByAppointmentId(appointmentId);
        return ResponseEntity.ok(ApiResponse.success("Hóa đơn theo lịch hẹn", invoice));
    }
}
