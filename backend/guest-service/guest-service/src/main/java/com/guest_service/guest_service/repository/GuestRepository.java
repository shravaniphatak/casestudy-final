package com.guest_service.guest_service.repository;

import com.guest_service.guest_service.entity.Guest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GuestRepository extends JpaRepository<Guest, Long> {
}
