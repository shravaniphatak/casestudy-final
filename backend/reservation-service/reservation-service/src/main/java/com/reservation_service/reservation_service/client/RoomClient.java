package com.reservation_service.reservation_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

import java.util.Map;

@FeignClient(name = "room-service")
public interface RoomClient {

    @GetMapping("/rooms/{id}")
    Map<String, Object> getRoomById(@PathVariable Long id);

    @PutMapping("/rooms/{id}/decrement")
    void decrementAvailability(@PathVariable Long id);

    @PutMapping("/rooms/{id}/increment")
    void incrementAvailability(@PathVariable Long id);
}
