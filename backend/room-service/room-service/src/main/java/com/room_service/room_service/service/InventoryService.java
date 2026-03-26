package com.room_service.room_service.service;

import com.room_service.room_service.dto.InventoryRequest;
import com.room_service.room_service.entity.InventoryItem;
import com.room_service.room_service.repository.InventoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    private String deriveStatus(int quantity, int minStock) {
        if (quantity == 0) return "OUT";
        if (quantity <= minStock) return "LOW";
        return "OK";
    }

    public InventoryItem create(InventoryRequest req) {
        InventoryItem item = new InventoryItem();
        item.setItemName(req.getItemName());
        item.setCategory(req.getCategory());
        item.setQuantity(req.getQuantity());
        item.setUnit(req.getUnit());
        item.setMinStock(req.getMinStock());
        item.setStatus(deriveStatus(req.getQuantity(), req.getMinStock()));
        return inventoryRepository.save(item);
    }

    public InventoryItem update(Long id, InventoryRequest req) {
        InventoryItem item = inventoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inventory item not found"));
        item.setItemName(req.getItemName());
        item.setCategory(req.getCategory());
        item.setQuantity(req.getQuantity());
        item.setUnit(req.getUnit());
        item.setMinStock(req.getMinStock());
        item.setStatus(deriveStatus(req.getQuantity(), req.getMinStock()));
        return inventoryRepository.save(item);
    }

    public void delete(Long id) {
        inventoryRepository.deleteById(id);
    }

    public List<InventoryItem> getAll() {
        return inventoryRepository.findAll();
    }

    public InventoryItem getById(Long id) {
        return inventoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inventory item not found"));
    }

    public List<InventoryItem> getLowOrOut() {
        return inventoryRepository.findByStatusIn(List.of("LOW", "OUT"));
    }
}
