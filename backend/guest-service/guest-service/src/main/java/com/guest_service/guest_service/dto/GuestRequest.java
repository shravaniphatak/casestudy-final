package com.guest_service.guest_service.dto;

import lombok.Data;

@Data
public class GuestRequest {
    private String name;
    private String email;
    private String phone;
    private String address;
}
