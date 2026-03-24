package com.payment_service.payment_service.service;

import com.payment_service.payment_service.dto.PaymentRequest;
import com.payment_service.payment_service.dto.PaymentResponse;
import com.payment_service.payment_service.dto.VerifyPaymentRequest;
import com.payment_service.payment_service.entity.Bill;
import com.payment_service.payment_service.entity.Payment;
import com.payment_service.payment_service.repository.BillRepository;
import com.payment_service.payment_service.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Formatter;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    public PaymentResponse createPayment(PaymentRequest req) {
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId.trim(), razorpayKeySecret.trim());
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (req.getAmount() * 100)); // paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "rcpt_" + req.getReservationId().substring(0, 8));

            Order order = client.orders.create(orderRequest);
            String orderId = order.get("id");

            Payment payment = new Payment();
            payment.setReservationId(req.getReservationId());
            payment.setAmount(req.getAmount());
            payment.setPaymentStatus("PENDING");
            payment.setPaymentDate(LocalDateTime.now());
            payment.setRazorpayOrderId(orderId);
            Payment saved = paymentRepository.save(payment);

            return new PaymentResponse(saved.getId(), orderId, req.getAmount(), "INR", "PENDING", razorpayKeyId.trim());

        } catch (Exception e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new RuntimeException("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    public Bill verifyAndGenerateBill(VerifyPaymentRequest req) {
        // 1. Verify Razorpay signature
        String generatedSignature = generateHmacSHA256(
                req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId(),
                razorpayKeySecret.trim()
        );

        if (!generatedSignature.equals(req.getRazorpaySignature())) {
            throw new RuntimeException("Payment verification failed: invalid signature");
        }

        // 2. Mark payment as SUCCESS
        Payment payment = paymentRepository.findById(req.getPaymentId())
                .orElseThrow(() -> new RuntimeException("Payment not found"));
        payment.setPaymentStatus("SUCCESS");
        payment.setRazorpayPaymentId(req.getRazorpayPaymentId());
        paymentRepository.save(payment);

        // 3. Generate Bill
        Bill bill = new Bill();
        bill.setPaymentId(payment.getId());
        bill.setReservationId(payment.getReservationId());
        bill.setGuestName(req.getGuestName());
        bill.setGuestEmail(req.getGuestEmail());
        bill.setRoomNumber(req.getRoomNumber());
        bill.setCheckInDate(req.getCheckInDate());
        bill.setCheckOutDate(req.getCheckOutDate());
        bill.setNights(req.getNights());
        bill.setPricePerNight(req.getPricePerNight());
        bill.setTotalAmount(payment.getAmount());
        bill.setRazorpayPaymentId(req.getRazorpayPaymentId());
        bill.setBilledAt(LocalDateTime.now());

        return billRepository.save(bill);
    }

    public Bill getBillByPaymentId(Long paymentId) {
        return billRepository.findByPaymentId(paymentId)
                .orElseThrow(() -> new RuntimeException("Bill not found for payment"));
    }

    public Bill getBillByReservationId(String reservationId) {
        return billRepository.findByReservationId(reservationId)
                .orElseThrow(() -> new RuntimeException("Bill not found for reservation"));
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }

    public Payment getByReservationId(String reservationId) {
        return paymentRepository.findByReservationId(reservationId)
                .orElseThrow(() -> new RuntimeException("Payment not found for reservation"));
    }

    public List<Bill> getAllBills() {
        return billRepository.findAll();
    }

    private String generateHmacSHA256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKey);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            Formatter formatter = new Formatter();
            for (byte b : hash) formatter.format("%02x", b);
            return formatter.toString();
        } catch (Exception e) {
            throw new RuntimeException("Signature generation failed");
        }
    }
}
