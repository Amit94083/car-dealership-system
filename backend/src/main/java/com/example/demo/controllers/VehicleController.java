package com.example.demo.controllers;

import com.example.demo.entities.Vehicle;
import com.example.demo.repositories.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    @Autowired
    private VehicleRepository vehicleRepository;

    @PostMapping
    public ResponseEntity<Vehicle> createVehicle(@RequestBody Vehicle vehicle) {
        Vehicle savedVehicle = vehicleRepository.save(vehicle);
        return new ResponseEntity<>(savedVehicle, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<java.util.List<Vehicle>> getAllVehicles() {
        java.util.List<Vehicle> vehicles = vehicleRepository.findAll();
        return new ResponseEntity<>(vehicles, HttpStatus.OK);
    }

    @GetMapping("/search")
    public ResponseEntity<java.util.List<Vehicle>> searchVehicles(
            @RequestParam(required = false) String make,
            @RequestParam(required = false) String model,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice) {

        java.util.List<Vehicle> results;

        if (category != null) {
            results = vehicleRepository.findByCategoryIgnoreCase(category);
        } else if (make != null) {
            results = vehicleRepository.findByMakeIgnoreCase(make);
        } else if (model != null) {
            results = vehicleRepository.findByModelIgnoreCase(model);
        } else if (minPrice != null && maxPrice != null) {
            results = vehicleRepository.findByPriceBetween(minPrice, maxPrice);
        } else {
            results = vehicleRepository.findAll();
        }

        return new ResponseEntity<>(results, HttpStatus.OK);
    }
}
