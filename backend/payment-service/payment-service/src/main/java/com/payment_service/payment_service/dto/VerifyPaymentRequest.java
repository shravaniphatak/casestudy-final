package com.payment_service.payment_service.dto;

import lombok.Data;

@Data
public class VerifyPaymentRequest {
    private Long paymentId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    // billing details sent from frontend after Razorpay success
    private String guestName;
    private String guestEmail;
    private String roomNumber;
    private String checkInDate;
    private String checkOutDate;
    private Integer nights;
    private Double pricePerNight;
}
