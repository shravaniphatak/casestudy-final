package com.reservation_service.reservation_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.Map;

@FeignClient(name = "guest-service")
public interface GuestClient {

    @GetMapping("/guests/{id}")
    Map<String, Object> getGuestById(@PathVariable Long id);
}
