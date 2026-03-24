package com.payment_service.payment_service.repository;

import com.payment_service.payment_service.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByPaymentId(Long paymentId);
    Optional<Bill> findByReservationId(String reservationId);
}
