package com.example.demo.controllers;

import com.example.demo.entities.Vehicle;
import com.example.demo.repositories.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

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

    @PostMapping("/{id}/image")
    public ResponseEntity<Vehicle> uploadVehicleImage(
            @PathVariable Long id,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {

        Optional<Vehicle> vehicleOpt = vehicleRepository.findById(id);
        if (vehicleOpt.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        Vehicle vehicle = vehicleOpt.get();

        // In a production environment, you would transfer the file stream to a disk store
        // For our architecture verification slate, we will save the file metadata path
        String simulationStoredPath = "/static/uploads/" + file.getOriginalFilename();
        vehicle.setImageUrl(simulationStoredPath);

        Vehicle updatedVehicle = vehicleRepository.save(vehicle);
        return new ResponseEntity<>(updatedVehicle, HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehicle> updateVehicle(
            @PathVariable Long id,
            @RequestBody Vehicle vehicleDetails) {

        Optional<Vehicle> vehicleOpt = vehicleRepository.findById(id);
        if (vehicleOpt.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        Vehicle vehicle = vehicleOpt.get();
        vehicle.setMake(vehicleDetails.getMake());
        vehicle.setModel(vehicleDetails.getModel());
        vehicle.setCategory(vehicleDetails.getCategory());
        vehicle.setPrice(vehicleDetails.getPrice());
        vehicle.setQuantity(vehicleDetails.getQuantity());

        // Preserve imageUrl if it exists and wasn't sent in the body context payload
        if (vehicleDetails.getImageUrl() != null) {
            vehicle.setImageUrl(vehicleDetails.getImageUrl());
        }

        Vehicle updatedVehicle = vehicleRepository.save(vehicle);
        return new ResponseEntity<>(updatedVehicle, HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVehicle(@PathVariable Long id) {
        Optional<Vehicle> vehicleOpt = vehicleRepository.findById(id);
        if (vehicleOpt.isEmpty()) {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

        vehicleRepository.deleteById(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT); // 204 No Content
    }
}
