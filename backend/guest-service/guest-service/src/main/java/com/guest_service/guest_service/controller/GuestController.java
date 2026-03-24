package com.guest_service.guest_service.controller;

import com.guest_service.guest_service.dto.GuestRequest;
import com.guest_service.guest_service.entity.Guest;
import com.guest_service.guest_service.service.GuestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/guests")
@RequiredArgsConstructor
public class GuestController {

    private final GuestService guestService;

    @PostMapping
    public ResponseEntity<Guest> add(@RequestBody GuestRequest req) {
        return ResponseEntity.ok(guestService.addGuest(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Guest> update(@PathVariable Long id, @RequestBody GuestRequest req) {
        return ResponseEntity.ok(guestService.updateGuest(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        guestService.deleteGuest(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<Guest>> getAll() {
        return ResponseEntity.ok(guestService.getAllGuests());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Guest> getById(@PathVariable Long id) {
        return ResponseEntity.ok(guestService.getGuestById(id));
    }
}
