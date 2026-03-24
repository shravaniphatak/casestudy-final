package com.notification_service.notification_service.service;

import com.notification_service.notification_service.dto.NotificationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final JavaMailSender mailSender;

    public void sendEmail(NotificationRequest req) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(req.getTo());
            message.setSubject(req.getSubject());
            message.setText(req.getBody());
            mailSender.send(message);
            log.info("Email sent to {}", req.getTo());
        } catch (Exception e) {
            log.error("Failed to send email: {}", e.getMessage());
            throw new RuntimeException("Email sending failed: " + e.getMessage());
        }
    }

    public void sendReservationConfirmation(String email, String guestName, String reservationId) {
        NotificationRequest req = new NotificationRequest();
        req.setTo(email);
        req.setSubject("Reservation Confirmed - Hotel Management System");
        req.setBody("Dear " + guestName + ",\n\nYour reservation (ID: " + reservationId +
                ") has been confirmed.\n\nThank you for choosing us!\n\nBest regards,\nHotel Management Team");
        sendEmail(req);
    }

    public void sendPaymentConfirmation(String email, String guestName, Double amount) {
        NotificationRequest req = new NotificationRequest();
        req.setTo(email);
        req.setSubject("Payment Confirmed - Hotel Management System");
        req.setBody("Dear " + guestName + ",\n\nYour payment of INR " + amount +
                " has been successfully processed.\n\nThank you!\n\nBest regards,\nHotel Management Team");
        sendEmail(req);
    }
}
