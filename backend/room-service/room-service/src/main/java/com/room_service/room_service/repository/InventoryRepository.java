package com.room_service.room_service.repository;

import com.room_service.room_service.entity.InventoryItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InventoryRepository extends JpaRepository<InventoryItem, Long> {
    List<InventoryItem> findByStatusIn(List<String> statuses);
}
