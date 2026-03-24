package com.notification_service.notification_service.controller;

import com.notification_service.notification_service.dto.NotificationRequest;
import com.notification_service.notification_service.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping("/send")
    public ResponseEntity<Map<String, String>> send(@RequestBody NotificationRequest req) {
        notificationService.sendEmail(req);
        return ResponseEntity.ok(Map.of("message", "Email sent successfully"));
    }

    @PostMapping("/reservation-confirmation")
    public ResponseEntity<Map<String, String>> reservationConfirmation(
            @RequestParam String email,
            @RequestParam String guestName,
            @RequestParam String reservationId) {
        notificationService.sendReservationConfirmation(email, guestName, reservationId);
        return ResponseEntity.ok(Map.of("message", "Reservation confirmation sent"));
    }

    @PostMapping("/payment-confirmation")
    public ResponseEntity<Map<String, String>> paymentConfirmation(
            @RequestParam String email,
            @RequestParam String guestName,
            @RequestParam Double amount) {
        notificationService.sendPaymentConfirmation(email, guestName, amount);
        return ResponseEntity.ok(Map.of("message", "Payment confirmation sent"));
    }
}
