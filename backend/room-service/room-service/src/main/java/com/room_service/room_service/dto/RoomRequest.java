package com.room_service.room_service.dto;

import lombok.Data;

@Data
public class RoomRequest {
    private String roomNumber;
    private String roomType;
    private Double price;
    private Integer totalRooms;
    private Integer availableRooms;
    private String status;
}
