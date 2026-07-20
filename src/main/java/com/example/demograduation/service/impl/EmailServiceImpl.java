package com.example.demograduation.service.impl;

import com.example.demograduation.service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Override
    @Async
    public void sendBookingConfirmation(String toEmail, String patientName,
                                         String appointmentCode, String doctorName,
                                         String department, String dateTime,
                                         byte[] qrCodeImage) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Xác nhận đặt lịch khám - Mã: " + appointmentCode);

            String htmlContent = buildEmailTemplate(patientName, appointmentCode,
                    doctorName, department, dateTime);
            helper.setText(htmlContent, true);

            // Đính kèm QR Code
            helper.addInline("qrCode", new ByteArrayResource(qrCodeImage), "image/png");

            mailSender.send(message);
            log.info("Đã gửi email xác nhận đặt lịch đến: {}", toEmail);
        } catch (MessagingException e) {
            log.error("Lỗi gửi email đến {}: {}", toEmail, e.getMessage());
        }
    }

    private String buildEmailTemplate(String patientName, String appointmentCode,
                                       String doctorName, String department, String dateTime) {
        return """
                <html>
                <body style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: linear-gradient(135deg, #667eea 0%%, #764ba2 100%%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                        <h1 style="color: white; margin: 0;">🏥 Xác nhận đặt lịch khám</h1>
                    </div>
                    <div style="background: #f8f9fa; padding: 30px; border: 1px solid #e9ecef; border-radius: 0 0 10px 10px;">
                        <p style="font-size: 16px;">Xin chào <strong>%s</strong>,</p>
                        <p>Lịch hẹn khám bệnh của bạn đã được xác nhận thành công!</p>
                       \s
                        <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #667eea; margin: 20px 0;">
                            <table style="width: 100%%; border-collapse: collapse;">
                                <tr><td style="padding: 8px 0; color: #6c757d;">Mã lịch hẹn:</td><td style="padding: 8px 0; font-weight: bold;">%s</td></tr>
                                <tr><td style="padding: 8px 0; color: #6c757d;">Bác sĩ:</td><td style="padding: 8px 0;">%s</td></tr>
                                <tr><td style="padding: 8px 0; color: #6c757d;">Chuyên khoa:</td><td style="padding: 8px 0;">%s</td></tr>
                                <tr><td style="padding: 8px 0; color: #6c757d;">Thời gian:</td><td style="padding: 8px 0; font-weight: bold; color: #667eea;">%s</td></tr>
                            </table>
                        </div>
                       \s
                        <div style="text-align: center; margin: 20px 0;">
                            <p style="color: #6c757d;">Vui lòng xuất trình mã QR bên dưới khi đến viện:</p>
                            <img src="cid:qrCode" alt="QR Code" style="width: 200px; height: 200px; border: 2px solid #e9ecef; border-radius: 8px;" />
                        </div>
                       \s
                        <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin-top: 20px;">
                            <p style="margin: 0; color: #856404;">⚠️ <strong>Lưu ý:</strong> Vui lòng đến viện trước giờ hẹn 15 phút để làm thủ tục tiếp đón.</p>
                        </div>
                    </div>
                </body>
                </html>
                """.formatted(patientName, appointmentCode, doctorName, department, dateTime);
    }
}
