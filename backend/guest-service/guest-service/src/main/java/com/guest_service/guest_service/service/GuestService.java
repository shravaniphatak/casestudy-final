package com.guest_service.guest_service.service;

import com.guest_service.guest_service.dto.GuestRequest;
import com.guest_service.guest_service.entity.Guest;
import com.guest_service.guest_service.repository.GuestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GuestService {

    private final GuestRepository guestRepository;

    public Guest addGuest(GuestRequest req) {
        Guest guest = new Guest();
        guest.setName(req.getName());
        guest.setEmail(req.getEmail());
        guest.setPhone(req.getPhone());
        guest.setAddress(req.getAddress());
        return guestRepository.save(guest);
    }

    public Guest updateGuest(Long id, GuestRequest req) {
        Guest guest = guestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Guest not found"));
        guest.setName(req.getName());
        guest.setEmail(req.getEmail());
        guest.setPhone(req.getPhone());
        guest.setAddress(req.getAddress());
        return guestRepository.save(guest);
    }

    public void deleteGuest(Long id) {
        guestRepository.deleteById(id);
    }

    public List<Guest> getAllGuests() {
        return guestRepository.findAll();
    }

    public Guest getGuestById(Long id) {
        return guestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Guest not found"));
    }
}
