package com.room_service.room_service.service;

import com.room_service.room_service.dto.RoomRequest;
import com.room_service.room_service.entity.Room;
import com.room_service.room_service.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;

    public Room createRoom(RoomRequest req) {
        Room room = new Room();
        room.setRoomNumber(req.getRoomNumber());
        room.setRoomType(req.getRoomType());
        room.setPrice(req.getPrice());
        room.setTotalRooms(req.getTotalRooms());
        room.setAvailableRooms(req.getAvailableRooms());
        room.setStatus(req.getStatus() != null ? req.getStatus() : "AVAILABLE");
        return roomRepository.save(room);
    }

    public Room updateRoom(Long id, RoomRequest req) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        room.setRoomNumber(req.getRoomNumber());
        room.setRoomType(req.getRoomType());
        room.setPrice(req.getPrice());
        room.setTotalRooms(req.getTotalRooms());
        room.setAvailableRooms(req.getAvailableRooms());
        room.setStatus(req.getStatus());
        return roomRepository.save(room);
    }

    public void deleteRoom(Long id) {
        roomRepository.deleteById(id);
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found"));
    }

    public List<Room> getAvailableRooms() {
        return roomRepository.findByAvailableRoomsGreaterThan(0);
    }

    public void decrementAvailability(Long id) {
        Room room = getRoomById(id);
        if (room.getAvailableRooms() <= 0) throw new RuntimeException("No rooms available");
        room.setAvailableRooms(room.getAvailableRooms() - 1);
        if (room.getAvailableRooms() == 0) room.setStatus("BOOKED");
        roomRepository.save(room);
    }

    public void incrementAvailability(Long id) {
        Room room = getRoomById(id);
        room.setAvailableRooms(room.getAvailableRooms() + 1);
        room.setStatus("AVAILABLE");
        roomRepository.save(room);
    }
}
