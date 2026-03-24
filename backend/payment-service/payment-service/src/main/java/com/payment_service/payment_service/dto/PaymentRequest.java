package com.payment_service.payment_service.dto;

import lombok.Data;

@Data
public class PaymentRequest {
    private String reservationId;
    private Double amount;
}
