package com.payment_service.payment_service.repository;

import com.payment_service.payment_service.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByReservationId(String reservationId);
    List<Payment> findByPaymentStatus(String status);
}
