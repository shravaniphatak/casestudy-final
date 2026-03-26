package com.room_service.room_service.controller;

import com.room_service.room_service.dto.InventoryRequest;
import com.room_service.room_service.entity.InventoryItem;
import com.room_service.room_service.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping
    public ResponseEntity<InventoryItem> create(@RequestBody InventoryRequest req) {
        return ResponseEntity.ok(inventoryService.create(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<InventoryItem> update(@PathVariable Long id, @RequestBody InventoryRequest req) {
        return ResponseEntity.ok(inventoryService.update(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        inventoryService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<InventoryItem>> getAll() {
        return ResponseEntity.ok(inventoryService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryItem> getById(@PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.getById(id));
    }

    @GetMapping("/alerts")
    public ResponseEntity<List<InventoryItem>> getLowOrOut() {
        return ResponseEntity.ok(inventoryService.getLowOrOut());
    }
}
