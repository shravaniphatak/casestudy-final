package com.reservation_service.reservation_service.service;

import com.reservation_service.reservation_service.client.GuestClient;
import com.reservation_service.reservation_service.client.RoomClient;
import com.reservation_service.reservation_service.dto.ReservationRequest;
import com.reservation_service.reservation_service.model.Reservation;
import com.reservation_service.reservation_service.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final RoomClient roomClient;
    private final GuestClient guestClient;

    public Reservation createReservation(ReservationRequest req) {
        Map<String, Object> guest = guestClient.getGuestById(req.getGuestId());
        Map<String, Object> room = roomClient.getRoomById(req.getRoomId());

        roomClient.decrementAvailability(req.getRoomId());

        Reservation reservation = new Reservation();
        reservation.setGuestId(req.getGuestId());
        reservation.setRoomId(req.getRoomId());
        reservation.setCheckInDate(req.getCheckInDate());
        reservation.setCheckOutDate(req.getCheckOutDate());
        reservation.setReservationStatus("CONFIRMED");
        reservation.setGuestName((String) guest.get("name"));
        reservation.setGuestEmail((String) guest.get("email"));
        reservation.setRoomNumber((String) room.get("roomNumber"));
        reservation.setRoomPrice(((Number) room.get("price")).doubleValue());

        return reservationRepository.save(reservation);
    }

    public Reservation cancelReservation(String id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));
        reservation.setReservationStatus("CANCELLED");
        roomClient.incrementAvailability(reservation.getRoomId());
        return reservationRepository.save(reservation);
    }

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public Reservation getReservationById(String id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));
    }

    public List<Reservation> getByGuestId(Long guestId) {
        return reservationRepository.findByGuestId(guestId);
    }
}
