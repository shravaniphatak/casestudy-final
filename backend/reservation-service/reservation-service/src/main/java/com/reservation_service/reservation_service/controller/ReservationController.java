package com.reservation_service.reservation_service.controller;

import com.reservation_service.reservation_service.dto.ReservationRequest;
import com.reservation_service.reservation_service.model.Reservation;
import com.reservation_service.reservation_service.service.ReservationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping
    public ResponseEntity<Reservation> create(@RequestBody ReservationRequest req) {
        return ResponseEntity.ok(reservationService.createReservation(req));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Reservation> cancel(@PathVariable String id) {
        return ResponseEntity.ok(reservationService.cancelReservation(id));
    }

    @GetMapping
    public ResponseEntity<List<Reservation>> getAll() {
        return ResponseEntity.ok(reservationService.getAllReservations());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Reservation> getById(@PathVariable String id) {
        return ResponseEntity.ok(reservationService.getReservationById(id));
    }

    @GetMapping("/guest/{guestId}")
    public ResponseEntity<List<Reservation>> getByGuest(@PathVariable Long guestId) {
        return ResponseEntity.ok(reservationService.getByGuestId(guestId));
    }
}
