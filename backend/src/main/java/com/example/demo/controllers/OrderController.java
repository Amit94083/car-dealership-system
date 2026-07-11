package com.example.demo.controllers;

import com.example.demo.dto.OrderRequest;
import com.example.demo.entities.Order;
import com.example.demo.entities.Vehicle;
import com.example.demo.repositories.OrderRepository;
import com.example.demo.repositories.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    @PostMapping
    public ResponseEntity<Order> processOrder(@RequestBody OrderRequest orderRequest) {
        Optional<Vehicle> vehicleOpt = vehicleRepository.findById(orderRequest.getVehicleId());

        // Validation: Verify vehicle exists and has sufficient stock quantity
        if (vehicleOpt.isEmpty()) {
            throw new IllegalArgumentException("Vehicle not found with ID: " + orderRequest.getVehicleId());
        }
        if (vehicleOpt.get().getQuantity() < orderRequest.getQuantity()) {
            throw new IllegalArgumentException("Insufficient stock for vehicle ID: " + orderRequest.getVehicleId());
        }

        // Business Rule Action: Deduct purchased items from inventory stock
        Vehicle vehicle = vehicleOpt.get();
        vehicle.setQuantity(vehicle.getQuantity() - orderRequest.getQuantity());
        vehicleRepository.save(vehicle);

        // Translate request DTO into persistent Entity parameters
        Order order = new Order();
        order.setVehicleId(orderRequest.getVehicleId());
        order.setQuantityOrdered(orderRequest.getQuantity());

        Order savedOrder = orderRepository.save(order);
        return new ResponseEntity<>(savedOrder, HttpStatus.CREATED);
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getMyOrders() {
        // Extract the sub email claim from the active SecurityContextHolder principal
        String authenticatedEmail = (String) org.springframework.security.core.context.SecurityContextHolder
                .getContext().getAuthentication().getPrincipal();

        List<Order> userOrders = orderRepository.findByUserEmail(authenticatedEmail);
        return new ResponseEntity<>(userOrders, HttpStatus.OK);
    }
}
