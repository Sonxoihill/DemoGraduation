package com.example.demograduation.controller;

import com.example.demograduation.dto.request.LabOrderRequest;
import com.example.demograduation.dto.request.LabResultRequest;
import com.example.demograduation.dto.response.ApiResponse;
import com.example.demograduation.entity.LabOrder;
import com.example.demograduation.entity.LabService;
import com.example.demograduation.entity.User;
import com.example.demograduation.exception.ResourceNotFoundException;
import com.example.demograduation.repository.LabServiceRepository;
import com.example.demograduation.repository.UserRepository;
import com.example.demograduation.service.LabOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class LabController {

    private final LabOrderService labOrderService;
    private final LabServiceRepository labServiceRepository;
    private final UserRepository userRepository;

    // =================== PUBLIC: Danh mục dịch vụ CLS ===================

    @GetMapping("/lab-services")
    public ResponseEntity<ApiResponse<List<LabService>>> getAllLabServices() {
        List<LabService> services = labServiceRepository.findByIsActiveTrueOrderByNameAsc();
        return ResponseEntity.ok(ApiResponse.success("Danh sách dịch vụ cận lâm sàng", services));
    }

    // =================== DOCTOR: Chỉ định CLS ===================

    @PostMapping("/doctor/lab-orders")
    public ResponseEntity<ApiResponse<LabOrder>> createLabOrder(
            @Valid @RequestBody LabOrderRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = getUserId(userDetails);
        LabOrder labOrder = labOrderService.createLabOrder(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đã chỉ định CLS — phiếu được gửi thẳng sang Phòng Xét Nghiệm", labOrder));
    }

    @GetMapping("/doctor/lab-orders/appointment/{appointmentId}")
    public ResponseEntity<ApiResponse<List<LabOrder>>> getLabOrdersByAppointment(
            @PathVariable Long appointmentId) {
        List<LabOrder> orders = labOrderService.getByAppointmentId(appointmentId);
        return ResponseEntity.ok(ApiResponse.success("Phiếu CLS của lịch hẹn", orders));
    }

    // =================== RECEPTION: Xem trạng thái phiếu CLS (chỉ đọc) ===================

    @GetMapping("/reception/lab-orders/pending-payment")
    public ResponseEntity<ApiResponse<List<LabOrder>>> getPendingPaymentLabOrders() {
        // Legacy endpoint — trả về phiếu AWAITING_PAYMENT cũ (nếu có)
        List<LabOrder> orders = labOrderService.getPendingPayment();
        return ResponseEntity.ok(ApiResponse.success("Phiếu CLS chờ xử lý (legacy)", orders));
    }

    @PostMapping("/reception/lab-orders/{labOrderId}/confirm-payment")
    public ResponseEntity<ApiResponse<LabOrder>> confirmLabPayment(
            @PathVariable Long labOrderId) {
        // Legacy endpoint — hỗ trợ phiếu AWAITING_PAYMENT cũ
        LabOrder labOrder = labOrderService.confirmPayment(labOrderId);
        return ResponseEntity.ok(ApiResponse.success("Đã xử lý phiếu CLS", labOrder));
    }

    // =================== KỸ THUẬT VIÊN XÉT NGHIỆM (LAB_TECHNICIAN) ===================

    @GetMapping({"/lab/orders/pending", "/lab/orders/paid", "/reception/lab-orders/paid"})
    public ResponseEntity<ApiResponse<List<LabOrder>>> getPendingLabOrders() {
        List<LabOrder> orders = labOrderService.getPaidOrders();
        return ResponseEntity.ok(ApiResponse.success("Phiếu CLS chờ KTV tiếp nhận mẫu bệnh phẩm", orders));
    }

    @GetMapping({"/lab/orders/in-progress", "/reception/lab-orders/in-progress"})
    public ResponseEntity<ApiResponse<List<LabOrder>>> getInProgressLabOrders() {
        List<LabOrder> orders = labOrderService.getInProgressOrders();
        return ResponseEntity.ok(ApiResponse.success("Phiếu CLS đang thực hiện phân tích", orders));
    }

    @GetMapping("/lab/orders/completed")
    public ResponseEntity<ApiResponse<List<LabOrder>>> getCompletedLabOrders() {
        List<LabOrder> orders = labOrderService.getCompletedOrders();
        return ResponseEntity.ok(ApiResponse.success("Lịch sử phiếu CLS đã hoàn tất", orders));
    }

    @PostMapping({"/lab/orders/{labOrderId}/start", "/reception/lab-orders/{labOrderId}/start"})
    public ResponseEntity<ApiResponse<LabOrder>> startLabProcessing(
            @PathVariable Long labOrderId) {
        LabOrder labOrder = labOrderService.startProcessing(labOrderId);
        return ResponseEntity.ok(ApiResponse.success("Đã tiếp nhận mẫu và bắt đầu thực hiện CLS", labOrder));
    }

    @PostMapping({"/lab/orders/submit-results", "/reception/lab-orders/submit-results"})
    public ResponseEntity<ApiResponse<LabOrder>> submitLabResults(
            @Valid @RequestBody LabResultRequest request) {
        LabOrder labOrder = labOrderService.submitResults(request);
        return ResponseEntity.ok(ApiResponse.success("Đã nhập kết quả CLS và gửi thông báo tới Bác sĩ", labOrder));
    }

    private Long getUserId(UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("Người dùng", "username", userDetails.getUsername()));
        return user.getId();
    }
}
