package com.payment_service.payment_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class PaymentResponse {
    private Long paymentId;
    private String razorpayOrderId;
    private Double amount;
    private String currency;
    private String status;
    private String keyId;
}
