package com.room_service.room_service.dto;

import lombok.Data;

@Data
public class InventoryRequest {
    private String itemName;
    private String category;
    private Integer quantity;
    private String unit;
    private Integer minStock;
}
