package com.payment_service.payment_service.controller;

import com.payment_service.payment_service.dto.PaymentRequest;
import com.payment_service.payment_service.dto.PaymentResponse;
import com.payment_service.payment_service.dto.VerifyPaymentRequest;
import com.payment_service.payment_service.entity.Bill;
import com.payment_service.payment_service.entity.Payment;
import com.payment_service.payment_service.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // Step 1: Create Razorpay order
    @PostMapping
    public ResponseEntity<PaymentResponse> create(@RequestBody PaymentRequest req) {
        return ResponseEntity.ok(paymentService.createPayment(req));
    }

    // Step 2: Verify signature + generate bill
    @PostMapping("/verify")
    public ResponseEntity<Bill> verify(@RequestBody VerifyPaymentRequest req) {
        return ResponseEntity.ok(paymentService.verifyAndGenerateBill(req));
    }

    // Get bill by payment ID
    @GetMapping("/{id}/bill")
    public ResponseEntity<Bill> getBill(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getBillByPaymentId(id));
    }

    // Get bill by reservation ID
    @GetMapping("/reservation/{reservationId}/bill")
    public ResponseEntity<Bill> getBillByReservation(@PathVariable String reservationId) {
        return ResponseEntity.ok(paymentService.getBillByReservationId(reservationId));
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getAll() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payment> getById(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getPaymentById(id));
    }

    @GetMapping("/reservation/{reservationId}")
    public ResponseEntity<Payment> getByReservation(@PathVariable String reservationId) {
        return ResponseEntity.ok(paymentService.getByReservationId(reservationId));
    }

    @GetMapping("/bills")
    public ResponseEntity<List<Bill>> getAllBills() {
        return ResponseEntity.ok(paymentService.getAllBills());
    }
}
