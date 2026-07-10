package com.example.demo.dto;

public class OrderRequest {
    private Long vehicleId;
    private Integer quantity; // Matches "quantity" from incoming JSON payload perfectly

    // Getters and Setters
    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}
