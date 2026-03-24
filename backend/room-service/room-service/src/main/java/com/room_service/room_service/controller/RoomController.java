package com.room_service.room_service.controller;

import com.room_service.room_service.dto.RoomRequest;
import com.room_service.room_service.entity.Room;
import com.room_service.room_service.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @PostMapping
    public ResponseEntity<Room> create(@RequestBody RoomRequest req) {
        return ResponseEntity.ok(roomService.createRoom(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Room> update(@PathVariable Long id, @RequestBody RoomRequest req) {
        return ResponseEntity.ok(roomService.updateRoom(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<Room>> getAll() {
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Room> getById(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.getRoomById(id));
    }

    @GetMapping("/available")
    public ResponseEntity<List<Room>> getAvailable() {
        return ResponseEntity.ok(roomService.getAvailableRooms());
    }

    @PutMapping("/{id}/decrement")
    public ResponseEntity<Void> decrement(@PathVariable Long id) {
        roomService.decrementAvailability(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/increment")
    public ResponseEntity<Void> increment(@PathVariable Long id) {
        roomService.incrementAvailability(id);
        return ResponseEntity.ok().build();
    }
}
